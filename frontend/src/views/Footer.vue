<script setup>
import { computed } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import DOMPurify from 'dompurify'
const { openSettings } = useGlobalState()


const { t, locale } = useScopedI18n('views.Footer')

const docsUrl = computed(() => `https://shotmail-study.pages.dev/${locale.value === 'zh' ? 'zh' : 'en'}/`)

const domains = computed(() => (openSettings.value.domains || []).map(
    (d) => (typeof d === 'string' ? d : (d.label || d.value))
).filter(Boolean))

const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })
</script>

<template>
    <div class="nb-footer">
        <n-divider class="footer-divider" />
        <div class="footer-card">
            <div class="footer-grid">
                <div class="footer-col">
                    <div class="footer-brand">
                        <img class="footer-logo" src="/logo.png" alt="闪邮箱 ShotMail" />
                        <span class="footer-brand-name">{{ t('brandName') }}</span>
                    </div>
                    <p class="footer-tagline">{{ t('tagline') }}</p>
                    <n-space :size="10">
                        <n-button tag="a" href="https://github.com/CZUtwit/shotmail" target="_blank"
                            rel="noopener noreferrer" size="small" tertiary type="primary">
                            GitHub
                        </n-button>
                        <n-button tag="a" href="https://t.me/dawn_shotmail" target="_blank"
                            rel="noopener noreferrer" size="small" tertiary type="success">
                            Telegram
                        </n-button>
                    </n-space>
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
                    <div class="footer-domains">
                        <n-tag v-for="domain in domains" :key="domain" size="small" type="info">
                            {{ domain }}
                        </n-tag>
                    </div>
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
}

.footer-divider {
    margin: 0;
    padding: 0 var(--x-padding);
}

.footer-card {
    background: var(--nb-surface, #ffffff);
    border: 3px solid var(--nb-line, #111111);
    border-radius: 16px;
    box-shadow: var(--nb-shadow, 5px 5px 0 #111111);
    padding: 20px 22px 14px;
    margin-top: 14px;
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
    display: block;
    padding: 5px 0;
    font-weight: 700;
    color: inherit;
    text-decoration: none;
}

.footer-link:hover {
    text-decoration: underline;
}

.footer-link:focus-visible {
    outline: 3px solid #2457d6;
    outline-offset: 2px;
    border-radius: 6px;
}

.footer-domains {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.footer-bottom {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
    text-align: center;
    border-top: 2px solid var(--nb-divider, #ece1bd);
    margin-top: 18px;
    padding: 12px 8px calc(4px + env(safe-area-inset-bottom));
}

@media (max-width: 767px) {
    .footer-grid {
        grid-template-columns: 1fr;
        gap: 16px;
    }

    .footer-card {
        padding: 16px 16px 10px;
    }
}
</style>
