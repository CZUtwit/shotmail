<script setup>
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRoute } from 'vue-router'

import { useGlobalState } from '../store'
import { api } from '../api'
import { createInbox } from '../api/inbox'
import { FullscreenExitOutlined } from '@vicons/material'

import AddressBar from './index/AddressBar.vue';
import MailBox from '../components/MailBox.vue';
import SendBox from '../components/SendBox.vue';
import AutoReply from './index/AutoReply.vue';
import AccountSettings from './index/AccountSettings.vue';
import Appearance from './common/Appearance.vue';
import Webhook from './index/Webhook.vue';
import Attachment from './index/Attachment.vue';
import About from './common/About.vue';
import SimpleIndex from './index/SimpleIndex.vue';
import HomeSections from './index/HomeSections.vue';

const { loading, settings, openSettings, indexTab, globalTabplacement, useSimpleIndex, autoRefresh, autoRefreshCountdown } = useGlobalState()
const message = useMessage()
const route = useRoute()

const SendMail = defineAsyncComponent(() => {
  loading.value = true;
  return import('./index/SendMail.vue')
    .finally(() => loading.value = false);
});

const { t } = useScopedI18n('views.Index')

const inbox = createInbox('/api/mails')
const fetchMailData = async (limit, offset, filters) => {
  if (mailIdQuery.value > 0) {
    const singleMail = await api.fetch(`/api/mail/${mailIdQuery.value}`);
    if (singleMail) return { results: [singleMail], count: 1 };
    return { results: [], count: 0 };
  }
  return inbox.list(limit, offset, filters);
};

const deleteMail = async (curMailId) => {
  await api.fetch(`/api/mails/${curMailId}`, { method: 'DELETE' });
};

const updateMailReadStatus = async (id, isUnread) => {
  await api.fetch(`/api/mails/${id}/read`, {
    method: 'PATCH',
    body: JSON.stringify({ isUnread }),
    showLoading: false
  })
}

const deleteSenboxMail = async (curMailId) => {
  await api.fetch(`/api/sendbox/${curMailId}`, { method: 'DELETE' });
};

const fetchSenboxData = async (limit, offset) => {
  return await api.fetch(`/api/sendbox?limit=${limit}&offset=${offset}`);
};

const saveToS3 = async (mail_id, filename, blob) => {
  try {
    const { url } = await api.fetch(`/api/attachment/put_url`, {
      method: 'POST',
      body: JSON.stringify({ key: `${mail_id}/${filename}` })
    });
    // upload to s3 by formdata
    const formData = new FormData();
    formData.append(filename, blob);
    await fetch(url, {
      method: 'PUT',
      body: formData
    });
    message.success(t('saveToS3Success'));
  } catch (error) {
    console.error(error);
    message.error(error.message || "save to s3 error");
  }
}

const mailBoxKey = ref("")
const mailIdQuery = ref("")
const showMailIdQuery = ref(false)

const queryMail = () => {
  mailBoxKey.value = Date.now();
}




watch(route, () => {
  if (!route.query.mail_id) {
    showMailIdQuery.value = false;
    mailIdQuery.value = "";
    queryMail();
  }
})

onMounted(() => {
  if (route.query.mail_id) {
    showMailIdQuery.value = true;
    mailIdQuery.value = route.query.mail_id;
    queryMail();
  }
})
</script>

<template>
  <div>
    <div v-if="useSimpleIndex">
      <SimpleIndex />
    </div>
    <div v-else>
      <AddressBar />
      <div v-if="settings.address" class="mail-card">
      <n-tabs type="card" v-model:value="indexTab" :placement="globalTabplacement">
        <template #suffix>
          <div class="tab-suffix">
            <div class="refresh-capsule">
              <n-switch v-model:value="autoRefresh" :aria-label="t('autoRefresh')" size="small" />
              <span v-if="!autoRefresh">{{ t('autoRefresh') }}</span>
              <span v-else-if="autoRefreshCountdown === null">{{ t('refreshPaused') }}</span>
              <span v-else>{{ t('refreshAfter', { msg: autoRefreshCountdown }) }}</span>
            </div>
            <n-button @click="useSimpleIndex = true" tertiary size="small">
              <template #icon>
                <n-icon>
                  <FullscreenExitOutlined />
                </n-icon>
              </template>
              {{ t('enterSimpleMode') }}
            </n-button>
          </div>
        </template>
        <n-tab-pane name="mailbox" :tab="t('inbox')">
          <div v-if="showMailIdQuery" style="margin-bottom: 12px;">
            <n-input-group class="query-bar">
              <n-input v-model:value="mailIdQuery" />
              <n-button @click="queryMail" type="primary" tertiary>
                {{ t('query') }}
              </n-button>
            </n-input-group>
          </div>
          <MailBox :key="mailBoxKey" :showEMailTo="false" :showReply="openSettings.enableSendMail" :showSaveS3="openSettings.isS3Enabled"
            :saveToS3="saveToS3" :enableUserDeleteEmail="openSettings.enableUserDeleteEmail"
            :inbox="mailIdQuery > 0 ? null : inbox" :fetchMailData="fetchMailData" :deleteMail="deleteMail" :showFilterInput="true"
            :enableMailReadStatus="openSettings.enableMailReadStatus" :updateMailReadStatus="updateMailReadStatus" />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableSendMail" name="sendbox" :tab="t('sendbox')">
          <SendBox :fetchMailData="fetchSenboxData" :enableUserDeleteEmail="openSettings.enableUserDeleteEmail"
            :deleteMail="deleteSenboxMail" />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableSendMail" name="sendmail" :tab="t('sendmail')">
          <SendMail />
        </n-tab-pane>
        <n-tab-pane name="accountSettings" :tab="t('mailboxSettings')">
          <AccountSettings />
        </n-tab-pane>
        <n-tab-pane name="appearance" :tab="t('appearance')">
          <Appearance :showUseSimpleIndex="true" />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableAutoReply" name="auto_reply" :tab="t('auto_reply')">
          <AutoReply />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableWebhook" name="webhook" :tab="t('webhookSettings')">
          <Webhook />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.isS3Enabled" name="s3_attachment" :tab="t('s3Attachment')">
          <Attachment />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableIndexAbout" name="about" :tab="t('about')">
          <About />
        </n-tab-pane>
      </n-tabs>
      </div>
      <HomeSections v-if="settings.fetched && !settings.address" />

    </div>
  </div>
</template>

<style scoped>
/* Preview frame: tabs + mailbox live inside one white card. */
.mail-card {
  background: var(--nb-surface, #ffffff);
  border: 3px solid var(--nb-line, #111111);
  border-radius: 16px;
  box-shadow: var(--nb-shadow, 5px 5px 0 #111111);
  padding: 14px 16px 16px;
  margin-top: 20px;
}

.mail-card :deep(.n-tabs-nav) {
  flex-wrap: wrap;
  row-gap: 10px;
}

.tab-suffix {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.refresh-capsule {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--nb-mint, #7fe7d2);
  border: 2px solid var(--nb-line);
  border-radius: 999px;
  box-shadow: none;
  padding: 4px 12px;
  min-height: var(--nb-control-height);
  box-sizing: border-box;
  font-weight: 800;
  font-size: 13px;
  white-space: nowrap;
}

@media (max-width: 1023px) {
  .mail-card :deep(.n-tabs-nav--top > .n-tabs-nav-scroll-wrapper),
  .mail-card :deep(.n-tabs-nav--bottom > .n-tabs-nav-scroll-wrapper) {
    flex: 1 0 100%;
    max-width: 100%;
  }

  .mail-card :deep(.n-tabs-nav > .n-tabs-nav__suffix) {
    width: 100%;
    padding: 0 !important;
    box-sizing: border-box;
  }

  .tab-suffix {
    margin-right: 4px;
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 767px) {
  .mail-card { padding: 12px; margin-top: 14px; }
  .refresh-capsule { min-height: 44px; padding: 4px 9px; }
}

</style>
