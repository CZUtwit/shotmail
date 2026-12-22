<script setup>
import { computed, h, onMounted, ref, watch } from 'vue'
import { useLocalStorage, useTimeoutFn } from '@vueuse/core'
import { useScopedI18n } from '@/i18n/app'
import { NTag, useMessage } from 'naive-ui'
import useClipboard from 'vue-clipboard3'
import { Copy, Check } from '@vicons/fa'

import { useGlobalState } from '../store'
import { api } from '../api'
import { decodeAddressToken } from '../utils/local-address-cache'

const props = defineProps({
    showCopy: {
        type: Boolean,
        default: true,
    },
    size: {
        type: String,
        default: 'small',
    },
})

const message = useMessage()
const { toClipboard } = useClipboard()

const {
    jwt, settings, userJwt, isTelegram, openSettings, telegramApp, showUserMailboxes
} = useGlobalState()

const { t } = useScopedI18n('components.AddressSelect')
const { t: loginT } = useScopedI18n('views.common.Login')

const addressOptions = ref([])
const showLoginMethods = computed(() => new Set(
    addressOptions.value.flatMap(option => option.children || [option])
        .map(option => option.loginMethod).filter(Boolean)
).size > 1)
const addressValue = ref(null)
const addressLoading = ref(false)
const localAddressCache = useLocalStorage("LocalAddressCache", [])
const optionValueMap = new Map()

const formatAddressLabel = (address) => {
    if (!address) return address;
    const domain = address.split('@')[1]
    const domainLabel = openSettings.value.domains.find(
        d => d.value === domain
    )?.label;
    if (!domainLabel) return address;
    return address.replace('@' + domain, `@${domainLabel}`);
}

const renderLabel = (option) => {
    if (!showLoginMethods.value || !option.loginMethod) return option.label;
    return h('span', {
        style: { display: 'inline-flex', alignItems: 'center', gap: '8px', maxWidth: '100%' },
    }, [
        h('span', {
            style: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
        }, option.label),
        h(NTag, {
            size: 'small', bordered: false, style: { flexShrink: 0 },
        }, () => loginT(option.loginMethod)),
    ]);
}

const getOptionValue = (key, scope, payload, address) => {
    if (optionValueMap.has(key)) {
        const cached = optionValueMap.get(key)
        cached.scope = scope
        cached.payload = payload
        cached.address = address
        return cached
    }
    const value = { key, scope, payload, address }
    optionValueMap.set(key, value)
    return value
}

const buildLocalOptions = (excludeAddresses = new Set()) => {
    if (typeof jwt.value === 'string' && jwt.value && !localAddressCache.value.includes(jwt.value)) {
        localAddressCache.value.push(jwt.value)
    }
    const children = localAddressCache.value
        .map((curJwt) => {
            const payload = decodeAddressToken(curJwt);
            const address = payload?.address;
            if (!address) return null;
            if (excludeAddresses.has(address)) return null;
            const loginMethod = payload.type === 'address_password_login' ? 'passwordLogin' : 'credentialLogin';
            if (openSettings.value.addressPasswordLoginOnly && loginMethod !== 'passwordLogin') return null;
            const label = formatAddressLabel(address);
            const key = `local:${curJwt}`;
            const option = { label, value: getOptionValue(key, 'local', curJwt, address), address, loginMethod };
            if (curJwt === jwt.value) {
                addressValue.value = option.value;
            }
            return option;
        })
        .filter(Boolean);
    return children;
}

const buildUserOptions = async () => {
    const children = [];
    try {
        const { results } = await api.fetch(`/user_api/bind_address?limit=100&offset=0`);
        for (const row of results || []) {
            const address = row.address || row.name;
            if (!address) continue;
            const label = formatAddressLabel(address);
            const key = `user:${row.id}`;
            const option = { label, value: getOptionValue(key, 'user', String(row.id), address), address };
            if (settings.value.address && address === settings.value.address) {
                addressValue.value = option.value;
            }
            children.push(option);
        }
    } catch (error) {
        message.error(error.message || "error");
    }
    return children;
}

const buildTelegramOptions = async () => {
    const children = [];
    try {
        const data = await api.fetch(`/telegram/get_bind_address`, {
            method: 'POST',
            body: JSON.stringify({
                initData: telegramApp.value.initData
            })
        });
        for (const row of data || []) {
            if (!row?.address || !row?.jwt) continue;
            const label = formatAddressLabel(row.address);
            const key = `tg:${row.jwt}`;
            const option = { label, value: getOptionValue(key, 'tg', row.jwt, row.address), address: row.address };
            if (settings.value.address && row.address === settings.value.address) {
                addressValue.value = option.value;
            }
            children.push(option);
        }
    } catch (error) {
        message.error(error.message || "error");
    }
    return children;
}

const refreshAddressOptions = async () => {
    addressLoading.value = true;
    addressValue.value = null;
    try {
        if (isTelegram.value) {
            const telegramChildren = await buildTelegramOptions();
            addressOptions.value = telegramChildren;
            return;
        }
        const groups = [];
        if (showUserMailboxes.value) {
            const userChildren = await buildUserOptions();
            if (userChildren.length > 0) {
                groups.push({ type: 'group', label: t('linkedMailboxes'), children: userChildren });
            }
            const userAddressSet = new Set(userChildren.map((item) => item.address));
            const localChildren = buildLocalOptions(userAddressSet);
            if (localChildren.length > 0) {
                groups.push({ type: 'group', label: t('localAddresses'), children: localChildren });
            }
        } else {
            const localChildren = buildLocalOptions();
            if (localChildren.length > 0) {
                groups.push({ type: 'group', label: t('localAddresses'), children: localChildren });
            }
        }
        addressOptions.value = groups;
    } finally {
        addressLoading.value = false;
    }
}

const onAddressChange = async (value) => {
    if (!value) return;
    if (value.scope === 'local' || value.scope === 'tg') {
        jwt.value = value.payload;
        location.reload();
        return;
    }
    if (value.scope === 'user') {
        try {
            const res = await api.fetch(`/user_api/bind_address_jwt/${value.payload}`);
            if (!res?.jwt) {
                message.error("jwt not found");
                return;
            }
            jwt.value = res.jwt;
            location.reload();
        } catch (error) {
            message.error(error.message || "error");
        }
    }
}

const copyDone = ref(false)
const { start: resetCopy, stop: stopReset } = useTimeoutFn(() => { copyDone.value = false }, 1400, { immediate: false })
watch(() => settings.value.address, () => {
    stopReset()
    copyDone.value = false
})
const copy = async () => {
    try {
        const address = settings.value.address
        await toClipboard(address)
        if (address !== settings.value.address) return
        message.success(t('copied'));
        copyDone.value = true
        resetCopy()
    } catch (e) {
        message.error(e.message || "error");
    }
}

onMounted(async () => {
    await refreshAddressOptions();
});

watch([userJwt, isTelegram, showUserMailboxes, jwt, localAddressCache, () => settings.value.address, () => openSettings.value.addressPasswordLoginOnly], async () => {
    await refreshAddressOptions();
});
</script>

<template>
    <n-flex class="address-row" align="center" justify="center" :wrap="false">
        <n-select v-model:value="addressValue" :options="addressOptions" :size="size" :render-label="renderLabel" filterable
            :loading="addressLoading" :placeholder="formatAddressLabel(settings.address) || t('selectMailbox')" @update:value="onAddressChange"
            class="address-select" />
        <slot name="actions" />
        <n-button v-if="showCopy" class="address-copy" :class="{ 'nb-copy-done': copyDone }" @click="copy" :size="size" tertiary type="primary">
            <template #icon><n-icon :component="copyDone ? Check : Copy" /></template>
            {{ t('copy') }}
        </n-button>
    </n-flex>
</template>

<style scoped>
.address-row {
    width: 100%;
    gap: 12px;
}

@media (max-width: 767px) {
    .address-row {
        flex-wrap: wrap !important;
    }
}

.address-select {
    flex: 1 1 auto;
    min-width: 0;
}

/* Keep the full width available for long addresses. */
.address-select :deep(.n-base-selection) {
    background: var(--nb-cream, #fff6db) !important;
    border-radius: 999px;
}

/* The current address rides in the placeholder slot; keep it dark. */
.address-select :deep(.n-base-selection-placeholder) {
    color: #111111;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-weight: 700;
}

.address-select :deep(.n-base-selection__border),
.address-select :deep(.n-base-selection__state-border) {
    border-radius: 999px;
}

.address-select :deep(.n-base-selection-label) {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-weight: 700;
}

.address-copy {
    min-height: 44px;
    flex: 0 0 auto;
    white-space: nowrap;
}
</style>
