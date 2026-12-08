<script setup>
import { computed, onMounted, watchEffect } from 'vue'
import { useHead } from '@unhead/vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useGlobalState } from './store'
import { useIsMobile } from './utils/composables'
import Header from './views/Header.vue';
import Footer from './views/Footer.vue';
import { api } from './api'
import { getNaiveLocaleConfig } from './i18n/naive-locale'
import { DEFAULT_LOCALE, isSupportedLocale } from './i18n/utils'
import { APP_CONFIG } from './config'

const {
  loading, useSideMargin, telegramApp, isTelegram
} = useGlobalState()
const adClient = APP_CONFIG.GOOGLE_AD_CLIENT;
const adSlot = APP_CONFIG.GOOGLE_AD_SLOT;
const { locale } = useI18n({ useScope: 'global' });
// Light-only site: no dark theme is applied, the light neo-brutalist
// overrides below always win.
// Neo-brutalist light theme: palette only (colors / radii). The heavy
// lifting (3px borders, hard shadows) lives in styles/neo-brutalist.css.
// Type colors are darkened variants so Naive's own tinted text stays
// readable; the bright accent fills are painted by the CSS file.
const neoBrutalistThemeOverrides = {
  common: {
    primaryColor: '#111111',
    primaryColorHover: '#333333',
    primaryColorPressed: '#000000',
    primaryColorSuppl: '#111111',
    infoColor: '#3b6fd4',
    infoColorHover: '#2f5cb8',
    infoColorPressed: '#274e9e',
    infoColorSuppl: '#3b6fd4',
    successColor: '#1e9e6a',
    successColorHover: '#188a5b',
    successColorPressed: '#14754d',
    successColorSuppl: '#1e9e6a',
    warningColor: '#b8860b',
    warningColorHover: '#9a7209',
    warningColorPressed: '#7d5d07',
    warningColorSuppl: '#b8860b',
    errorColor: '#e5487b',
    errorColorHover: '#cf3a6a',
    errorColorPressed: '#b92f59',
    errorColorSuppl: '#e5487b',
    borderRadius: '12px',
    borderRadiusSmall: '10px',
    // WCAG AA contrast (UI UX Pro Max audit 2026-12-08): tertiary text
    // and placeholders were below 4.5:1 on the cream/white surfaces.
    textColor3: '#5f666d',
    placeholderColor: '#6b7280',
    fontWeightStrong: '700',
    // Unified control-height scale (mirrors --nb-control-height* in
    // styles/responsive.css): every control derives its height from
    // these, so buttons, inputs, selects and tabs stay level.
    // One height for every size variant: the size="tiny|small|large"
    // props scattered across the pages no longer produce differently
    // tall buttons / inputs / selects next to each other. Dense data
    // tables are compacted separately in styles/responsive.css.
    heightTiny: '40px',
    heightSmall: '40px',
    heightMedium: '40px',
    heightLarge: '40px',
    heightHuge: '40px',
  },
  Button: {
    borderRadiusTiny: '12px',
    borderRadiusMedium: '12px',
    borderRadiusSmall: '12px',
    borderRadiusLarge: '12px',
    fontWeight: '700',
    // Same text size, side padding and icon size at every size.
    fontSizeTiny: '14px',
    fontSizeSmall: '14px',
    fontSizeMedium: '14px',
    fontSizeLarge: '14px',
    paddingTiny: '0 14px',
    paddingSmall: '0 14px',
    paddingMedium: '0 14px',
    paddingLarge: '0 14px',
    iconSizeTiny: '18px',
    iconSizeSmall: '18px',
    iconSizeMedium: '18px',
    iconSizeLarge: '18px',
  },
  Card: {
    borderRadius: '16px',
    // compact card padding (the 20px/24px defaults left wide margins)
    paddingSmall: '12px',
    paddingMedium: '16px',
  },
  Input: {
    borderRadius: '12px',
  },
  Pagination: {
    // Match the control scale so pagination items sit flush with
    // neighbouring buttons instead of Naive's smaller defaults.
    itemSizeSmall: '40px',
    itemSizeMedium: '40px',
    itemSizeLarge: '40px',
  },
  Menu: {
    // Header menu items level with the 40px buttons beside them.
    itemHeight: '40px',
  },
}
const localeConfig = computed(() => getNaiveLocaleConfig(isSupportedLocale(locale.value) ? locale.value : DEFAULT_LOCALE))
const isMobile = useIsMobile()
const route = useRoute()
// Keep reading pages at a comfortable width; admin tables and users who
// turned side margins off still get the full width.
const containMain = computed(() => useSideMargin.value && !route.path.includes('admin'))
const showSideMargin = computed(() => !isMobile.value && useSideMargin.value);
const showAd = computed(() => !isMobile.value && adClient && adSlot);
const gridMaxCols = computed(() => showAd.value ? 8 : 12);

watchEffect(() => {
  if (typeof document === 'undefined') return
  document.documentElement.lang = isSupportedLocale(locale.value) ? locale.value : DEFAULT_LOCALE
  // Light-only site: the neo-brutalist look (see
  // styles/neo-brutalist.css) always applies; the dark class is never set.
  document.documentElement.classList.add('nb-light')
  document.documentElement.classList.remove('nb-dark')
})

if (showAd.value) {
  useHead({
    script: [{
      src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adClient}`,
      async: true,
      crossorigin: 'anonymous',
    }],
  })
}

onMounted(async () => {
  try {
    await api.getUserSettings();
  } catch (error) {
    console.error(error);
  }

  const token = APP_CONFIG.CF_WEB_ANALY_TOKEN;

  const exist = document.querySelector('script[src="https://static.cloudflareinsights.com/beacon.min.js"]') !== null
  if (token && !exist) {
    const script = document.createElement('script');
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon = `{ token: ${token} }`;
    document.body.appendChild(script);
  }

  // check if google ad is enabled
  if (showAd.value) {
    (window.adsbygoogle = window.adsbygoogle || []).push({});
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }


  // check if telegram is enabled
  const enableTelegram = APP_CONFIG.IS_TELEGRAM;
  if (
    (typeof enableTelegram === 'boolean' && enableTelegram === true)
    ||
    (typeof enableTelegram === 'string' && enableTelegram === 'true')
  ) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://telegram.org/js/telegram-web-app.js';
      script.onload = resolve;
      script.onerror = reject;
      document.body.appendChild(script);
    });
    telegramApp.value = window.Telegram?.WebApp || {};
    isTelegram.value = !!window.Telegram?.WebApp?.initData;
  }
});
</script>

<template>
  <n-config-provider :locale="localeConfig.locale" :date-locale="localeConfig.dateLocale" :theme-overrides="neoBrutalistThemeOverrides">
    <n-global-style />
    <n-spin description="loading..." :show="loading">
      <n-notification-provider container-style="margin-top: 60px;">
        <n-message-provider container-style="margin-top: 20px;">
          <n-grid class="app-shell-grid" x-gap="12" :cols="gridMaxCols">
            <n-gi v-if="showSideMargin" span="1">
              <div class="side" v-if="showAd">
                <ins class="adsbygoogle" style="display:block" :data-ad-client="adClient" :data-ad-slot="adSlot"
                  data-ad-format="auto" data-full-width-responsive="true"></ins>
              </div>
            </n-gi>
            <n-gi :span="!showSideMargin ? gridMaxCols : (gridMaxCols - 2)">
              <div class="main app-main" :class="{ 'app-main--contained': containMain }">
                <n-space class="app-content-space" vertical>
                  <n-layout>
                    <Header />
                    <router-view></router-view>
                  </n-layout>
                  <Footer />
                </n-space>
              </div>
            </n-gi>
            <n-gi v-if="showSideMargin" span="1">
              <div class="side" v-if="showAd">
                <ins class="adsbygoogle" style="display:block" :data-ad-client="adClient" :data-ad-slot="adSlot"
                  data-ad-format="auto" data-full-width-responsive="true"></ins>
              </div>
            </n-gi>
          </n-grid>
          <n-back-top />
        </n-message-provider>
      </n-notification-provider>
    </n-spin>
  </n-config-provider>
</template>


<style>
.n-switch {
  /* toolbars already have a 12px gap between items */
  margin-left: 4px;
  margin-right: 4px;
  vertical-align: middle;
}

@media (hover: none) and (pointer: coarse) and (max-width: 1024px) {
  :where(input, textarea, select, [contenteditable="true"]) {
    font-size: 16px !important;
  }

  :where(.n-input, .n-input-number, .n-base-selection, .n-input-group-label) {
    --n-font-size: 16px !important;
  }
}
</style>

<style scoped>
/* Keep the application content in normal document flow. A fixed 100vh
   wrapper clipped long admin forms and made mobile scrolling inconsistent. */
.app-shell-grid {
  min-height: 100vh;
  min-height: 100svh;
  height: auto;
  align-items: start;
}

.app-shell-grid > :deep(.n-gi) {
  min-width: 0;
  min-height: 100vh;
  min-height: 100svh;
  height: auto;
}

.side {
  min-height: 100vh;
  min-height: 100svh;
  height: auto;
}

.app-main {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-width: 1680px;
  min-height: 100vh;
  min-height: 100svh;
  height: auto;
  margin-inline: auto;
  text-align: initial;
}

.app-content-space {
  min-width: 0;
  min-height: 100vh;
  min-height: 100svh;
  height: auto;
}

.app-content-space :deep(.n-space-item) {
  min-width: 0;
}

/* Pin the footer (last item) to the bottom of the viewport-height
   column so short pages no longer leave blank background below it. */
.app-content-space :deep(> div:last-child) {
  margin-top: auto;
}

.app-main--contained {
  max-width: 1200px;
}

@media (max-width: 767px) {
  .app-main {
    padding-top: env(safe-area-inset-top);
    padding-left: max(12px, env(safe-area-inset-left));
    /* 6px more comes from the layout's shadow room */
    padding-right: max(6px, env(safe-area-inset-right));
  }
}
</style>
