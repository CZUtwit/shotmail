import { computed, ref } from "vue";
import {
    createGlobalState, useStorage,
    useLocalStorage, useSessionStorage
} from '@vueuse/core'

export const useGlobalState = createGlobalState(
    () => {
        // Dark mode was removed: the site is light-only. `isDark` is kept
        // as a constant `false` so existing consumers (mail rendering,
        // Turnstile widget, etc.) keep working and always take their
        // light path. A previously stored dark preference (VueUse
        // `useDark` persisted it under `vueuse-color-scheme`) is dropped
        // so returning visitors are not affected by stale data.
        const isDark = ref(false)
        try {
            localStorage.removeItem('vueuse-color-scheme')
        } catch { /* storage unavailable - nothing to clean up */ }
        const loading = ref(false);
        const announcement = useLocalStorage('announcement', '');
        const useSimpleIndex = useLocalStorage('useSimpleIndex', false);
        const openSettings = ref({
            fetched: false,
            title: '',
            announcement: '',
            alwaysShowAnnouncement: false,
            prefix: '',
            addressRegex: '',
            needAuth: false,
            adminContact: '',
            disableUserSystem: false,
            enableUserCreateEmail: false,
            disableAnonymousUserCreateEmail: false,
            disableCustomAddressName: false,
            enableUserDeleteEmail: false,
            enableMailReadStatus: false,
            enableAddressExpiry: false,
            enableAutoReply: false,
            enableIndexAbout: false,
            /** @type {string[]} */
            defaultDomains: [],
            /** @type {string[]} */
            randomSubdomainDomains: [],
            /** @type {Array<{label: string, value: string}>} */
            domains: [],
            pausedDomains: [],
            copyright: 'dawn - shotmail（基于 Dream Hunter 开源项目）',
            cfTurnstileSiteKey: '',
            enableWebhook: false,
            isS3Enabled: false,
            enableSendMail: false,
            showGithub: true,
            showGithubForUser: true,
            disableAdminPasswordCheck: false,
            enableAddressPassword: false,
            addressPasswordLoginOnly: false,
            enableAgentEmailInfo: false,
            enableRedeemCode: false,
            redeemCodeUrl: '',
            smtpImapProxyConfig: {
                smtp: {
                    host: '',
                    port: 8025,
                    starttls: false,
                },
                imap: {
                    host: '',
                    port: 11143,
                    starttls: false,
                },
            },
            statusUrl: '',
            enableGlobalTurnstileCheck: false,
        })
        const settings = ref({
            fetched: false,
            send_balance: 0,
            address: '',
            auto_reply: {
                subject: '',
                message: '',
                enabled: false,
                source_prefix: '',
                name: '',
            }
        });
        const sendMailModel = useSessionStorage('sendMailModel', {
            fromName: "",
            toName: "",
            toMail: "",
            subject: "",
            contentType: 'text',
            content: "",
        });
        const showAuth = ref(false);
        const showAddressCredential = ref(false);
        const showAdminAuth = ref(false);
        const auth = useStorage('auth', '');
        const adminAuth = useStorage('adminAuth', '');
        const jwt = useStorage('jwt', '');
        const addressPassword = useSessionStorage('addressPassword', '');
        const adminTab = useSessionStorage('adminTab', "account");
        const adminMailTabAddress = ref("");
        const adminSendBoxTabAddress = ref("");
        // Preview alignment: split default 32%, list preview 2 lines.
        // Drop stored values equal to the old defaults so existing users
        // pick up the new ones; deliberate custom values are kept.
        try {
            if (localStorage.getItem('mailboxSplitSize') === '0.25') localStorage.removeItem('mailboxSplitSize')
            if (localStorage.getItem('mailListPreviewLineClamp') === '1') localStorage.removeItem('mailListPreviewLineClamp')
        } catch { /* storage unavailable */ }
        const mailboxSplitSize = useStorage('mailboxSplitSize', 0.32);
        const mailListView = useStorage('mailListView', false);
        const mailListPreviewLineClamp = useStorage('mailListPreviewLineClamp', 2);
        const useIframeShowMail = useStorage('useIframeShowMail', false);
        const preferShowTextMail = useStorage('preferShowTextMail', false);
        const userJwt = useStorage('userJwt', '');
        const preferredLocale = useStorage('preferredLocale', '');
        const userTab = useSessionStorage('userTab', 'address_management');
        const indexTab = useSessionStorage('indexTab', 'mailbox');
        const globalTabplacement = useStorage('globalTabplacement', 'top');
        const useSideMargin = useStorage('useSideMargin', true);
        const useUTCDate = useStorage('useUTCDate', false);
        const autoLoadRemoteImages = useStorage('autoLoadRemoteImages', true);
        const autoRefresh = useStorage('autoRefresh', false);
        const autoRefreshCountdown = ref(0);
        const configAutoRefreshInterval = useStorage("configAutoRefreshInterval", 60);
        const userOpenSettings = ref({
            fetched: false,
            enable: false,
            enableMailVerify: false,
            /** @type {{ clientID: string, name: string, icon?: string }[]} */
            oauth2ClientIDs: [],
        });
        const userSettings = ref({
            /** @type {boolean} */
            fetched: false,
            /** @type {string} */
            user_email: '',
            /** @type {number} */
            user_id: 0,
            /** @type {boolean} */
            is_admin: false,
            /** @type {string | null} */
            access_token: null,
            /** @type {string | null} */
            new_user_token: null,
            /** @type {null | {domains: string[] | undefined | null, role: string, prefix: string | undefined | null}} */
            user_role: null,
        });
        const showUserSystem = computed(() =>
            openSettings.value.fetched && !openSettings.value.disableUserSystem
        );
        const showUserMailboxes = computed(() =>
            showUserSystem.value && !!userJwt.value
        );
        const showAdminPage = computed(() =>
            !!adminAuth.value
            || userSettings.value.is_admin
            || openSettings.value.disableAdminPasswordCheck
        );
        const telegramApp = ref(window.Telegram?.WebApp || {});
        const isTelegram = ref(!!window.Telegram?.WebApp?.initData);
        const _oauth2StateSession = useSessionStorage('userOauth2SessionState', '');
        const _oauth2StateFallback = useStorage('userOauth2SessionState_fb', '');
        const userOauth2SessionState = computed({
            get: () => _oauth2StateSession.value || _oauth2StateFallback.value,
            set: (v) => { _oauth2StateSession.value = v; _oauth2StateFallback.value = v; }
        });
        const _oauth2ClientIDSession = useSessionStorage('userOauth2SessionClientID', '');
        const _oauth2ClientIDFallback = useStorage('userOauth2SessionClientID_fb', '');
        const userOauth2SessionClientID = computed({
            get: () => _oauth2ClientIDSession.value || _oauth2ClientIDFallback.value,
            set: (v) => { _oauth2ClientIDSession.value = v; _oauth2ClientIDFallback.value = v; }
        });
        const browserFingerprint = ref('');
        return {
            isDark,
            loading,
            settings,
            sendMailModel,
            announcement,
            openSettings,
            creationDomains: computed(() => {
                const paused = openSettings.value.pausedDomains || []
                return openSettings.value.domains.filter(({ value }) =>
                    !paused.some(base => value === base || value.endsWith('.' + base)))
            }),
            showAuth,
            showAddressCredential,
            auth,
            jwt,
            adminAuth,
            showAdminAuth,
            adminTab,
            adminMailTabAddress,
            adminSendBoxTabAddress,
            mailboxSplitSize,
            mailListView,
            mailListPreviewLineClamp,
            useIframeShowMail,
            preferShowTextMail,
            userJwt,
            preferredLocale,
            userTab,
            indexTab,
            userOpenSettings,
            userSettings,
            globalTabplacement,
            useSideMargin,
            useUTCDate,
            autoLoadRemoteImages,
            autoRefresh,
            autoRefreshCountdown,
            configAutoRefreshInterval,
            telegramApp,
            isTelegram,
            showAdminPage,
            showUserSystem,
            showUserMailboxes,
            userOauth2SessionState,
            userOauth2SessionClientID,
            useSimpleIndex,
            addressPassword,
            browserFingerprint,
        }
    },
)
