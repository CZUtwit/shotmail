<script setup>
import { computed } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import DOMPurify from 'dompurify'

const { openSettings, showAdminPage } = useGlobalState()
const { t, locale } = useScopedI18n('views.Footer')
const docsUrl = computed(() => `https://shotmail-study.pages.dev/${locale.value === 'zh' ? 'zh' : 'en'}/`)
</script>

<template>
    <footer class="nb-footer">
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
nav { gap: 4px 20px; }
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
    .copyright { order: 1; font-size: 12px; }
}
</style>
