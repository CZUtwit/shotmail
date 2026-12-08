<script setup>
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRoute } from 'vue-router'

import { useGlobalState } from '../store'
import { api } from '../api'
import { useIsMobile } from '../utils/composables'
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
const isMobile = useIsMobile()

const SendMail = defineAsyncComponent(() => {
  loading.value = true;
  return import('./index/SendMail.vue')
    .finally(() => loading.value = false);
});

const { t } = useScopedI18n('views.Index')

const fetchMailData = async (limit, offset) => {
  if (mailIdQuery.value > 0) {
    const singleMail = await api.fetch(`/api/mail/${mailIdQuery.value}`);
    if (singleMail) return { results: [singleMail], count: 1 };
    return { results: [], count: 0 };
  }
  return await api.fetch(`/api/mails?limit=${limit}&offset=${offset}`);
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


const copyAddress = async () => {
  if (!settings.value.address) return;
  try {
    await navigator.clipboard.writeText(settings.value.address);
    message.success(t('copySuccess'));
  } catch (error) {
    message.error(t('copyFailed'));
  }
}

// The mobile action bar is fixed (sticky cannot stick to the viewport
// through Naive's overflow:auto layout container); flag the body so
// the footer keeps clear of it at the page bottom.
watchEffect(() => {
  document.body.classList.toggle('has-mobile-action-bar', isMobile.value && !!settings.value.address)
})
onBeforeUnmount(() => document.body.classList.remove('has-mobile-action-bar'))

// iOS Safari moves fixed elements when its bottom toolbar collapses or
// expands during scroll (the visual viewport shrinks/grows while the
// layout viewport stays). Track the visual viewport and shift the bar
// by the difference so it stays glued to the visible bottom edge.
const mobileBarRef = ref(null)
const syncMobileBar = () => {
  const bar = mobileBarRef.value
  const vv = window.visualViewport
  if (!bar || !vv) return
  const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
  bar.style.transform = offset > 0 ? `translateY(${-offset}px)` : ''
}
onMounted(() => {
  if (!window.visualViewport) return
  window.visualViewport.addEventListener('resize', syncMobileBar)
  window.visualViewport.addEventListener('scroll', syncMobileBar)
  syncMobileBar()
})
onBeforeUnmount(() => {
  if (!window.visualViewport) return
  window.visualViewport.removeEventListener('resize', syncMobileBar)
  window.visualViewport.removeEventListener('scroll', syncMobileBar)
})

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
              <n-switch v-model:value="autoRefresh" size="small" />
              <span>{{ autoRefresh ? t('refreshAfter', { msg: autoRefreshCountdown }) : t('autoRefresh') }}</span>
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
            :fetchMailData="fetchMailData" :deleteMail="deleteMail" :showFilterInput="true"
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
      <HomeSections />
      <!-- Teleported to body so the fixed bar is anchored to the visual
           viewport, not to Naive's scrolling layout container. -->
      <Teleport to="body">
        <div v-if="isMobile && settings.address" ref="mobileBarRef" class="mobile-action-bar">
          <n-button type="primary" @click="copyAddress">{{ t('copyAddress') }}</n-button>
          <n-button type="success" @click="queryMail">{{ t('refreshInbox') }}</n-button>
        </div>
      </Teleport>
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
  border: 2.5px solid var(--nb-line, #111111);
  border-radius: 999px;
  box-shadow: 3px 3px 0 var(--nb-line, #111111);
  padding: 4px 12px;
  min-height: 40px;
  box-sizing: border-box;
  font-weight: 800;
  font-size: 13px;
  white-space: nowrap;
}

/* mobile: copy/refresh stay reachable at the bottom while scrolling */
.mobile-action-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 50;
  display: flex;
  gap: 10px;
  padding: 12px 12px calc(12px + env(safe-area-inset-bottom));
  background: var(--nb-surface, #ffffff);
  border-top: 3px solid var(--nb-line, #111111);
  will-change: transform;
}

.mobile-action-bar .n-button {
  flex: 1;
  min-height: 44px;
}
</style>
