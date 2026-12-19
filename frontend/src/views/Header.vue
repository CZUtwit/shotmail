<script setup>
import { ref, computed, onMounted } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useHead } from '@unhead/vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { NDrawer, NDrawerContent } from 'naive-ui'
import {
    MenuFilled,
    AdminPanelSettingsFilled, MonitorHeartFilled,
    KeyboardArrowDownOutlined
} from '@vicons/material'
import { Envelope, GithubAlt, Language, User } from '@vicons/fa'

import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang, hashPassword } from '../utils'
import { DEFAULT_LOCALE, isSupportedLocale, replaceLocaleInFullPath } from '../i18n/utils'
import { getLocaleLabel, SUPPORTED_LOCALES } from '../i18n/locale-registry'
import Turnstile from '../components/Turnstile.vue'

const message = useMessage()
const notification = useNotification()

const {
    isTelegram, showAdminPage, showUserSystem,
    showAuth, auth, loading, openSettings, preferredLocale, userSettings
} = useGlobalState()
const route = useRoute()
const router = useRouter()
const isMobile = useMediaQuery('(max-width: 1100px)')

const showMobileMenu = ref(false)
const cfToken = ref('')
const turnstileRef = ref(null)

const authFunc = async () => {
    try {
        await api.fetch('/open_api/site_login', {
            method: 'POST',
            body: JSON.stringify({
                password: await hashPassword(auth.value),
                cf_token: cfToken.value
            })
        });
        location.reload()
    } catch (error) {
        message.error(error.message || "error");
        turnstileRef.value?.refresh?.();
    }
}

const languageOptions = SUPPORTED_LOCALES.map((locale) => ({
    label: getLocaleLabel(locale),
    value: locale,
    key: locale,
}))

const currentLocaleLabel = computed(() => {
    return languageOptions.find(opt => opt.value === locale.value)?.label || locale.value;
});

const { t, locale } = useScopedI18n('views.Header')

const changeLocale = async (lang) => {
    if (!isSupportedLocale(lang)) {
        return;
    }

    const currentFullPath = route.fullPath;
    const targetFullPath = replaceLocaleInFullPath(currentFullPath, lang);

    if (lang === locale.value && targetFullPath === currentFullPath) {
        showMobileMenu.value = false;
        return;
    }

    if (lang === DEFAULT_LOCALE) {
        preferredLocale.value = DEFAULT_LOCALE;
    }

    let localeSwitched = false;
    try {
        await router.push({ path: targetFullPath, force: true });
        localeSwitched = router.currentRoute.value.fullPath === targetFullPath;
        if (!localeSwitched) {
            await router.replace({ path: targetFullPath, force: true });
            localeSwitched = router.currentRoute.value.fullPath === targetFullPath;
        }
    } catch (error) {
        console.error('Failed to switch locale', error);
    } finally {
        showMobileMenu.value = false;
    }

    if (localeSwitched) preferredLocale.value = lang;
}

const version = import.meta.env.PACKAGE_VERSION ? `v${import.meta.env.PACKAGE_VERSION}` : "";
const showGithubForCurrentUser = computed(() => {
    if (!openSettings.value.showGithub) return false;
    if (openSettings.value.showGithubForUser) return true;
    return showAdminPage.value;
});

const menuOptions = computed(() => [
    { key: 'home', label: t('mailbox'), icon: Envelope, path: '/' },
    { key: 'user', label: t('userCenter'), icon: User, path: '/user', hidden: !showUserSystem.value || isTelegram.value },
    { key: 'admin', label: t('admin'), icon: AdminPanelSettingsFilled, path: '/admin', hidden: !showAdminPage.value },
].filter(item => !item.hidden))

useHead({
    title: () => openSettings.value.title || t('title'),
    meta: [
        { name: "description", content: openSettings.value.description || t('title') },
    ]
});

const logoClickCount = ref(0);
const logoClick = async () => {
    if (route.path.includes("admin")) {
        logoClickCount.value = 0;
        return;
    }
    if (logoClickCount.value >= 5) {
        logoClickCount.value = 0;
        message.info("Change to admin Page");
        loading.value = true;
        await router.push(getRouterPathWithLang('/admin', locale.value));
        loading.value = false;
    } else {
        logoClickCount.value++;
    }
    if (logoClickCount.value > 0) {
        message.info(`Click ${5 - logoClickCount.value + 1} times to enter the admin page`);
    }
}

onMounted(async () => {
    await api.getOpenSettings(message, notification);
    // make sure user_id is fetched
    if (showUserSystem.value && !userSettings.value.user_id) await api.getUserSettings(message);
});
</script>

<template>
    <header class="top-nav">
        <button type="button" class="brand" :aria-label="openSettings.title || t('title')" @click="logoClick">
            <img class="header-logo" src="/logo.png" alt="" width="46" height="46" />
            <span class="brand-text">
                <strong>{{ openSettings.title || t('title') }}</strong>
                <small>{{ t('subtitle') }}</small>
            </span>
        </button>
        <button v-if="isMobile" type="button" class="nav-link menu-toggle"
            :aria-expanded="showMobileMenu" @click="showMobileMenu = true">
            <n-icon :component="MenuFilled" /> {{ t('menu') }}
        </button>
        <component :is="isMobile ? NDrawer : 'div'" v-bind="isMobile ? {
            show: showMobileMenu, placement: 'right', width: 'min(340px, 92vw)',
            'onUpdate:show': value => showMobileMenu = value
        } : {}">
            <component :is="isMobile ? NDrawerContent : 'div'"
                v-bind="isMobile ? { title: t('menu'), closable: true } : {}">
                <nav :class="isMobile ? 'mobile-nav' : 'header-nav'" :aria-label="t('menu')">
                    <RouterLink v-for="item in menuOptions" :key="item.key" class="nav-link"
                        :to="getRouterPathWithLang(item.path, locale)" @click="showMobileMenu = false">
                        <n-icon :component="item.icon" /> {{ item.label }}
                    </RouterLink>
                    <a v-if="openSettings.statusUrl" :href="openSettings.statusUrl" class="nav-link" target="_blank"
                        rel="noopener noreferrer"><n-icon :component="MonitorHeartFilled" />{{ t('status') }}</a>
                    <n-dropdown :options="languageOptions" @select="changeLocale" trigger="click">
                        <button type="button" class="nav-link header-locale-button">
                            <n-icon :component="Language" /> {{ currentLocaleLabel }}
                            <n-icon :component="KeyboardArrowDownOutlined" />
                        </button>
                    </n-dropdown>
                    <a v-if="showGithubForCurrentUser" class="nav-link header-version-button"
                        target="_blank" rel="noopener noreferrer" href="https://github.com/CZUtwit/shotmail">
                        <n-icon :component="GithubAlt" />{{ version || 'GitHub' }}
                    </a>
                </nav>
            </component>
        </component>
        <n-modal v-model:show="showAuth" :closable="false" :closeOnEsc="false" :maskClosable="false" preset="dialog"
            :title="t('accessHeader')">
            <p>{{ t('accessTip') }}</p>
            <n-input v-model:value="auth" type="password" show-password-on="click" @keyup.enter="authFunc" />
            <Turnstile ref="turnstileRef" v-if="openSettings.enableGlobalTurnstileCheck" v-model:value="cfToken" />
            <template #action>
                <n-button :loading="loading" @click="authFunc" type="primary">
                    {{ t('ok') }}
                </n-button>
            </template>
        </n-modal>
    </header>
</template>

<style scoped>
.top-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 16px;
    background: var(--nb-yellow);
    border: 2px solid var(--nb-line);
    border-radius: 16px;
    box-shadow: 3px 3px 0 var(--nb-line);
}

.brand, .nav-link {
    display: inline-flex;
    align-items: center;
    font: inherit;
    cursor: pointer;
    background: transparent;
    border: 0;
    color: var(--nb-text);
    border-radius: 10px;
    padding: 0;
}

.brand { text-align: left; min-width: 0; gap: 12px; }
.header-logo {
    flex: none;
    object-fit: contain;
    background: white;
    border: 2px solid;
    border-radius: 11px;
}

.brand-text { min-width: 0; }
.brand-text > * { display: block; white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.brand strong { font-size: 23px; line-height: 1.18; font-weight: 900; letter-spacing: -.02em; }
.brand small { font-size: 11px; font-weight: 800; letter-spacing: .08em; }

.header-nav {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(108px, 1fr);
    gap: 8px;
}

.nav-link {
    justify-content: center;
    height: var(--nb-control-height);
    padding: 0 12px;
    gap: 8px;
    font-weight: 750;
    text-align: center;
    line-height: 1.2;
    min-width: 0;
    overflow-wrap: anywhere;
    text-decoration: none;
    background: #fff9dc;
    border: 1.5px solid var(--nb-line);
    transition: background-color .15s;
}
.nav-link .n-icon { font-size: 17px; flex-shrink: 0; }
.nav-link:hover { background: white; }
.nav-link.router-link-exact-active { background: var(--nb-line); color: white; }
.header-version-button { background: var(--nb-soft-blue); }
.brand:focus-visible, .nav-link:focus-visible { outline: 3px solid #2457d6; outline-offset: 2px; }
.mobile-nav { display: grid; gap: 10px; }
.mobile-nav .nav-link { justify-content: flex-start; }
.menu-toggle { background: white; flex-shrink: 0; }
@media (max-width: 380px) {
    .brand:not(:lang(zh)) small { display: none; }
}
@media (max-width: 767px) {
    .top-nav { padding: 9px 10px; gap: 10px; border-radius: 12px; }
    .header-logo { width: 40px; height: 40px; }
    .brand { gap: 8px; }
    .brand strong { font-size: 19px; }
    .brand small { font-size: 10px; letter-spacing: .04em; }
    .menu-toggle { padding: 0 10px; gap: 5px; }
}
</style>
