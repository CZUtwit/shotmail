<script setup>
import { onMounted } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { PersonOutlineRound, StarRound } from '@vicons/material'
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
        <div v-else-if="userSettings.user_email" class="user-bar">
            <div class="account-identity">
                <span class="account-icon" aria-hidden="true"><n-icon :component="PersonOutlineRound" size="28" /></span>
                <div>
                    <span>{{ t('currentUser') }}</span>
                    <strong>{{ userSettings.user_email }}</strong>
                </div>
            </div>
            <div v-if="userSettings.unlimited_addresses" class="unlimited" data-testid="unlimited-addresses">
                <n-icon :component="StarRound" /> {{ t('unlimited') }}
            </div>
            <router-link v-else-if="openSettings.enableStarReward" class="reward-link"
                :to="getRouterPathWithLang('/redeem', locale)">
                {{ t('starReward') }}
            </router-link>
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
    margin-bottom: 16px;
    text-align: center;
}

.user-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 14px;
    overflow-wrap: anywhere;
    text-align: left;
    margin-bottom: 16px;
}
.account-identity {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    font-weight: 650;
    line-height: 1.4;
    color: #56534b;
}
.account-identity strong {
    display: block;
    font-size: 17px;
    color: var(--nb-text);
}
.account-icon {
    display: grid;
    place-items: center;
    flex: none;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 2px solid var(--nb-line);
    color: var(--nb-line);
    background: var(--nb-mint);
    box-shadow: var(--nb-shadow-sm);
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
    margin: 0;
}

.reward-link {
    background: var(--nb-yellow);
    min-height: 44px;
}

.center {
    display: flex;
    text-align: center;
    place-items: center;
    justify-content: center;
    margin: 20px;
}
</style>
