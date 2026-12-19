<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { useElementSize, useMediaQuery } from '@vueuse/core'
import {
  AllInboxOutlined, BarChartOutlined, BuildOutlined, DnsOutlined, EmailOutlined,
  GroupOutlined, InfoOutlined, KeyboardArrowRightRound, ManageAccountsOutlined,
  MenuOpenRound, MoreHorizRound, PaletteOutlined, RedeemOutlined, SendOutlined, TuneOutlined,
} from '@vicons/material'
import { useRouter } from 'vue-router'

import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang, hashPassword } from '../utils'
import Turnstile from '../components/Turnstile.vue'

import SenderAccess from './admin/SenderAccess.vue'
import DomainHealth from "./admin/DomainHealth.vue"
import Statistics from "./admin/Statistics.vue"
import SendBox from './admin/SendBox.vue';
import Account from './admin/Account.vue';
import CreateAccount from './admin/CreateAccount.vue';
import AccountSettings from './admin/AccountSettings.vue';
import UserManagement from './admin/UserManagement.vue';
import UserSettings from './admin/UserSettings.vue';
import UserOauth2Settings from './admin/UserOauth2Settings.vue';
import RoleAddressConfig from './admin/RoleAddressConfig.vue';
import Mails from './admin/Mails.vue';
import MailsUnknow from './admin/MailsUnknow.vue';
import About from './common/About.vue';
import Maintenance from './admin/Maintenance.vue';
import DatabaseManager from './admin/DatabaseManager.vue';
import Appearance from './common/Appearance.vue';
import Telegram from './admin/Telegram.vue';
import Webhook from './admin/Webhook.vue';
import MailWebhook from './admin/MailWebhook.vue';
import WorkerConfig from './admin/WorkerConfig.vue';
import IpBlacklistSettings from './admin/IpBlacklistSettings.vue';
import AiExtractSettings from './admin/AiExtractSettings.vue';
import RedeemCodes from './admin/RedeemCodes.vue';

const {
  adminAuth, showAdminAuth, adminTab, loading,
  globalTabplacement, showAdminPage, userSettings,
  openSettings, showUserSystem
} = useGlobalState()
const message = useMessage()
const router = useRouter()

const SendMail = defineAsyncComponent(() => {
  loading.value = true;
  return import('./admin/SendMail.vue')
    .finally(() => loading.value = false);
});

const cfToken = ref('')
const turnstileRef = ref(null)

const authFunc = async () => {
  try {
    await api.fetch('/open_api/admin_login', {
      method: 'POST',
      body: JSON.stringify({
        password: await hashPassword(tmpAdminAuth.value),
        cf_token: cfToken.value
      })
    });
    adminAuth.value = tmpAdminAuth.value;
    location.reload()
  } catch (error) {
    message.error(error.message || "error");
    turnstileRef.value?.refresh?.();
  }
}

const showLogoutModal = ref(false)

const handleLogout = async () => {
  // 清空管理员认证
  adminAuth.value = '';
  // 重置管理员相关状态
  showAdminAuth.value = false;
  adminTab.value = 'account';
  // 显示成功提示并跳转
  message.success(t('logoutSuccess'));
  await router.push(getRouterPathWithLang('/', locale.value));
}

const { t, locale } = useScopedI18n('views.Admin')

const compactNav = useMediaQuery('(max-width: 1079px)')
const menuOpen = ref(false)
const sections = computed(() => [
  { key: 'account', title: t('mailbox_management'), icon: AllInboxOutlined },
  { key: 'mails', title: t('mails'), icon: EmailOutlined },
  { key: 'user', title: t('user'), icon: GroupOutlined, hidden: !showUserSystem.value },
  { key: 'domainHealth', title: t('domainHealth'), icon: DnsOutlined },
  { key: 'statistics', title: t('statistics'), icon: BarChartOutlined },
  { key: 'redeemCodes', title: t('redeemCodes'), icon: RedeemOutlined, hidden: !openSettings.value.enableRedeemCode },
  { key: 'telegram', title: t('telegram'), icon: SendOutlined },
  { key: 'qucickSetup', title: t('qucickSetup'), icon: TuneOutlined, divider: true },
  { key: 'maintenance', title: t('maintenance'), icon: BuildOutlined },
  { key: 'appearance', title: t('appearance'), icon: PaletteOutlined },
  { key: 'adminAccount', title: t('adminAccount'), icon: ManageAccountsOutlined },
  { key: 'about', title: t('about'), icon: InfoOutlined },
].filter(item => !item.hidden))

// The account list can open an address directly in the Sent subtab.
const current = computed(() => {
  const key = adminTab.value === 'sendBox' ? 'mails' : adminTab.value
  return sections.value.find(item => item.key === key) || sections.value[0]
})

// Keep the same form mounted when the workspace switches between full and compact navigation.
const workspace = ref(null)
const { width } = useElementSize(workspace)
const paneGroups = {
  qucickSetup: [
    ['database', DatabaseManager], ['mailbox_settings', AccountSettings],
    ['user_settings', UserSettings], ['workerconfig', WorkerConfig],
  ],
  account: [
    ['mailbox_list', Account], ['mailbox_create', CreateAccount], ['mailbox_settings', AccountSettings],
    ['senderAccess', SenderAccess], ['ipBlacklistSettings', IpBlacklistSettings],
    ['aiExtractSettings', AiExtractSettings], ['webhookSettings', Webhook],
  ],
  user: [
    ['user_management', UserManagement], ['user_settings', UserSettings],
    ['userOauth2Settings', UserOauth2Settings], ['roleAddressConfig', RoleAddressConfig],
  ],
  mails: [
    ['mails', Mails], ['sendBox', SendBox], ['sendMail', SendMail],
    ['unknow', MailsUnknow], ['mailWebhook', MailWebhook],
  ],
  maintenance: [['database', DatabaseManager], ['workerconfig', WorkerConfig], ['maintenance', Maintenance]],
}
const panes = computed(() => (paneGroups[current.value.key] || [])
  .filter(([key]) => key !== 'user_settings' || showUserSystem.value)
  .map(([key, component]) => ({ key, component, label: t(key) })))
const selectedPane = ref('')
watch(adminTab, key => {
  selectedPane.value = key === 'sendBox' ? 'sendBox' : ''
}, { immediate: true })
const activePane = computed(() => panes.value.find(item => item.key === selectedPane.value) || panes.value[0])
const compactPanes = computed(() => width.value < Math.max(520, panes.value.length * 128))
const visiblePanes = computed(() => {
  if (!compactPanes.value || panes.value.length <= 2) return panes.value
  const [first, second] = panes.value
  return [first, activePane.value === first ? second : activePane.value]
})
const morePanes = computed(() => panes.value.filter(item => !visiblePanes.value.includes(item)))

const selectSection = (key) => {
  adminTab.value = key
  menuOpen.value = false
  window.scrollTo({ top: 0, behavior: 'instant' })
}

const showAdminPasswordModal = computed(() => !showAdminPage.value || showAdminAuth.value)
const tmpAdminAuth = ref('')
// 判断是否通过 admin password 登录（而非用户管理员权限）
const isAdminPasswordLogin = computed(() => !!adminAuth.value)

// 获取当前登录方式
const currentLoginMethod = computed(() => {
  if (adminAuth.value) {
    return t('loginViaPassword');
  } else if (userSettings.value.is_admin) {
    return t('loginViaUserAdmin');
  } else if (openSettings.value.disableAdminPasswordCheck) {
    return t('loginViaDisabledCheck');
  }
  return '';
})

onMounted(async () => {
  // make sure openSettings is fetched for turnstile check
  if (!openSettings.value.fetched) await api.getOpenSettings(message);
  // make sure user_id is fetched
  if (!userSettings.value.user_id) await api.getUserSettings(message);
})
</script>

<template>
  <div v-if="openSettings.fetched && userSettings.fetched">
    <n-modal v-model:show="showAdminPasswordModal" :closable="false" :closeOnEsc="false" :maskClosable="false"
      preset="dialog" :title="t('accessHeader')">
      <p>{{ t('accessTip') }}</p>
      <n-input v-model:value="tmpAdminAuth" type="password" show-password-on="click" @keyup.enter="authFunc" />
      <Turnstile ref="turnstileRef" v-if="openSettings.enableGlobalTurnstileCheck" v-model:value="cfToken" />
      <template #action>
        <n-button @click="authFunc" type="primary" :loading="loading">
          {{ t('ok') }}
        </n-button>
      </template>
    </n-modal>
    <div v-if="showAdminPage" class="admin-layout" :class="{ 'rail-right': globalTabplacement === 'right' }">
      <aside class="admin-rail">
        <button v-if="compactNav" class="section-toggle" type="button" :aria-expanded="menuOpen"
          aria-controls="admin-sections" @click="menuOpen = !menuOpen">
          <n-icon :component="current.icon" />
          {{ current.title }}
          <n-icon :component="MenuOpenRound" />
        </button>
        <nav id="admin-sections" v-show="!compactNav || menuOpen" :aria-label="t('navigation')">
          <button v-for="item in sections" :key="item.key" type="button"
            :class="{ divider: item.divider }" :aria-current="current.key === item.key ? 'page' : undefined"
            :data-testid="'admin-nav-' + item.key" @click="selectSection(item.key)">
            <n-icon :component="item.icon" /><span>{{ item.title }}</span>
            <n-icon v-if="current.key === item.key" :component="KeyboardArrowRightRound" />
          </button>
        </nav>
      </aside>
      <main ref="workspace" class="admin-workspace">
        <h1 v-if="!compactNav && current.key !== 'domainHealth'" class="workspace-title">{{ current.title }}</h1>
        <template v-if="activePane">
          <nav class="section-tabs" :aria-label="current.title">
            <button v-for="pane in visiblePanes" :key="pane.key" type="button"
              :aria-current="pane === activePane ? 'page' : undefined" :aria-label="pane.label" @click="selectedPane = pane.key">
              {{ compactPanes && pane.key === 'mailbox_create' ? t('createShort') : pane.label }}
            </button>
            <n-dropdown v-if="morePanes.length" :options="morePanes" trigger="click" placement="bottom-end"
              @select="key => selectedPane = key">
              <button type="button" aria-haspopup="menu" class="more-panes">
                <n-icon :component="MoreHorizRound" />{{ t('more') }}
              </button>
            </n-dropdown>
          </nav>
          <component :is="activePane.component" :key="current.key + '/' + activePane.key" />
        </template>
        <template v-if="current.key === 'telegram'">
          <Telegram />
        </template>
        <template v-if="current.key === 'domainHealth'">
          <DomainHealth />
        </template>
        <template v-if="current.key === 'statistics'">
          <Statistics />
        </template>
        <template v-if="current.key === 'redeemCodes'">
          <RedeemCodes />
        </template>
        <template v-if="current.key === 'appearance'">
          <Appearance />
        </template>
        <template v-if="current.key === 'adminAccount'">
          <div class="center">
            <n-card>
              <n-space vertical>
                <n-text strong>{{ t('loginMethod') }}</n-text>
                <n-text>{{ currentLoginMethod }}</n-text>
                <n-divider v-if="isAdminPasswordLogin" />
                <n-button v-if="isAdminPasswordLogin" type="warning" @click="showLogoutModal = true" block>
                  {{ t('logout') }}
                </n-button>
              </n-space>
            </n-card>
          </div>
        </template>
        <template v-if="current.key === 'about'">
          <About />
        </template>
      </main>
    </div>
    <n-modal v-model:show="showLogoutModal" preset="dialog" :title="t('logoutConfirmTitle')">
      <p>{{ t('logoutConfirmContent') }}</p>
      <template #action>
        <n-button :loading="loading" @click="handleLogout" size="small" tertiary type="warning">
          {{ t('confirm') }}
        </n-button>
      </template>
    </n-modal>
  </div>
</template>

<style scoped>
.admin-layout {
  --rail: clamp(194px, 15vw, 216px);
  display: grid;
  grid-template-columns: var(--rail) minmax(0, 1fr);
  align-items: start;
  gap: clamp(18px, 2vw, 32px);
}

.rail-right { grid-template-columns: minmax(0, 1fr) var(--rail); }
.rail-right .admin-rail { order: 1; }

.admin-rail {
  position: sticky;
  top: 16px;
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  scrollbar-width: thin;
  background: white;
  border: 2px solid var(--nb-line);
  border-radius: 14px;
  padding: 10px;
  box-shadow: var(--nb-shadow);
}

.admin-rail nav { display: grid; gap: 5px; }
.admin-rail button {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
  min-height: var(--nb-control-height);
  padding: 3px 8px;
  border: 1.5px solid transparent;
  border-radius: 9px;
  background: none;
  font: inherit;
  font-weight: 700;
  line-height: 1.25;
  text-align: left;
  color: var(--nb-text);
  cursor: pointer;
}
.admin-rail .n-icon { flex-shrink: 0; font-size: 20px; }
.admin-rail button span { overflow-wrap: anywhere; }
.admin-rail nav button { gap: 8px; }
.admin-rail nav button .n-icon:last-child { font-size: 16px; }
.admin-rail button .n-icon:last-child { margin-left: auto; }
.admin-rail button:hover { background: var(--nb-cream); }
.admin-rail button:focus-visible { outline: 3px solid #2457d6; outline-offset: -2px; }
.admin-rail button[aria-current] { background: var(--nb-yellow); border-color: var(--nb-line); font-weight: 850; }
.admin-rail .divider { margin-top: 14px; }
.admin-rail .divider::before {
  content: '';
  position: absolute;
  height: 1px;
  background: #ddd8c8;
  inset: -11px 5px auto;
}

.admin-workspace { min-width: 0; text-align: left; }
.admin-workspace > :deep(.center) { margin: 0 !important; justify-content: flex-start; }
.admin-workspace > :deep(.center > .n-card) { width: 100%; max-width: 100% !important; }
.workspace-title, .admin-workspace :deep(.health h2) {
  font-size: clamp(22px, 2vw, 28px);
  font-weight: 900;
  letter-spacing: -.03em;
  line-height: 1.3;
  margin: 0;
}
.workspace-title { margin-bottom: 16px; }
.workspace-title::before, .admin-workspace :deep(.health h2)::before {
  content: '';
  display: inline-block;
  height: .9em;
  width: 7px;
  border-radius: 2px;
  background: var(--nb-yellow);
  margin-right: 10px;
  vertical-align: -.02em;
}
.section-tabs {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  border-bottom: 2px solid var(--nb-line);
  margin-bottom: 18px;
}
.section-tabs button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 3px 8px;
  min-height: var(--nb-control-height);
  background: transparent;
  border: none;
  border-radius: 9px 9px 0 0;
  cursor: pointer;
  color: var(--nb-text);
  font: inherit;
  font-weight: 650;
  line-height: 1.25;
  overflow-wrap: anywhere;
  text-wrap: balance;
}
.section-tabs button:hover { background: var(--nb-soft-cream); }
.section-tabs button:focus-visible { outline: 3px solid #2457d6; outline-offset: -3px; }
.section-tabs button[aria-current] { background: var(--nb-yellow); font-weight: 800; }
.section-tabs .n-icon { font-size: 18px; }
.admin-workspace :deep(.mail-query) { margin-bottom: 12px; }
@media (max-width: 1079px) {
  .admin-layout { display: block; }
  .admin-rail {
    position: static;
    padding: 4px;
    box-shadow: none;
    margin-bottom: 12px;
    max-height: none;
  }
  .section-toggle { font-size: 17px !important; }
  .admin-rail nav { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 4px; }
  .admin-rail .divider { margin: 0; }
  .admin-rail .divider::before, .admin-rail nav .n-icon:last-child { display: none; }
  .admin-rail nav button { padding: 5px 6px; gap: 6px; }
  .section-tabs { margin-bottom: 14px; }
}
</style>
