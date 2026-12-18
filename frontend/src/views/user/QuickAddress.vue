<script setup>
import { computed, ref, watch } from 'vue'
import useClipboard from 'vue-clipboard3'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import Turnstile from '../../components/Turnstile.vue'

const emit = defineEmits(['created', 'open'])

const message = useMessage()
const { toClipboard } = useClipboard()
const { openSettings, creationDomains, userSettings } = useGlobalState()
const { t } = useScopedI18n('views.user.QuickAddress')

const domain = ref(null)
const cfToken = ref('')
const turnstileRef = ref(null)
const creating = ref(false)
const result = ref(null)

// Same rule as the backend: the role's domains first, otherwise the default domains.
const domainOptions = computed(() => {
    const all = creationDomains.value || []
    const roleDomains = userSettings.value.user_role?.domains
    const allowed = roleDomains?.length ? roleDomains : openSettings.value.defaultDomains
    if (!allowed?.length) return all
    return all.filter((item) => allowed.includes(item.value))
})

watch(domainOptions, (options) => {
    if (!options.some((item) => item.value === domain.value)) {
        domain.value = options[0]?.value ?? null
    }
}, { immediate: true })

const create = async () => {
    if (creating.value) return
    creating.value = true
    try {
        result.value = await api.fetch('/user_api/random_address', {
            method: 'POST',
            body: JSON.stringify({ domain: domain.value || undefined, cf_token: cfToken.value })
        })
        message.success(t('created'))
        emit('created')
    } catch (error) {
        message.error(error.message || 'error')
    } finally {
        creating.value = false
        turnstileRef.value?.refresh?.()
    }
}

const copy = async (text) => {
    try {
        await toClipboard(text)
        message.success(t('copied'))
    } catch (error) {
        message.error(error.message || 'error')
    }
}
</script>

<template>
    <div class="quick-address">
        <p v-if="openSettings.fetched && !domainOptions.length" role="status">{{ t('noDomains') }}</p>
        <div class="quick-address-row">
            <n-select v-if="domainOptions.length > 1" v-model:value="domain" class="quick-address-domain"
                size="large" :options="domainOptions" :disabled="creating" />
            <n-button class="quick-address-create" type="primary" size="large" :loading="creating"
                :disabled="creating || !domainOptions.length" data-testid="quick-address-create" @click="create">
                {{ t('generate') }}
            </n-button>
        </div>
        <div v-if="domainOptions.length === 1" class="quick-address-suffix">@{{ domainOptions[0].label }}</div>
        <Turnstile ref="turnstileRef" v-model:value="cfToken" />
        <div v-if="result" class="quick-address-result" aria-live="polite">
            <div class="quick-address-name" data-testid="quick-address-result">{{ result.address }}</div>
            <div v-if="result.password" class="quick-address-password">
                {{ t('password') }}: <b>{{ result.password }}</b>
                <n-button size="small" @click="copy(result.password)">{{ t('copyPassword') }}</n-button>
            </div>
            <div class="quick-address-actions">
                <n-button @click="copy(result.address)">{{ t('copy') }}</n-button>
                <n-button type="info" @click="emit('open', result.address_id)">{{ t('openInbox') }}</n-button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.quick-address {
    max-width: 640px;
    margin: 14px 0;
    padding: 0 4px 4px 0;
    text-align: left;
}

.quick-address-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.quick-address-domain {
    flex: 1 1 200px;
    min-width: 0;
}

.quick-address-create {
    flex: 1 1 200px;
    min-height: 46px;
}

.quick-address-suffix {
    margin-top: 8px;
    font-size: 12px;
    text-align: center;
    overflow-wrap: anywhere;
}

.quick-address-result {
    margin-top: 16px;
    padding: 14px;
    background: var(--nb-soft-mint, #d9f7ec);
    border: 3px solid var(--nb-line, #111);
    border-radius: 16px;
    box-shadow: 3px 3px 0 var(--nb-line, #111);
}

.quick-address-name {
    font-size: 18px;
    font-weight: 800;
    overflow-wrap: anywhere;
    user-select: all;
}

.quick-address-password {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
    overflow-wrap: anywhere;
}

.quick-address-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 12px;
}
</style>
