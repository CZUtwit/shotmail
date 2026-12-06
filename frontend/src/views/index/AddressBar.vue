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
            <n-alert type="info" :show-icon="false" :bordered="false">
                <div class="address-bar-row">
                    <div class="address-bar-label">
                        <span class="address-bar-label-text">{{ t('addressLabel') }}</span>
                        <n-tag v-if="currentDomain" type="success" size="small">@{{ currentDomain }}</n-tag>
                    </div>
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
            </n-alert>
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

/* label + domain chip fill the bar's previously empty left side */
.address-bar-row {
    display: flex;
    align-items: center;
    gap: 14px;
}

.address-bar-label {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 8px;
}

.address-bar-label-text {
    font-weight: 900;
    font-size: 15px;
    white-space: nowrap;
}

.address-bar-select {
    flex: 1 1 auto;
    min-width: 0;
}

@media (max-width: 767px) {
    .address-bar-label {
        display: none;
    }
}

</style>
