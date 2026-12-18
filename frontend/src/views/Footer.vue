<script setup>
import { computed } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import DOMPurify from 'dompurify'
const { openSettings, creationDomains } = useGlobalState()


const { t, locale } = useScopedI18n('views.Footer')

const docsUrl = computed(() => `https://shotmail-study.pages.dev/${locale.value === 'zh' ? 'zh' : 'en'}/`)

const domains = computed(() => (creationDomains.value || []).map(
    (d) => (typeof d === 'string' ? d : (d.label || d.value))
).filter(Boolean))

const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })
</script>

<template>
    <div class="nb-footer">
        <div class="footer-card">
            <div class="footer-grid">
                <div class="footer-col">
                    <div class="footer-brand">
                        <img class="footer-logo" src="/logo.png" alt="闪邮箱 ShotMail" />
                        <span class="footer-brand-name">{{ t('brandName') }}</span>
                    </div>
                    <p class="footer-tagline">{{ t('tagline') }}</p>
                </div>
                <div class="footer-col">
                    <div class="footer-col-title">{{ t('quickLinks') }}</div>
                    <a class="footer-link" href="https://github.com/CZUtwit/shotmail" target="_blank"
                        rel="noopener noreferrer">{{ t('githubRepo') }}</a>
                    <a class="footer-link" href="https://t.me/dawn_shotmail" target="_blank"
                        rel="noopener noreferrer">{{ t('telegramGroup') }}</a>
                    <a class="footer-link" :href="docsUrl" target="_blank"
                        rel="noopener noreferrer">{{ t('docsSite') }}</a>
                    <a class="footer-link" href="#" @click.prevent="scrollTop">{{ t('backToTop') }}</a>
                </div>
                <div class="footer-col">
                    <div class="footer-col-title">{{ t('availableDomains') }}</div>
                    <ul class="footer-domain-list">
                        <li v-for="domain in domains" :key="domain">{{ domain }}</li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom">
                <n-text depth="3">
                    {{ t('copyright') }} © 2023-{{ new Date().getFullYear() }}
                </n-text>
                <n-text depth="3">
                    <div v-html="DOMPurify.sanitize(openSettings.copyright)"></div>
                </n-text>
            </div>
        </div>
    </div>
</template>


<style scoped>
.nb-footer {
    margin-top: 20px;
    /* match the layout scroll container's 6px shadow room so the footer
       card shares the content column's exact right edge */
    padding-right: 6px;
    box-sizing: border-box;
}

.footer-card {
    background: var(--nb-surface, #ffffff);
    border: 3px solid var(--nb-line, #111111);
    border-radius: 16px;
    box-shadow: var(--nb-shadow, 5px 5px 0 #111111);
    padding: 20px 22px 14px;
}

.footer-grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr 1.2fr;
    gap: 22px;
}

.footer-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
}

.footer-logo {
    display: block;
    width: 34px;
    height: 34px;
    object-fit: cover;
    background: #ffffff;
    border: 3px solid var(--nb-line, #111111);
    border-radius: 10px;
    box-shadow: var(--nb-shadow-sm, 4px 4px 0 #111111);
}

.footer-brand-name {
    font-weight: 900;
    font-size: 18px;
}

.footer-tagline {
    margin: 0 0 12px;
    font-weight: 600;
    line-height: 1.6;
}

.footer-col-title {
    font-weight: 900;
    font-size: 15px;
    margin-bottom: 10px;
}

.footer-link {
    display: flex;
    align-items: center;
    min-height: 40px;
    padding: 4px 0;
    font-weight: 700;
    color: inherit;
    text-decoration: underline;
    text-decoration-color: var(--nb-yellow, #ffd21f);
    text-decoration-thickness: 3px;
    text-underline-offset: 4px;
}

.footer-link:focus-visible {
    outline: 3px solid #2457d6;
    outline-offset: 2px;
    border-radius: 6px;
}

.footer-domain-list {
    list-style: none;
    margin: 0;
    padding: 0;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-weight: 700;
    font-size: 13px;
}

.footer-domain-list li {
    padding: 6px 0;
    border-bottom: 2px dashed rgba(17, 17, 17, 0.35);
    overflow-wrap: anywhere;
}

.footer-domain-list li:last-child {
    border-bottom: none;
}

.footer-bottom {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
    text-align: center;
    border-top: 3px solid var(--nb-line, #111111);
    margin-top: 18px;
    padding: 12px 8px calc(4px + env(safe-area-inset-bottom));
}

@media (max-width: 767px) {
    .footer-link {
        min-height: 44px;
    }

    .footer-grid {
        grid-template-columns: 1fr;
        gap: 16px;
    }

    .footer-card {
        padding: 16px 16px 10px;
    }
}
</style>
