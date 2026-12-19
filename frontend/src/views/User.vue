<script setup>
import { Inventory2Outlined, InboxOutlined, SendOutlined, MailOutlineOutlined, SettingsOutlined, LinkRound } from '@vicons/material'
import { vTabNavigation } from '@/utils/tab-navigation'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../store'

import AddressManagement from './user/AddressManagement.vue';
import UserSettingsPage from './user/UserSettings.vue';
import UserBar from './user/UserBar.vue';
import BindAddress from './user/BindAddress.vue';
import UserMailBox from './user/UserMailBox.vue';
import UserSendBox from './user/UserSendBox.vue';

const {
    userTab, globalTabplacement, userSettings, openSettings, showUserSystem
} = useGlobalState()

const { t, locale } = useScopedI18n('views.User')
const { t: userMailT } = useScopedI18n('views.user.UserSendBox')

</script>

<template>
    <div v-if="showUserSystem" class="user-center"
        :class="{ 'user-toolbar': userSettings.user_email && globalTabplacement === 'top', 'has-send': openSettings.enableSendMail }">
        <UserBar />
        <n-tabs v-tab-navigation v-if="userSettings.user_email" type="card" class="user-pages" :lang="locale" v-model:value="userTab" :placement="globalTabplacement">
            <n-tab-pane name="address_management">
                <template #tab><n-icon :component="Inventory2Outlined" aria-hidden="true" />{{ t('address_management') }}</template>
                <AddressManagement />
            </n-tab-pane>
            <n-tab-pane name="user_mail_box_tab">
                <template #tab><n-icon :component="InboxOutlined" aria-hidden="true" />{{ t('user_mail_box_tab') }}</template>
                <UserMailBox />
            </n-tab-pane>
            <n-tab-pane v-if="openSettings.enableSendMail" name="user_sendbox">
                <template #tab><n-icon :component="SendOutlined" aria-hidden="true" />{{ userMailT('sendbox') }}</template>
                <UserSendBox mode="sendbox" />
            </n-tab-pane>
            <n-tab-pane v-if="openSettings.enableSendMail" name="user_send_mail">
                <template #tab><n-icon :component="MailOutlineOutlined" aria-hidden="true" />{{ t('send_mail') }}</template>
                <UserSendBox mode="send_mail" @sent="userTab = 'user_sendbox'" />
            </n-tab-pane>
            <n-tab-pane name="user_settings">
                <template #tab><n-icon :component="SettingsOutlined" aria-hidden="true" />{{ t('user_settings') }}</template>
                <UserSettingsPage />
            </n-tab-pane>
            <n-tab-pane name="bind_address">
                <template #tab><n-icon :component="LinkRound" aria-hidden="true" />{{ t('bind_address') }}</template>
                <BindAddress />
            </n-tab-pane>
        </n-tabs>
    </div>
</template>


<style scoped>
.user-center { min-width: 0; }
.user-pages > :deep(.n-tabs-nav .n-tabs-tab__label) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
}
.user-pages > :deep(.n-tabs-nav .n-icon) { flex: none; font-size: 19px; }
.user-pages.n-tabs--top > :deep(.n-tab-pane) {
    margin-top: var(--nb-section-gap);
    border-top: 2px solid var(--nb-line);
    padding-top: var(--nb-section-gap);
}
.user-pages > :deep(.n-tabs-nav .n-tabs-pad) { display: none; }
@media (min-width: 1100px) {
    .user-toolbar {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
        align-items: center;
    }
    .user-toolbar.has-send { grid-template-columns: minmax(0, 1fr) minmax(0, 2.45fr); }
    .user-toolbar > :first-child { min-width: 0; padding-right: 16px; }
    .user-toolbar :deep(.user-bar) { margin-bottom: 0; }
    .user-toolbar > .user-pages { display: contents; }
    .user-toolbar > .user-pages > :deep(:not(.n-tabs-nav)) { grid-column: 1 / -1; }
}
@media (max-width: 1099px) {
    .user-center :deep(.user-bar) { justify-content: space-between; }
}
@media (max-width: 540px), (min-width: 961px) and (max-width: 1199px) {
    .has-send .user-pages > :deep(.n-tabs-nav .n-icon) { display: none; }
}
@media (max-width: 640px), (min-width: 961px) and (max-width: 1400px) {
    .user-pages:not([lang="zh"]) > :deep(.n-tabs-nav .n-icon) { display: none; }
}
/* Keep the horizontal user navigation fully visible, including translated labels. */
.user-pages:is(.n-tabs--top, .n-tabs--bottom) > :deep(.n-tabs-nav) {
    margin: 0;
}
.user-pages:is(.n-tabs--top, .n-tabs--bottom) > :deep(.n-tabs-nav .n-tabs-nav-scroll-content) {
    width: 100%;
    padding: 0;
}
.user-pages:is(.n-tabs--top, .n-tabs--bottom) > :deep(.n-tabs-nav .n-tabs-wrapper) {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    width: 100%;
    gap: var(--nb-gap);
}
.user-pages > :deep(.n-tabs-nav .n-tabs-scroll-padding),
.user-pages > :deep(.n-tabs-nav .n-tabs-tab-pad) { display: none; }
.user-pages:is(.n-tabs--top, .n-tabs--bottom) > :deep(.n-tabs-nav .n-tabs-tab) {
    width: 100%;
    justify-content: center;
    padding: 0 4px !important;
    text-align: center;
    white-space: normal;
    text-wrap: balance;
    line-height: 1.2;
    box-shadow: none !important;
}
.user-pages > :deep(.n-tabs-nav .n-tabs-tab__label) { overflow-wrap: anywhere; }
@media (max-width: 960px) {
    .user-pages:is(.n-tabs--top, .n-tabs--bottom) > :deep(.n-tabs-nav .n-tabs-wrapper) {
        grid-auto-flow: row;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }
}
@media (min-width: 541px) and (max-width: 960px) {
    .user-center:not(.has-send) .user-pages:is(.n-tabs--top, .n-tabs--bottom) > :deep(.n-tabs-nav .n-tabs-wrapper) {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }
}
@media (max-width: 960px) {
    .has-send .user-pages[lang="zh"]:is(.n-tabs--top, .n-tabs--bottom) > :deep(.n-tabs-nav .n-tabs-wrapper) {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}
</style>
