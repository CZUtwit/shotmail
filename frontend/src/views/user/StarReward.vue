<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { beginStarAuthorization, takeStarCallback } from '../../router/star-callback'
import { CheckCircleOutlined, OpenInNewRound, StarRound } from '@vicons/material'
import { api } from '../../api'
import { useGlobalState } from '../../store'
import { getRouterPathWithLang } from '../../utils'
import { useScopedI18n } from '../../i18n/app'

const { userJwt, userSettings } = useGlobalState()
const { t, locale } = useScopedI18n('views.StarReward')
const router = useRouter()
const busy = ref(false)
const error = ref('')
const sent = ref(false)
const seconds = ref(0)
const reasons = ['login', 'disabled', 'sender', 'email', 'state', 'cooldown', 'github', 'notStarred',
    'claimed', 'delivery', 'superseded', 'invalid']
let countdown

function startCountdown(delay) {
    clearInterval(countdown)
    const end = Date.now() + delay * 1000
    seconds.value = delay
    countdown = setInterval(() => {
        seconds.value = Math.max(0, Math.ceil((end - Date.now()) / 1000))
        if (!seconds.value) clearInterval(countdown)
    }, 1000)
}

onUnmounted(() => clearInterval(countdown))

async function request(action, data = {}) {
    if (busy.value) return
    error.value = ''
    if (!userJwt.value) {
        error.value = 'login'
        return
    }
    busy.value = true
    try {
        return await api.fetch(`/user_api/star_reward/${action}`, {
            method: 'POST', body: JSON.stringify(data), showLoading: false,
        })
    } catch (e) {
        if (e.reason === 'activated') userSettings.value.unlimited_addresses = true
        else error.value = reasons.includes(e.reason) ? e.reason : 'failed'
    } finally {
        busy.value = false
    }
}

async function start() {
    const result = await request('start')
    if (!result) return
    if (!beginStarAuthorization(new URL(result.url), locale.value)) error.value = 'redirect'
}

onMounted(async () => {
    const callback = takeStarCallback()
    if (!callback) return
    if (callback.error) {
        error.value = callback.error
        return
    }
    const result = await request('verify', callback)
    if (result?.success) {
        sent.value = true
        startCountdown(result.retryAfter)
    }
})

async function activate(code) {
    const result = await request('redeem', { code })
    if (!result?.unlimited_addresses) return false
    userSettings.value.unlimited_addresses = true
    clearInterval(countdown)
    return true
}
defineExpose({ activate })
</script>

<template>
    <section class="reward" :class="{ active: userSettings.unlimited_addresses }" aria-labelledby="reward-title">
        <h2 id="reward-title" aria-live="polite">
            <n-icon :component="userSettings.unlimited_addresses ? CheckCircleOutlined : StarRound" />
            {{ t(userSettings.unlimited_addresses ? 'active' : 'title') }}
        </h2>
        <p>{{ t('scope') }}</p>
        <router-link v-if="userSettings.unlimited_addresses" :to="getRouterPathWithLang('/user', locale)">
            {{ t('manage') }}
        </router-link>
        <template v-else>
            <p v-if="!sent">{{ t('instructions') }}</p>
            <p v-if="userSettings.user_email" class="recipient" role="status">
                {{ t(sent ? 'sent' : 'recipient') }} <b>{{ userSettings.user_email }}</b>
            </p>
            <p v-if="sent">{{ t('expiry') }}</p>
            <div class="actions">
                <n-button tag="a" target="_blank" rel="noopener noreferrer" href="https://github.com/CZUtwit/shotmail">
                    CZUtwit/shotmail
                    <template #icon><n-icon :component="OpenInNewRound" /></template>
                </n-button>
                <n-button v-if="userSettings.user_email" type="primary" data-testid="star-verify"
                    :loading="busy" :disabled="!!seconds" @click="start">
                    {{ seconds ? t('wait', { seconds }) : t(sent ? 'resend' : 'verify') }}
                </n-button>
                <n-button v-else type="primary" @click="router.push(getRouterPathWithLang('/user', locale))">
                    {{ t('signIn') }}
                </n-button>
            </div>
            <p v-if="error" role="alert" class="error">{{ t(error) }}</p>
        </template>
    </section>
</template>

<style scoped>
.reward {
    margin-top: 20px;
    padding: 16px 18px;
    border-radius: 12px;
    border: 3px solid var(--nb-line);
    background: var(--nb-cream);
    box-shadow: var(--nb-shadow-sm);
    overflow-wrap: anywhere;
}

.active {
    background: var(--nb-soft-mint);
}

h2, .actions {
    display: flex;
    align-items: center;
    gap: 8px;
}

h2 {
    font-size: 19px;
    font-weight: 900;
    line-height: 1.35;
    margin: 0 0 8px;
}

h2 .n-icon {
    flex-shrink: 0;
    font-size: 24px;
}

p {
    margin: 4px 0;
}

.actions {
    flex-wrap: wrap;
    margin: 14px 0 4px;
    gap: 12px;
}

.actions .n-button {
    min-height: 44px;
}

.recipient, .active a {
    display: block;
    margin-top: 10px;
    color: var(--nb-text);
}

.error {
    margin-top: 12px;
    color: #8b1028;
    font-weight: 700;
}

@media (max-width: 530px) {
    .reward { padding: 14px; }
    .actions .n-button { width: 100%; }
}
</style>
