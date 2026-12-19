<script setup>
import { computed, onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import { User, ExchangeAlt } from '@vicons/fa'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import MailIllustration from './MailIllustration.vue'
import Login from '../common/Login.vue'
import TelegramAddress from './TelegramAddress.vue'
import LocalAddress from './LocalAddress.vue'
import AddressManagement from '../user/AddressManagement.vue'
import { getRouterPathWithLang } from '../../utils'
import AddressSelect from '../../components/AddressSelect.vue'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'

const router = useRouter()

const {
    jwt, settings, showAddressCredential,
    isTelegram, addressPassword, showUserSystem, showUserMailboxes
} = useGlobalState()

const { locale, t } = useScopedI18n('views.index.AddressBar')

const showAddressManage = ref(false)

const currentDomain = computed(() => settings.value.address?.split('@')[1] || '')

// Per-character headline reveal (motion layer); the full text stays on
// the h1 aria-label so screen readers read it as one sentence.
const headlineChars = computed(() => [...t('headline')])
const highlightChars = computed(() => [...t('highlight')])

const onUserLogin = async () => {
    await router.push(getRouterPathWithLang("/user", locale.value))
}

onMounted(async () => {
    await api.getSettings();
});
</script>

<template>
    <div>
        <n-card :bordered="false" embedded v-if="!settings.fetched">
            <n-skeleton style="height: 50vh" />
        </n-card>
        <div v-else-if="settings.address">
            <div class="address-card">
                <div class="address-side">
                    <span class="address-bar-label-text">{{ t('addressLabel') }}</span>
                    <span v-if="currentDomain" class="address-domain-capsule">{{ t('currentDomain') }} · @{{ currentDomain }}</span>
                </div>
                <div class="address-main">
                    <AddressSelect class="address-bar-select">
                        <template #actions>
                            <n-button class="address-manage" size="medium"
                                @click="showAddressManage = true">
                                <template #icon><n-icon :component="ExchangeAlt" /></template>
                                {{ t('addressManage') }}
                            </n-button>
                        </template>
                    </AddressSelect>
                </div>
            </div>
            <p class="address-note">{{ t('addressNote') }}</p>
        </div>
        <div v-else-if="isTelegram">
            <TelegramAddress />
        </div>
        <AddressManagement v-else-if="showUserMailboxes" />
        <div v-else class="mail-entry">
            <div class="entry-intro">
                <MailIllustration />
                <div class="entry-copy">
                    <h1 :aria-label="`${t('headline')} ${t('highlight')}`"><span aria-hidden="true"><span
                                v-for="(ch, i) in headlineChars" :key="`h${i}`" class="nb-char"
                                :style="{ '--i': i }">{{ ch }}</span> <span class="entry-highlight"><span
                                    v-for="(ch, i) in highlightChars" :key="`g${i}`" class="nb-char"
                                    :style="{ '--i': headlineChars.length + i }">{{ ch }}</span></span></span></h1>
                    <p>{{ t('intro') }}</p>
                </div>
            </div>
            <div class="entry-panel">
                <n-alert v-if="jwt" type="warning" :show-icon="false" :bordered="false" closable>
                    <span>{{ t('fetchAddressError') }}</span>
                </n-alert>
                <Login>
                    <template v-if="showUserSystem" #account>
                        <n-button text @click="onUserLogin">
                            <template #icon><n-icon :component="User" /></template>
                            {{ t('userCenter') }}
                        </n-button>
                    </template>
                </Login>
            </div>
        </div>
        <AddressCredentialModal v-model:show="showAddressCredential" :address="settings.address" :jwt="jwt"
            :address-password="addressPassword" />
        <n-modal v-model:show="showAddressManage" preset="card" :title="t('addressManage')"
            style="width: 720px;">
            <TelegramAddress v-if="isTelegram" />
            <AddressManagement v-else-if="showUserMailboxes" />
            <LocalAddress v-else />
        </n-modal>
    </div>
</template>

<style scoped>
.n-alert {
    margin-top: 12px;
    margin-bottom: 12px;
    text-align: center;
}

.n-card {
    margin-top: 12px;
}

.mail-entry {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: clamp(24px, 4vw, 60px);
    align-items: center;
    padding: 16px 0;
    color: var(--nb-line);
}

.entry-intro {
    text-align: center;
    min-width: 0;
}

.mail-art {
    width: min(92%, 440px);
    display: block;
    margin: 0 auto 20px;
}

.entry-copy h1 {
    margin: 0;
    font-size: clamp(32px, 3.4vw, 52px);
    line-height: 1.27;
    font-weight: 900;
    letter-spacing: -.045em;
    text-wrap: balance;
}

.entry-copy h1 .entry-highlight {
    display: inline-block;
    background: linear-gradient(transparent 62%, var(--nb-yellow) 62% 94%, transparent 94%);
}

@media (prefers-reduced-motion: no-preference) {
    .entry-copy h1 .entry-highlight {
        background-repeat: no-repeat;
        animation: highlight .42s .2s ease-out backwards;
    }
    .entry-copy p { animation: title-in .36s .13s ease-out backwards; }
    @keyframes title-in {
        from { opacity: 0; transform: translateY(9px); filter: blur(3px); }
    }
    @keyframes highlight { from { background-size: 0 100%; } to { background-size: 100% 100%; } }
}

.entry-copy p {
    margin: 14px auto 0;
    max-width: 48ch;
    font-size: clamp(16px, 1.22vw, 19px);
    font-weight: 550;
    line-height: 1.65;
    text-wrap: balance;
}

.entry-panel {
    min-width: 0;
    background: var(--nb-surface);
    border: 3px solid var(--nb-line);
    border-radius: 20px;
    box-shadow: var(--nb-shadow-lg);
    padding: 22px clamp(20px, 2.2vw, 36px) 16px;
}

@media (max-width: 1000px) {
    .mail-entry {
        grid-template-columns: minmax(0, 1fr);
        max-width: 650px;
        margin: auto;
        padding: 12px 0;
        gap: 20px;
    }

    .entry-intro {
        display: flex;
        flex-direction: row-reverse;
        align-items: center;
        justify-content: space-between;
        text-align: left;
        gap: 8px;
    }

    .mail-art {
        flex: 0 0 30%;
        width: 30%;
        margin: 0;
    }

    .entry-copy h1 { font-size: clamp(23px, 5.9vw, 36px); }
    .entry-copy p { margin: 6px 0 0; font-size: 15px; }
}

@media (max-width: 540px) {
    .mail-entry { padding: 10px 0 0; gap: 16px; }
    .entry-panel { padding: 14px 16px 8px; border-radius: 16px; }
    .entry-copy p { font-size: 14px; line-height: 1.5; text-wrap: pretty; }
    .mail-art { flex-basis: 31%; width: 31%; }
}

.address-manage {
    min-height: 44px;
    flex: 0 0 auto;
    white-space: nowrap;
}

/* Preview frame: white card, left rail with label + domain capsule,
   dashed divider, full-width address capsule on the right. */
.address-card {
    display: flex;
    align-items: center;
    background: var(--nb-surface, #ffffff);
    border: 3px solid var(--nb-line, #111111);
    border-radius: 16px;
    box-shadow: var(--nb-shadow, 5px 5px 0 #111111);
    padding: 16px 18px;
    margin: 0 0 10px;
}

.address-side {
    flex: 0 0 24%;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-right: 16px;
    min-width: 0;
}

.address-bar-label-text {
    font-weight: 900;
    font-size: 15px;
    white-space: nowrap;
}

.address-domain-capsule {
    align-self: flex-start;
    background: var(--nb-mint, #7fe7d2);
    border: 2.5px solid var(--nb-line, #111111);
    border-radius: 999px;
    padding: 3px 10px;
    font-weight: 800;
    font-size: 13px;
    white-space: nowrap;
    max-width: 100%;
    box-sizing: border-box;
    overflow: hidden;
    text-overflow: ellipsis;
}

.address-main {
    flex: 1 1 auto;
    min-width: 0;
    border-left: 3px dashed var(--nb-line, #111111);
    padding-left: 16px;
}

.address-bar-select {
    flex: 1 1 auto;
    min-width: 0;
}

.address-note {
    margin: 0 2px 6px;
    font-weight: 600;
    font-size: 14px;
    color: #333333;
}

@media (min-width: 768px) and (max-width: 1100px) {
    .address-card {
        flex-direction: column;
        align-items: stretch;
        gap: 14px;
    }
    .address-side { flex: none; flex-direction: row; align-items: center; }
    .address-main { border: none; padding-left: 0; }
}

@media (max-width: 767px) {
    .address-note { display: none; }

    .address-card {
        margin: 0 0 14px;
        flex-direction: column;
        align-items: stretch;
        padding: 12px;
    }

    .address-side {
        flex: none;
        flex-direction: row;
        align-items: center;
        padding-right: 0;
        padding-bottom: 0;
    }

    .address-domain-capsule { min-width: 0; }
    .address-main {
        border-left: none;
        padding-left: 0;
        padding-top: 10px;
    }

    .address-main :deep(.address-select) { flex: 0 0 100%; }

    .address-main :deep(.address-row .n-button) {
        flex: 1 1 auto;
    }
}

</style>
