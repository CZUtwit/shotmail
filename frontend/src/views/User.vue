<script setup>
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../store'

import AddressMangement from './user/AddressManagement.vue';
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
    <div v-if="showUserSystem">
        <UserBar />
        <n-tabs v-if="userSettings.user_email" type="card" class="user-pages" :lang="locale" v-model:value="userTab" :placement="globalTabplacement">
            <n-tab-pane name="address_management" :tab="t('address_management')">
                <AddressMangement />
            </n-tab-pane>
            <n-tab-pane name="user_mail_box_tab" :tab="t('user_mail_box_tab')">
                <UserMailBox />
            </n-tab-pane>
            <n-tab-pane v-if="openSettings.enableSendMail" name="user_sendbox" :tab="userMailT('sendbox')">
                <UserSendBox mode="sendbox" />
            </n-tab-pane>
            <n-tab-pane v-if="openSettings.enableSendMail" name="user_send_mail" :tab="t('send_mail')">
                <UserSendBox mode="send_mail" @sent="userTab = 'user_sendbox'" />
            </n-tab-pane>
            <n-tab-pane name="user_settings" :tab="t('user_settings')">
                <UserSettingsPage />
            </n-tab-pane>
            <n-tab-pane name="bind_address" :tab="t('bind_address')">
                <BindAddress />
            </n-tab-pane>
        </n-tabs>
    </div>
</template>


<style scoped>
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
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
    }
}
@media (max-width: 500px) {
    .user-pages:not([lang="zh"]):is(.n-tabs--top, .n-tabs--bottom) > :deep(.n-tabs-nav .n-tabs-wrapper) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}
</style>
