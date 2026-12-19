<script setup>
import { computed, ref, watch } from 'vue'
import useClipboard from 'vue-clipboard3'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import Turnstile from '../../components/Turnstile.vue'

defineProps({ compact: Boolean })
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
    <div class="quick-address" :class="{ compact }">
        <p v-if="openSettings.fetched && !domainOptions.length" role="status">{{ t('noDomains') }}</p>
        <div class="quick-address-row">
            <n-select v-if="domainOptions.length" v-model:value="domain" class="quick-address-domain"
                :options="domainOptions" :disabled="creating || domainOptions.length === 1" />
            <n-button class="quick-address-create" type="primary" :loading="creating"
                :disabled="creating || !domainOptions.length" data-testid="quick-address-create" @click="create">
                {{ t('generate') }}
            </n-button>
        </div>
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
    margin-bottom: var(--panel-gap);
    text-align: left;
}
.quick-address-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--nb-gap);
}
.compact .quick-address-row { grid-template-columns: minmax(0, 1fr); }
.quick-address-create:only-child { grid-column: 1 / -1; }
.quick-address-domain, .quick-address-create { min-width: 0; }
.quick-address-create { white-space: normal; line-height: 1.15; }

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
