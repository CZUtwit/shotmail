<script setup>
import { ref } from 'vue'
import { SearchRound } from '@vicons/material'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import SendBox from '../../components/SendBox.vue';

const { adminSendBoxTabAddress } = useGlobalState()

const { t } = useScopedI18n('views.admin.SendBox')

const sendBoxKey = ref(0)
const queryMail = () => {
    adminSendBoxTabAddress.value = adminSendBoxTabAddress.value.trim()
    sendBoxKey.value++
}

const fetchData = async (limit, offset) => {
    return await api.fetch(
        `/admin/sendbox?limit=${limit}&offset=${offset}`
        + (adminSendBoxTabAddress.value ? `&address=${encodeURIComponent(adminSendBoxTabAddress.value)}` : '')
    );
}

const deleteSenboxMail = async (curMailId) => {
    await api.fetch(`/admin/sendbox/${curMailId}`, { method: 'DELETE' });
};
</script>

<template>
    <div>
        <n-input-group class="query-bar mail-query">
            <n-input v-model:value="adminSendBoxTabAddress" :placeholder="t('queryTip')" clearable
                @keydown.enter="queryMail" :input-props="{ 'aria-label': t('queryTip') }">
                <template #prefix><n-icon :component="SearchRound" /></template>
            </n-input>
            <n-button @click="queryMail" type="primary" tertiary>
                {{ t('query') }}
            </n-button>
        </n-input-group>
        <SendBox :key="sendBoxKey" :enableUserDeleteEmail="true" :deleteMail="deleteSenboxMail"
            :fetchMailData="fetchData" :showEMailFrom="true" />
    </div>
</template>
