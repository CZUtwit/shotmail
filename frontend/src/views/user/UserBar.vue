<script setup>
import { onMounted } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { StarRound } from '@vicons/material'
import { getRouterPathWithLang } from '../../utils'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import UserLogin from './UserLogin.vue'

const message = useMessage()

const {
    userSettings, userJwt, openSettings
} = useGlobalState()

const { t, locale } = useScopedI18n('views.user.UserBar')


onMounted(async () => {
    await api.getUserOpenSettings(message);
    // make sure user_id is fetched
    if (!userSettings.value.user_id) await api.getUserSettings(message);
});
</script>

<template>
    <div>
        <n-card :bordered="false" embedded v-if="!userSettings.fetched">
            <n-skeleton style="height: 50vh" />
        </n-card>
        <div v-else-if="userSettings.user_email">
            <n-alert class="user-bar" type="success" :show-icon="false" :bordered="false">
                <span>
                    <b>{{ t('currentUser') }} <b>{{ userSettings.user_email }}</b></b>
                </span>
                <div v-if="userSettings.unlimited_addresses" class="unlimited" data-testid="unlimited-addresses">
                    <n-icon :component="StarRound" /> {{ t('unlimited') }}
                </div>
                <router-link v-else-if="openSettings.enableStarReward" class="reward-link"
                    :to="getRouterPathWithLang('/redeem', locale)">
                    {{ t('starReward') }}
                </router-link>
            </n-alert>
        </div>
        <div v-else class="center">
            <n-card :bordered="false" embedded style="max-width: 600px;">
                <n-alert v-if="userJwt" type="warning" :show-icon="false" :bordered="false" closable>
                    <span>{{ t('fetchUserSettingsError') }}</span>
                </n-alert>
                <UserLogin />
            </n-card>
        </div>
    </div>
</template>

<style scoped>
.n-alert {
    margin-top: 12px;
    margin-bottom: 12px;
    text-align: center;
}

.user-bar {
    overflow-wrap: anywhere;
}

.user-bar :deep(.n-alert-body) {
    padding: 10px 14px;
}

.reward-link, .unlimited {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border: 2px solid var(--nb-line);
    border-radius: 8px;
    background: var(--nb-mint);
    color: var(--nb-text);
    font-weight: 800;
    margin: 4px 8px;
}

.reward-link {
    background: var(--nb-yellow);
    min-height: 32px;
}

.center {
    display: flex;
    text-align: center;
    place-items: center;
    justify-content: center;
    margin: 20px;
}
</style>
