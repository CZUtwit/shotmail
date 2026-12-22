<script setup>
import { computed, ref } from 'vue'
import { PauseRound, PlayArrowRound } from '@vicons/material'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../../store'

const { creationDomains } = useGlobalState()
const { t } = useScopedI18n('views.index.HomeSections')

const domains = computed(() => (creationDomains.value || []).map(
    (d) => (typeof d === 'string' ? d : (d.label || d.value))
).filter(Boolean))

const previewLimit = 3
const expanded = ref(false)
const visibleDomains = computed(() => expanded.value ? domains.value : domains.value.slice(0, previewLimit))

const steps = [
    { num: '01', color: 'var(--nb-yellow)', titleKey: 'step1Title', descKey: 'step1Desc' },
    { num: '02', color: 'var(--nb-pink)', titleKey: 'step2Title', descKey: 'step2Desc' },
    { num: '03', color: 'var(--nb-mint)', titleKey: 'step3Title', descKey: 'step3Desc' },
]

const faqs = [
    { qKey: 'faq1Q', aKey: 'faq1A' },
    { qKey: 'faq2Q', aKey: 'faq2A' },
    { qKey: 'faq3Q', aKey: 'faq3A' },
    { qKey: 'faq4Q', aKey: 'faq4A' },
]

// Feature marquee reuses the existing feature/step labels (no new copy);
// the track is duplicated once for a seamless -50% loop.
const marqueeKeys = [
    'featureCodeTitle', 'featureDomainsTitle', 'featurePrivacyTitle',
    'stepsTitle', 'featureTgTitle', 'featuresTitle',
]
const paused = ref(false)
const marqueeItems = computed(() => [...marqueeKeys, ...marqueeKeys].map(key => t(key)))

const openFaq = ref('')
const toggleFaq = (key) => {
    openFaq.value = openFaq.value === key ? '' : key
}
</script>

<template>
    <div class="home-sections">
        <div class="nb-marquee" :class="{ paused }">
            <div class="nb-marquee-window" aria-hidden="true">
                <div class="nb-marquee-track">
                    <div class="nb-marquee-group" v-for="group in 2" :key="group">
                        <span v-for="(item, i) in marqueeItems" :key="i" class="nb-marquee-item">{{ item }}</span>
                    </div>
                </div>
            </div>
            <button type="button" :aria-label="paused ? t('play') : t('pause')" @click="paused = !paused">
                <n-icon size="24" :component="paused ? PlayArrowRound : PauseRound" />
            </button>
        </div>
        <!-- How it works -->
        <section class="home-section" aria-labelledby="home-how-title">
            <h2 class="section-bar section-bar--pink" id="home-how-title">{{ t('stepsTitle') }}</h2>
            <div class="steps-grid">
                <div v-for="step in steps" :key="step.num" class="step-card">
                    <div class="step-num" :style="{ background: step.color }">{{ step.num }}</div>
                    <div class="step-body">
                        <div class="step-title">{{ t(step.titleKey) }}</div>
                        <p class="step-desc">{{ t(step.descKey) }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Features -->
        <section class="home-section" aria-labelledby="home-features-title">
            <h2 class="section-bar section-bar--mint" id="home-features-title">{{ t('featuresTitle') }}</h2>
            <div class="features-grid">
                <div class="feature-column">
                    <div class="feature-card">
                        <div class="feature-icon feature-icon--yellow">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M2 12h20" />
                                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                            </svg>
                        </div>
                        <div class="feature-title">{{ t('featureDomainsTitle') }}</div>
                        <p class="feature-desc">{{ t('featureDomainsDesc') }}</p>
                        <TransitionGroup name="chip" tag="ul" id="home-domains" class="domain-list">
                            <li v-for="domain in visibleDomains" :key="domain">{{ domain }}</li>
                        </TransitionGroup>
                        <button v-if="domains.length > previewLimit" type="button" class="domain-toggle"
                            aria-controls="home-domains" :aria-expanded="expanded" @click="expanded = !expanded">
                            {{ expanded ? t('collapse') : t('showAll', { count: domains.length }) }}
                        </button>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon feature-icon--pink">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                            </svg>
                        </div>
                        <div class="feature-title">{{ t('featureCodeTitle') }}</div>
                        <p class="feature-desc">{{ t('featureCodeDesc') }}</p>
                    </div>
                </div>
                <div class="feature-column">
                    <div class="feature-card">
                        <div class="feature-icon feature-icon--mint">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                            </svg>
                        </div>
                        <div class="feature-title">{{ t('featurePrivacyTitle') }}</div>
                        <p class="feature-desc">{{ t('featurePrivacyDesc') }}</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon feature-icon--blue">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M22 2L11 13" />
                                <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                            </svg>
                        </div>
                        <div class="feature-title">{{ t('featureTgTitle') }}</div>
                        <p class="feature-desc">{{ t('featureTgDesc') }}</p>
                        <a class="feature-link" href="https://t.me/dawn_shotmail" target="_blank" rel="noopener noreferrer">t.me/dawn_shotmail</a>
                    </div>
                </div>
            </div>
        </section>

        <!-- FAQ -->
        <section class="home-section" aria-labelledby="home-faq-title">
            <h2 class="section-bar section-bar--blue" id="home-faq-title">{{ t('faqTitle') }}</h2>
            <div class="faq-list">
                <div v-for="faq in faqs" :key="faq.qKey" class="faq-card" :class="{ open: openFaq === faq.qKey }">
                    <button type="button" class="faq-head" :aria-expanded="openFaq === faq.qKey"
                        :aria-controls="faq.qKey" @click="toggleFaq(faq.qKey)">
                        <span>{{ t(faq.qKey) }}</span>
                        <span class="faq-plus" aria-hidden="true">+</span>
                    </button>
                    <div :id="faq.qKey" :aria-hidden="openFaq !== faq.qKey" class="faq-body">
                        <div><p class="faq-answer">{{ t(faq.aKey) }}</p></div>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<style scoped>
.home-sections {
    margin-top: var(--nb-section-gap);
}

.home-section:not(:last-child) {
    margin-bottom: var(--nb-section-gap);
}

.section-bar {
    display: flex;
    align-items: center;
    width: 100%;
    box-sizing: border-box;
    border: 3px solid var(--nb-line, #111111);
    border-radius: 12px;
    box-shadow: var(--nb-shadow-sm, 4px 4px 0 #111111);
    padding: 10px 18px;
    font-weight: 900;
    font-size: 18px;
    color: #111111;
    margin: 0 0 16px;
}

.section-bar--pink {
    background: var(--nb-pink, #ff6fa5);
}

.section-bar--mint {
    background: var(--nb-mint, #7fe7d2);
}

.section-bar--blue {
    background: var(--nb-blue, #8fb8ff);
}

.steps-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
}

.step-card {
    display: flex;
    align-items: flex-start;
    gap: 18px;
    padding: 20px 18px;
    background: var(--nb-surface, #ffffff);
    border: 3px solid var(--nb-line, #111111);
    border-radius: 16px;
    box-shadow: var(--nb-shadow, 5px 5px 0 #111111);
    overflow: hidden;
}

.step-num {
    display: grid;
    place-items: center;
    flex: none;
    width: 46px;
    height: 46px;
    border-radius: 12px;
    border: 3px solid var(--nb-line);
    box-shadow: 3px 3px 0 var(--nb-line);
    font: 900 21px/1 ui-monospace, monospace;
    color: var(--nb-line);
    transform: rotate(-4deg);
}

.step-card:nth-child(2) .step-num { transform: rotate(4deg); }

.step-title {
    font-weight: 900;
    font-size: 17px;
    margin-bottom: 6px;
}

.step-desc {
    margin: 0;
    font-weight: 600;
    line-height: 1.65;
}

.features-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 16px;
}

.feature-column {
    display: grid;
    min-width: 0;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
}

.feature-card {
    display: grid;
    grid-template-columns: 46px minmax(0, 1fr);
    align-items: start;
    gap: 4px 14px;
    overflow-wrap: anywhere;
    background: var(--nb-surface, #ffffff);
    border: 3px solid var(--nb-line, #111111);
    border-radius: 16px;
    box-shadow: var(--nb-shadow, 5px 5px 0 #111111);
    padding: 16px;
}

.feature-card > :not(.feature-icon) { grid-column: 2; }
.feature-card > .feature-icon { grid-row: 1 / 3; margin: 0; }

.feature-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    border: 2.5px solid var(--nb-line, #111111);
    border-radius: 12px;
    color: #111111;
}

.domain-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 6px 0 0;
    list-style: none;
    padding: 0;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-weight: 700;
    font-size: 13px;
}

.domain-list li {
    max-width: 100%;
    padding: 3px 8px;
    background: var(--nb-soft-yellow);
    border: 1px solid var(--nb-line);
    border-radius: 7px;
    overflow-wrap: anywhere;
}
.domain-toggle {
    justify-self: start;
    color: var(--nb-text);
    background: transparent;
    cursor: pointer;
    border: 0;
    padding: 0;
    min-height: var(--nb-control-height);
    font-weight: 800;
    text-decoration: underline 2px;
    text-underline-offset: 4px;
}

.feature-link {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-weight: 800;
    color: inherit;
    text-decoration: underline;
    text-decoration-color: var(--nb-yellow, #ffd21f);
    text-decoration-thickness: 3px;
    text-underline-offset: 4px;
}

.feature-icon svg {
    width: 24px;
    height: 24px;
}

.feature-icon--blue {
    background: var(--nb-soft-blue, #dce9ff);
}

.feature-icon--yellow {
    background: var(--nb-soft-yellow, #ffe97a);
}

.feature-icon--pink {
    background: var(--nb-soft-pink, #ffe3ee);
}

.feature-icon--mint {
    background: var(--nb-soft-mint, #d9f7ec);
}

.feature-title {
    font-weight: 900;
    font-size: 17px;
}

.feature-desc {
    margin: 0;
    font-weight: 600;
    line-height: 1.65;
}

.faq-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.faq-card {
    background: var(--nb-surface, #ffffff);
    border: 3px solid var(--nb-line, #111111);
    border-radius: 12px;
    box-shadow: var(--nb-shadow-sm, 4px 4px 0 #111111);
    overflow: hidden;
}

.faq-head {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    background: transparent;
    border: 0;
    padding: 14px 18px;
    font: inherit;
    font-weight: 800;
    font-size: 16px;
    text-align: left;
    cursor: pointer;
    color: #111111;
}

.faq-card.open .faq-head {
    background: #dce9ff;
}

.faq-plus {
    font-size: 22px;
    font-weight: 900;
    line-height: 1;
}

.faq-head:focus-visible {
    outline: 3px solid #2457d6;
    outline-offset: 2px;
    border-radius: 8px;
}

.faq-card.open .faq-plus {
    transform: rotate(45deg);
}

.faq-body { display: grid; grid-template-rows: 0fr; }
.faq-body > div { overflow: hidden; min-height: 0; }
.faq-card.open .faq-body { grid-template-rows: 1fr; }
@media (prefers-reduced-motion: no-preference) {
    .faq-body { transition: grid-template-rows .22s ease-out; }
    .faq-plus { transition: transform .2s ease; }
    .chip-enter-active { transition: opacity .2s, transform .24s var(--nb-spring); }
    .chip-enter-from { opacity: 0; transform: translateY(5px); }
}

.faq-answer {
    border-top: 2px dashed var(--nb-line);
    padding: 14px 18px;
    margin: 0;
    font-weight: 600;
    line-height: 1.7;
}

@media (min-width: 1024px) {
    .feature-card:has(.domain-toggle) { grid-template-columns: 46px minmax(0, 1fr) auto; }
    .feature-card > .domain-toggle { grid-column: 3; grid-row: 1 / 3; }
    .feature-card > .domain-list { grid-column: 2 / -1; }
}

@media (min-width: 768px) and (max-width: 1023px) {
    .step-card { flex-direction: column; }
}

@media (max-width: 767px) {
    .step-card { padding: 16px; }
    .feature-card { align-items: center; gap: 10px; padding: 14px; }
    .feature-card > .feature-icon { grid-row: 1; }
    .feature-card > :is(.feature-desc, .feature-link, .domain-list, .domain-toggle) { grid-column: 1 / -1; }

    .steps-grid,
    .features-grid {
        grid-template-columns: 1fr;
    }

    .section-bar {
        font-size: 16px;
    }
}
</style>
