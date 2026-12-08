<script setup>
import { computed, onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import { User, ExchangeAlt } from '@vicons/fa'

import { useGlobalState } from '../../store'
import { api } from '../../api'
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
                            <n-button class="address-manage" size="small" tertiary type="primary"
                                @click="showAddressManage = true">
                                <n-icon :component="ExchangeAlt" />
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
        <div v-else-if="showUserMailboxes" class="center">
            <n-card :bordered="false" embedded style="width: 100%;">
                <AddressManagement />
            </n-card>
        </div>
        <div v-else class="center">
            <n-card :bordered="false" embedded style="max-width: 600px;">
                <n-alert v-if="jwt" type="warning" :show-icon="false" :bordered="false" closable>
                    <span>{{ t('fetchAddressError') }}</span>
                </n-alert>
                <Login />
                <n-divider v-if="showUserSystem" />
                <n-button v-if="showUserSystem" @click="onUserLogin" type="primary" block secondary strong>
                    <template #icon>
                        <n-icon :component="User" />
                    </template>
                    {{ t('userCenter') }}
                </n-button>
            </n-card>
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

.center {
    display: flex;
    text-align: left;
    place-items: center;
    justify-content: center;
    /* Vertical spacing only: the card must share the header/footers exact
       horizontal edges (same centered container), so no side margin here. */
    margin: 20px 0;
}

.address-manage {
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
    margin: 20px 0 10px;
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

@media (max-width: 767px) {
    .address-card {
        flex-direction: column;
        align-items: stretch;
        padding: 14px 16px;
    }

    .address-side {
        flex: none;
        flex-direction: row;
        align-items: center;
        padding-right: 0;
        padding-bottom: 12px;
    }

    .address-main {
        border-left: none;
        border-top: 3px dashed var(--nb-line, #111111);
        padding-left: 0;
        padding-top: 12px;
    }

    .address-main :deep(.address-row .n-button) {
        flex: 1 1 auto;
    }
}

</style>
