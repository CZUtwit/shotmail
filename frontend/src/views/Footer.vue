<script setup>
import { computed, ref } from 'vue'
import { useElementVisibility, useMediaQuery, useWindowScroll } from '@vueuse/core'
import { VerticalAlignTopRound } from '@vicons/material'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import DOMPurify from 'dompurify'

const { openSettings, showAdminPage } = useGlobalState()
const { t, locale } = useScopedI18n('views.Footer')
const footer = ref(null)
const atFooter = useElementVisibility(footer)
const wideScreen = useMediaQuery('(min-width: 1280px)')
const { y } = useWindowScroll()
const goToTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
const docsUrl = computed(() => `https://shotmail-study.pages.dev/${locale.value === 'zh' ? 'zh' : 'en'}/`)
</script>

<template>
    <footer ref="footer" class="nb-footer">
        <div class="copyright" :aria-label="t('copyright')">
            <span>© 2023–{{ new Date().getFullYear() }}</span>
            <span v-html="DOMPurify.sanitize(openSettings.copyright)" />
        </div>
        <nav :aria-label="t('quickLinks')">
            <a v-if="openSettings.showGithub && (openSettings.showGithubForUser || showAdminPage)"
                :title="t('githubRepo')" href="https://github.com/CZUtwit/shotmail" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a :title="t('telegramGroup')" href="https://t.me/dawn_shotmail" target="_blank" rel="noopener noreferrer">Telegram</a>
            <a :href="docsUrl" target="_blank" rel="noopener noreferrer">{{ t('docsSite') }}</a>
        </nav>
        <button v-if="!wideScreen || y > 400" class="back-top" :class="{ floating: wideScreen && !atFooter }"
            type="button" :aria-label="t('backTop')" :title="t('backTop')" @click="goToTop">
            <n-icon size="24" :component="VerticalAlignTopRound" />
        </button>
    </footer>
</template>

<style scoped>
.nb-footer, nav, .copyright {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
}

.nb-footer {
    border-top: 1.5px solid var(--nb-line);
    justify-content: space-between;
    padding-top: 6px;
    gap: 4px 18px;
    font-size: 13px;
}

.copyright { gap: 0 6px; color: #514d44; overflow-wrap: anywhere; }
nav { gap: 4px 16px; margin-left: auto; }
.back-top {
    display: inline-grid;
    place-items: center;
    width: var(--nb-control-height);
    height: var(--nb-control-height);
    border: 2px solid var(--nb-line);
    border-radius: 12px;
    background: var(--nb-yellow);
    box-shadow: var(--nb-shadow-sm);
    cursor: pointer;
    color: var(--nb-text);
}
.back-top.floating {
    position: fixed;
    right: var(--nb-safe-edge);
    bottom: max(24px, env(safe-area-inset-bottom));
    z-index: 10;
}
a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-weight: 750;
    text-decoration: none;
    color: var(--nb-text);
}
a:hover { text-decoration: underline 3px var(--nb-yellow); text-underline-offset: 4px; }
@media (max-width: 767px) {
    .nb-footer, .copyright { justify-content: center; text-align: center; }
    nav { margin-left: 0; justify-content: center; }
    .copyright { order: 1; font-size: 12px; }
}
</style>
