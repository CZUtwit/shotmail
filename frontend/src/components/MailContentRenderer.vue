<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { useThemeVars, useMessage } from 'naive-ui';
import useClipboard from 'vue-clipboard3';
import { useScopedI18n } from '@/i18n/app'
import { CloudDownloadRound, ReplyFilled, ForwardFilled, FullscreenRound, ImageRound, AttachFileRound,
  MarkEmailReadRound, MarkEmailUnreadRound, MoreHorizRound, DeleteOutlineRound, TextSnippetRound, InfoOutlined,
  ArrowBackIosNewFilled, ArrowForwardIosFilled, ContentCopyOutlined } from '@vicons/material'
import ShadowHtmlComponent from "./ShadowHtmlComponent.vue";
import AiExtractInfo from "./AiExtractInfo.vue";
import { getDownloadEmlUrl } from '../utils/email-parser';
import { blockRemoteContent } from '../utils/remote-content-policy';
import { utcToLocalDate } from '../utils';
import { useGlobalState } from '../store';

const { preferShowTextMail, useIframeShowMail, useUTCDate, isDark, autoLoadRemoteImages } = useGlobalState();

const { t } = useScopedI18n('components.MailContentRenderer')
const themeVars = useThemeVars();
const message = useMessage();
const { toClipboard } = useClipboard();

const props = defineProps({
  mail: {
    type: Object,
    required: true
  },
  showEMailTo: {
    type: Boolean,
    default: true
  },
  enableUserDeleteEmail: {
    type: Boolean,
    default: false
  },
  showReply: {
    type: Boolean,
    default: false
  },
  showSaveS3: {
    type: Boolean,
    default: false
  },
  enableMailReadStatus: {
    type: Boolean,
    default: false
  },
  // 回调函数 props
  onDelete: {
    type: Function,
    default: () => { }
  },
  onReply: {
    type: Function,
    default: () => { }
  },
  onForward: {
    type: Function,
    default: () => { }
  },
  onSaveToS3: {
    type: Function,
    default: () => { }
  },
  onUpdateMailReadStatus: {
    type: Function,
    default: () => { }
  },
  showSubject: {
    type: Boolean,
    default: true
  },
  canPrev: {
    type: Boolean,
    default: false
  },
  canNext: {
    type: Boolean,
    default: false
  },
  onPrev: {
    type: Function,
    default: null
  },
  onNext: {
    type: Function,
    default: null
  },
  onBack: {
    type: Function,
    default: null
  }
});

const authCode = computed(() => {
  try {
    const data = typeof props.mail.metadata === 'string'
      ? JSON.parse(props.mail.metadata)
      : props.mail.metadata;
    return data?.ai_extract?.type === 'auth_code' ? (data.ai_extract.result || data.ai_extract.code || '') : '';
  } catch {
    return '';
  }
});

const copyCode = async () => {
  try {
    await toClipboard(authCode.value);
    message.success(t('copySuccess'));
  } catch {
    message.error(t('copyFailed'));
  }
};

const showTextMail = ref(preferShowTextMail.value);
const showAttachments = ref(false);
const curAttachments = ref([]);
const attachmentLoding = ref(false);
const readStatusUpdating = ref(false);
const showFullscreen = ref(false);
const showMoreActions = ref(false);
const showMailDetails = ref(false);
const moreActionsButton = ref(null);
const downloadMailButton = ref(null);

watch(showMoreActions, async (show) => {
  if (!show) return;
  await nextTick();
  if (showMoreActions.value) downloadMailButton.value?.$el.focus();
});

// Per-mail consent, deliberately independent of the global setting: it only
// ever turns true when the user clicks "load images" for this specific mail,
// and resets when a different mail is shown.
const showRemoteImages = ref(false);
watch(() => props.mail.id, () => {
  showRemoteImages.value = false;
  showMoreActions.value = false;
  showMailDetails.value = false;
});

const allowRemoteImages = computed(() => autoLoadRemoteImages.value || showRemoteImages.value);

const processedMail = computed(() => {
  if (allowRemoteImages.value) {
    return { message: props.mail.message, blocked: 0 };
  }
  const { html, blocked } = blockRemoteContent(props.mail.message);
  return { message: html, blocked };
});

const shadowMailHtml = computed(() => allowRemoteImages.value
  ? blockRemoteContent(processedMail.value.message, { allowRemoteImages: true }).html
  : processedMail.value.message);

const handleLoadRemoteImages = () => {
  showRemoteImages.value = true;
};

const handleDelete = () => {
  props.onDelete();
};

const handleViewAttachments = () => {
  curAttachments.value = props.mail.attachments;
  showAttachments.value = true;
};

const handleReply = () => {
  props.onReply();
};

const handleForward = () => {
  props.onForward();
};

const closeMoreActions = () => {
  showMoreActions.value = false;
  moreActionsButton.value?.$el.focus();
};

const toggleTextMail = () => {
  showTextMail.value = !showTextMail.value;
  closeMoreActions();
};

const openFullscreen = () => {
  showFullscreen.value = true;
  closeMoreActions();
};

const openMailDetails = () => {
  showMailDetails.value = true;
  closeMoreActions();
};

const handleUpdateMailReadStatus = async () => {
  readStatusUpdating.value = true;
  closeMoreActions();
  try {
    await props.onUpdateMailReadStatus();
  } finally {
    readStatusUpdating.value = false;
  }
};


const handleSaveToS3 = async (filename, blob) => {
  attachmentLoding.value = true;
  try {
    await props.onSaveToS3(filename, blob);
  } finally {
    attachmentLoding.value = false;
  }
};

</script>

<template>
  <div class="mail-content-renderer">
    <div class="mail-head-row">
      <h3 v-if="showSubject" class="mail-subject">{{ mail.subject }}</h3>
      <div class="mail-head-actions">
        <n-button v-if="onBack" tertiary @click="onBack">
          <template #icon><n-icon :component="ArrowBackIosNewFilled" /></template>
          {{ t('backToList') }}
        </n-button>
        <n-button v-if="onPrev" tertiary :disabled="!canPrev" @click="onPrev">
          <template #icon><n-icon :component="ArrowBackIosNewFilled" /></template>
          {{ t('prevMail') }}
        </n-button>
        <n-button v-if="onNext" tertiary :disabled="!canNext" icon-placement="right" @click="onNext">
          <template #icon><n-icon :component="ArrowForwardIosFilled" /></template>
          {{ t('nextMail') }}
        </n-button>
        <n-popover v-model:show="showMoreActions" trigger="click" placement="bottom-end"
          class="mail-action-menu" :show-arrow="false" :animated="false">
          <template #trigger>
            <n-button ref="moreActionsButton" tertiary :title="t('moreActions')" :aria-label="t('moreActions')"
              :aria-expanded="showMoreActions" @keydown.esc.stop.prevent="closeMoreActions">
              <template #icon><n-icon :component="MoreHorizRound" /></template>
              {{ t('more') }}
            </n-button>
          </template>
          <div class="mail-more-actions" @keydown.esc.stop.prevent="closeMoreActions">
            <n-button ref="downloadMailButton" tag="a" target="_blank" block quaternary size="small" :download="mail.id + '.eml'"
              :href="getDownloadEmlUrl(mail.raw)" @click="closeMoreActions">
              <template #icon><n-icon :component="CloudDownloadRound" /></template>
              {{ t('downloadMail') }}
            </n-button>
            <n-button v-if="enableMailReadStatus" block quaternary size="small" :loading="readStatusUpdating"
              @click="handleUpdateMailReadStatus">
              <template #icon>
                <n-icon :component="mail.is_unread === 1 ? MarkEmailReadRound : MarkEmailUnreadRound" />
              </template>
              {{ mail.is_unread === 1 ? t('markAsRead') : t('markAsUnread') }}
            </n-button>
            <n-button block quaternary size="small" @click="toggleTextMail">
              <template #icon><n-icon :component="TextSnippetRound" /></template>
              {{ showTextMail ? t('showHtmlMail') : t('showTextMail') }}
            </n-button>
            <n-button block quaternary size="small" @click="openFullscreen">
              <template #icon><n-icon :component="FullscreenRound" /></template>
              {{ t('fullscreen') }}
            </n-button>
            <n-button block quaternary size="small" @click="openMailDetails">
              <template #icon><n-icon :component="InfoOutlined" /></template>
              {{ t('mailDetails') }}
            </n-button>
          </div>
        </n-popover>
      </div>
    </div>

    <div class="mail-details">
      <div class="mail-address">
        <n-text depth="3" class="mail-address-label">{{ t('from') }}</n-text>
        <n-text depth="2">{{ mail.source }}</n-text>
      </div>
      <div v-if="showEMailTo" class="mail-address">
        <n-text depth="3" class="mail-address-label">{{ t('to') }}</n-text>
        <n-text depth="2">{{ mail.address }}</n-text>
      </div>
      <div class="mail-details-footer">
        <n-text depth="3">{{ utcToLocalDate(mail.created_at, useUTCDate) }}</n-text>
      </div>
    </div>
    <div v-if="mail.attachments?.length" class="mail-attachments">
      <n-button :aria-label="t('attachments')" @click="handleViewAttachments">
        <template #icon><n-icon :component="AttachFileRound" /></template>
        {{ t('attachments') }}
        <n-badge :value="mail.attachments.length" color="var(--nb-yellow)" />
      </n-button>
    </div>
    <!-- 外部资源阻断提示 -->
    <n-alert v-if="processedMail.blocked" type="warning" :show-icon="false" :bordered="false"
      class="remote-images-banner">
      <n-space align="center" justify="space-between">
        <span>{{ t('remoteImagesBlocked', { count: processedMail.blocked }) }}</span>
        <n-button size="tiny" tertiary type="warning" @click="handleLoadRemoteImages">
          <template #icon>
            <n-icon :component="ImageRound" />
          </template>
          {{ t('loadRemoteImages') }}
        </n-button>
      </n-space>
    </n-alert>

    <!-- AI 提取信息 -->
    <AiExtractInfo :metadata="mail.metadata" />

    <!-- 邮件内容 -->
    <div class="mail-content" :class="{ 'dark-mode': isDark }">
      <pre v-if="showTextMail" class="mail-text">{{ mail.text }}</pre>
      <iframe v-else-if="useIframeShowMail" :srcdoc="processedMail.message" class="mail-iframe" sandbox="allow-same-origin allow-popups">
      </iframe>
      <ShadowHtmlComponent v-else :key="mail.id" :htmlContent="shadowMailHtml" :isDark="isDark" class="mail-html" />
    </div>

    <div v-if="authCode || showReply || enableUserDeleteEmail" class="mail-actions-bottom">
      <n-button v-if="authCode" type="primary" @click="copyCode">
        <template #icon><n-icon :component="ContentCopyOutlined" /></template>
        {{ t('copyCode') }}
      </n-button>
      <n-button v-if="showReply" type="info" @click="handleReply">
        <template #icon><n-icon :component="ReplyFilled" /></template>
        {{ t('reply') }}
      </n-button>
      <n-button v-if="showReply" @click="handleForward">
        <template #icon><n-icon :component="ForwardFilled" /></template>
        {{ t('forward') }}
      </n-button>
      <n-popconfirm v-if="enableUserDeleteEmail" @positive-click="handleDelete">
        <template #trigger>
          <n-button class="mail-delete-btn" type="error">
            <template #icon><n-icon :component="DeleteOutlineRound" /></template>
            {{ t('delete') }}
          </n-button>
        </template>
        {{ t('deleteMailTip') }}
      </n-popconfirm>
    </div>
  </div>

  <n-modal v-model:show="showMailDetails" preset="card" title="Mail details" :bordered="false"
    class="mail-details-modal" style="width: min(480px, calc(100vw - 32px));">
    <n-descriptions :column="1" label-placement="left" :content-style="{ overflowWrap: 'anywhere' }">
      <n-descriptions-item v-if="mail.subject" label="Subject">{{ mail.subject }}</n-descriptions-item>
      <n-descriptions-item label="From">{{ mail.source }}</n-descriptions-item>
      <n-descriptions-item v-if="mail.originalSource && mail.originalSource !== mail.source"
        label="SMTP envelope sender">{{ mail.originalSource }}</n-descriptions-item>
      <n-descriptions-item v-if="showEMailTo" label="To">{{ mail.address }}</n-descriptions-item>
      <n-descriptions-item label="Received at">{{ utcToLocalDate(mail.created_at, useUTCDate) }}</n-descriptions-item>
      <n-descriptions-item v-if="enableMailReadStatus && (mail.is_unread === 0 || mail.is_unread === 1)"
        label="Status">{{ mail.is_unread === 1 ? 'Unread' : 'Read' }}</n-descriptions-item>
      <n-descriptions-item v-if="mail.attachments?.length" :label="`Attachments (${mail.attachments.length})`">
        <n-space vertical :size="4">
          <span v-for="attachment in mail.attachments" :key="attachment.id">
            {{ attachment.filename || '—' }} · {{ attachment.size }}
          </span>
        </n-space>
      </n-descriptions-item>
      <n-descriptions-item v-if="mail.message_id" label="Message-ID">{{ mail.message_id }}</n-descriptions-item>
      <n-descriptions-item label="ID">{{ mail.id }}</n-descriptions-item>
    </n-descriptions>
  </n-modal>

  <n-drawer v-model:show="showFullscreen" width="100%" placement="bottom" :trap-focus="false" :block-scroll="false"
    style="height: 100vh;">
    <n-drawer-content :title="mail.subject" closable>
      <div class="fullscreen-mail-content" :class="{ 'dark-mode': isDark }">
        <pre v-if="showTextMail" class="mail-text">{{ mail.text }}</pre>
        <iframe v-else-if="useIframeShowMail" :srcdoc="processedMail.message" class="mail-iframe" sandbox="allow-same-origin allow-popups">
        </iframe>
        <ShadowHtmlComponent v-else :key="mail.id" :htmlContent="shadowMailHtml" :isDark="isDark" class="mail-html" />
      </div>
    </n-drawer-content>
  </n-drawer>

  <!-- 附件模态框 -->
  <n-modal v-model:show="showAttachments" preset="dialog" style="max-width: calc(100vw - 24px);">
    <template #header>
      <div>{{ t('attachments') }}</div>
    </template>
    <n-spin v-model:show="attachmentLoding">
      <n-list hoverable clickable>
        <n-list-item v-for="row in curAttachments" v-bind:key="row.id">
          <n-thing class="center" :title="row.filename">
            <template #description>
              <n-space>
                <n-tag type="info">
                  Size: {{ row.size }}
                </n-tag>
                <n-button v-if="showSaveS3" @click="handleSaveToS3(row.filename, row.blob)" ghost type="info"
                  size="small">
                  {{ t('saveToS3') }}
                </n-button>
              </n-space>
            </template>
          </n-thing>
          <template #suffix>
            <n-button tag="a" target="_blank" tertiary type="info" size="small" :download="row.filename"
              :href="row.url" :aria-label="row.filename || t('downloadMail')">
              <n-icon :component="CloudDownloadRound" />
            </n-button>
          </template>
        </n-list-item>
      </n-list>
    </n-spin>
  </n-modal>
</template>

<style scoped>
.mail-content-renderer {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.mail-head-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.mail-subject {
  margin: 0;
  font-size: 19px;
  line-height: 1.45;
  flex: 1 1 220px;
  font-weight: 900;
  overflow-wrap: anywhere;
  min-width: 0;
}

.mail-head-actions {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 8px;
  max-width: 100%;
}
.mail-head-actions .n-button, .mail-actions-bottom .n-button {
  min-width: 0;
  padding: 0 10px;
}
.mail-head-actions :deep(.n-button__content),
.mail-actions-bottom :deep(.n-button__content) {
  white-space: normal;
  line-height: 1.2;
  overflow-wrap: anywhere;
}
.mail-actions-bottom {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--nb-divider);
}
.mail-actions-bottom .n-button { width: 116px; }
.mail-delete-btn { margin-left: auto; }

.mail-details {
  font-size: 14px;
  line-height: 22px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--n-border-color);
}

.mail-address {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 8px;
  overflow-wrap: anywhere;
}

.mail-address-label {
  font-weight: 700;
  font-size: 13px;
}

.mail-details-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin-top: 8px;
  font-size: 12px;
}

.mail-attachments :deep(.n-badge) {
  margin-left: 8px;
}

.mail-attachments :deep(.n-badge-sup) {
  color: v-bind('themeVars.textColor2');
  font-weight: 800;
}

.mail-more-actions {
  display: grid;
  gap: 4px;
  width: min(216px, calc(100vw - 56px));
}
.mail-more-actions :deep(.n-button:hover) {
  box-shadow: none !important;
  background: var(--nb-soft-cream) !important;
}
.mail-more-actions :deep(.n-button) {
  justify-content: flex-start;
  padding: 6px 10px;
  border: none !important;
  height: auto;
  min-height: 44px;
}
@media (max-width: 767px) {
  .mail-head-actions { width: 100%; }
  .mail-actions-bottom .n-button { flex: 1 1 110px; }
}
@media (max-width: 420px) {
  .mail-head-actions :deep(.n-button__icon),
  .mail-actions-bottom :deep(.n-button__icon) { display: none; }
}

.mail-more-actions :deep(.n-button__content) {
  white-space: normal;
  text-align: left;
}

/* Let the banner's inner space fill the alert so the button sits on the right. */
.remote-images-banner :deep(.n-space) {
  width: 100%;
}

.mail-content {
  margin-top: 4px;
  flex: 0 1 auto;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: auto;
}

.mail-text {
  white-space: pre-wrap;
  word-wrap: break-word;
  margin: 0;
  padding: 0;
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
}

.dark-mode .mail-text {
  color: #e0e0e0;
}

.mail-iframe {
  width: 100%;
  height: 100%;
  border: none;
  min-height: 400px;
}

.dark-mode .mail-iframe {
  background-color: #fff;
}

.mail-html {
  width: 100%;
  height: 100%;
}

.center {
  text-align: center;
}

.fullscreen-mail-content {
  height: calc(100vh - 120px);
  overflow: auto;
}

.fullscreen-mail-content .mail-iframe {
  min-height: calc(100vh - 120px);
}
</style>
