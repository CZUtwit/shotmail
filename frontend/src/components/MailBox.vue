<script setup>
import { watch, onMounted, ref, onBeforeUnmount, computed } from "vue";
import { useMessage, useThemeVars } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import { CloudDownloadRound, ArrowBackIosNewFilled, ArrowForwardIosFilled } from '@vicons/material'
import { useIsMobile } from '../utils/composables'
import { processItem } from '../utils/email-parser'
import { buildReplyModel, buildForwardModel } from '../utils/mail-actions'
import MailContentRenderer from "./MailContentRenderer.vue";
import MailSummary from "./MailSummary.vue";

const message = useMessage()
const themeVars = useThemeVars()
const isMobile = useIsMobile()

const props = defineProps({
  enableUserDeleteEmail: {
    type: Boolean,
    default: false,
    required: false
  },
  showEMailTo: {
    type: Boolean,
    default: true,
    required: false
  },
  fetchMailData: {
    type: Function,
    default: () => { },
    required: true
  },
  deleteMail: {
    type: Function,
    default: () => { },
    required: false
  },
  showReply: {
    type: Boolean,
    default: false,
    required: false
  },
  showSaveS3: {
    type: Boolean,
    default: false,
    required: false
  },
  saveToS3: {
    type: Function,
    default: (mail_id, filename, blob) => { },
    required: false
  },
  showFilterInput: {
    type: Boolean,
    default: false,
    required: false
  },
  enableMailReadStatus: {
    type: Boolean,
    default: false
  },
  updateMailReadStatus: {
    type: Function,
    default: () => { }
  },
})

const localFilterKeyword = ref('')

const {
  isDark, mailboxSplitSize, mailListView, mailListPreviewLineClamp, indexTab, loading,
  autoRefresh, configAutoRefreshInterval, sendMailModel, settings, openSettings
} = useGlobalState()

const domains = computed(() => (openSettings.value.domains || []).map(
  (d) => (typeof d === 'string' ? d : (d.label || d.value))
).filter(Boolean))

const copyAddress = async () => {
  if (!settings.value.address) return;
  try {
    await navigator.clipboard.writeText(settings.value.address);
    message.success(t('copySuccess'));
  } catch (error) {
    message.error(t('copyFailed'));
  }
}
const autoRefreshInterval = ref(configAutoRefreshInterval.value)
const rawData = ref([])
const timer = ref(null)

const count = ref(0)
const page = ref(1)
const pageSize = ref(20)

const mailListPreviewLineClampValue = computed(() => {
  const value = Number(mailListPreviewLineClamp.value)
  if (!Number.isFinite(value)) return 0
  return Math.min(5, Math.max(0, Math.round(value)))
})

// Computed property for filtered data (only filter current page)
const data = computed(() => {
  if (!localFilterKeyword.value || localFilterKeyword.value.trim() === '') {
    return rawData.value;
  }
  const keyword = localFilterKeyword.value.toLowerCase();
  return rawData.value.filter(mail => {
    // Search in subject, text, message fields
    const searchFields = [
      mail.subject || '',
      mail.text || '',
      mail.message || ''
    ].map(field => field.toLowerCase());
    return searchFields.some(field => field.includes(keyword));
  });
})

const openMail = (mail) => {
  curMail.value = mail
  if (mail?.is_unread !== 1 || !props.enableMailReadStatus) return
  mail.is_unread = 0
  void props.updateMailReadStatus(mail.id, false).catch(() => {
    mail.is_unread = 1
  })
}

const toggleCurrentMailUnread = async () => {
  if (!curMail.value || !props.enableMailReadStatus) return
  const mail = curMail.value
  const previousValue = mail.is_unread
  const isUnread = previousValue !== 1
  mail.is_unread = isUnread ? 1 : 0
  try {
    await props.updateMailReadStatus(mail.id, isUnread)
    message.success(t("success"))
  } catch {
    mail.is_unread = previousValue
  }
}

const canGoPrevMail = computed(() => {
  if (!curMail.value) return false
  const currentIndex = data.value.findIndex(mail => mail.id === curMail.value.id)
  return currentIndex > 0 || page.value > 1
})

const canGoNextMail = computed(() => {
  if (!curMail.value) return false
  const currentIndex = data.value.findIndex(mail => mail.id === curMail.value.id)
  return currentIndex < data.value.length - 1 || count.value > page.value * pageSize.value
})

const prevMail = async () => {
  if (!canGoPrevMail.value) return
  const currentIndex = data.value.findIndex(mail => mail.id === curMail.value.id)

  if (currentIndex > 0) {
    openMail(data.value[currentIndex - 1])
  } else if (page.value > 1) {
    page.value--
    const refreshed = await refresh()
    if (refreshed && data.value.length > 0) {
      openMail(data.value[data.value.length - 1])
    }
  }
}

const nextMail = async () => {
  if (!canGoNextMail.value) return
  const currentIndex = data.value.findIndex(mail => mail.id === curMail.value.id)

  if (currentIndex < data.value.length - 1) {
    openMail(data.value[currentIndex + 1])
  } else if (count.value > page.value * pageSize.value) {
    page.value++
    const refreshed = await refresh()
    if (refreshed && data.value.length > 0) {
      openMail(data.value[0])
    }
  }
}

const curMail = ref(null);

const multiActionMode = ref(false)
const showMultiActionDownload = ref(false)
const showMultiActionDelete = ref(false)
const multiActionDownloadZip = ref({})
const multiActionDeleteProgress = ref({ percentage: 0, tip: '0/0' })

const { t } = useScopedI18n('components.MailBox')

const setupAutoRefresh = async (autoRefresh) => {
  // auto refresh every configAutoRefreshInterval seconds
  autoRefreshInterval.value = configAutoRefreshInterval.value;
  if (autoRefresh) {
    clearInterval(timer.value);
    timer.value = setInterval(async () => {
      if (loading.value) return;
      autoRefreshInterval.value--;
      if (autoRefreshInterval.value <= 0) {
        autoRefreshInterval.value = configAutoRefreshInterval.value;
        await backFirstPageAndRefresh();
      }
    }, 1000)
  } else {
    clearInterval(timer.value)
    timer.value = null
  }
}

watch(autoRefresh, async (autoRefresh, old) => {
  setupAutoRefresh(autoRefresh)
}, { immediate: true })

let loadedPage = { page: page.value, pageSize: pageSize.value }
let requestedPage = null
watch([page, pageSize], async ([page, pageSize]) => {
  if (requestedPage?.page === page && requestedPage.pageSize === pageSize) return
  if (loadedPage.page !== page || loadedPage.pageSize !== pageSize) {
    await refresh();
  }
})

const refresh = async () => {
  const pagination = { page: page.value, pageSize: pageSize.value }
  requestedPage = pagination
  try {
    const { results, count: totalCount } = await props.fetchMailData(
      pagination.pageSize, (pagination.page - 1) * pagination.pageSize
    );
    loading.value = true;
    rawData.value = await Promise.all(results.map(async (item) => {
      item.checked = false;
      return await processItem(item);
    }));
    loadedPage = pagination
    if (totalCount > 0) {
      count.value = totalCount;
    }
    curMail.value = null;
    if (!isMobile.value && !mailListView.value && data.value.length > 0) {
      curMail.value = data.value[0];
    }
    return true
  } catch (error) {
    message.error(error.message || "error");
    console.error(error);
    if (requestedPage === pagination && page.value === pagination.page && pageSize.value === pagination.pageSize) {
      page.value = loadedPage.page
      pageSize.value = loadedPage.pageSize
    }
  } finally {
    if (requestedPage === pagination) requestedPage = null
    loading.value = false;
  }
};

const backFirstPageAndRefresh = async () => {
  page.value = 1;
  await refresh();
}

const clickRow = (row) => {
  if (multiActionMode.value) {
    row.checked = !row.checked;
    curMail.value = row;
    return;
  }
  if (mailListView.value && curMail.value?.id === row.id) {
    curMail.value = null;
    return;
  }
  openMail(row);
};


const mailItemClass = (row) => {
  return curMail.value && row.id == curMail.value.id ? (isDark.value ? 'overlay overlay-dark-backgroud' : 'overlay overlay-light-backgroud') : '';
};

const deleteMail = async () => {
  try {
    await props.deleteMail(curMail.value.id);
    message.success(t("success"));
    curMail.value = null;
    await refresh();
  } catch (error) {
    message.error(error.message || "error");
  }
};

const replyMail = async () => {
  Object.assign(sendMailModel.value, buildReplyModel(curMail.value, t('reply')));
  indexTab.value = 'sendmail';
};

const forwardMail = async () => {
  Object.assign(sendMailModel.value, buildForwardModel(curMail.value, t('forwardMail')));
  indexTab.value = 'sendmail';
};

const onSpiltSizeChange = (size) => {
  mailboxSplitSize.value = size;
}

const saveToS3Proxy = async (filename, blob) => {
  await props.saveToS3(curMail.value.id, filename, blob);
}

const multiActionModeClick = (enableMulti) => {
  if (enableMulti) {
    data.value.forEach((item) => {
      item.checked = false;
    });
    multiActionMode.value = true;
  } else {
    multiActionMode.value = false;
    data.value.forEach((item) => {
      item.checked = false;
    });
  }
}

const multiActionSelectAll = (checked) => {
  data.value.forEach((item) => {
    item.checked = checked;
  });
}

const multiActionDeleteMail = async () => {
  const deletedIds = new Set()
  try {
    loading.value = true;
    const selectedMails = data.value.filter((item) => item.checked);
    if (selectedMails.length === 0) {
      message.error(t('pleaseSelectMail'));
      return;
    }
    multiActionDeleteProgress.value = {
      percentage: 0,
      tip: `0/${selectedMails.length}`
    };
    for (const [index, mail] of selectedMails.entries()) {
      await props.deleteMail(mail.id);
      deletedIds.add(mail.id)
      multiActionDeleteProgress.value = {
        percentage: Math.floor((index + 1) / selectedMails.length * 100),
        tip: `${index + 1}/${selectedMails.length}`
      };
    }
    showMultiActionDelete.value = true;
    message.success(t("success"));
    await refresh();
  } catch (error) {
    rawData.value = rawData.value.filter(mail => !deletedIds.has(mail.id))
    count.value = Math.max(0, count.value - deletedIds.size)
    if (deletedIds.has(curMail.value?.id)) curMail.value = null
    message.error(error.message || "error");
  } finally {
    loading.value = false;
  }
}

const multiActionDownload = async () => {
  try {
    loading.value = true;
    const selectedMails = data.value.filter((item) => item.checked);
    if (selectedMails.length === 0) {
      message.error(t('pleaseSelectMail'));
      return;
    }
    const JSZipModlue = await import('jszip');
    const JSZip = JSZipModlue.default;
    const zip = new JSZip();
    for (const mail of selectedMails) {
      zip.file(`${mail.id}.eml`, mail.raw);
    }
    multiActionDownloadZip.value = {
      url: URL.createObjectURL(await zip.generateAsync({ type: "blob" })),
      filename: `mails-${new Date().toISOString().replace(/:/g, '-')}.zip`
    }
    showMultiActionDownload.value = true;
  } catch (error) {
    message.error(error.message || "error");
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  await refresh();
});

onBeforeUnmount(() => {
  clearInterval(timer.value)
})
</script>

<template>
  <div>
    <div v-if="!isMobile" class="left">
      <div style="margin-bottom: 12px;">
        <n-space v-if="multiActionMode" align="center" :size="[12, 12]">
          <n-button @click="multiActionModeClick(false)" tertiary>
            {{ t('cancelMultiAction') }}
          </n-button>
          <n-button @click="multiActionSelectAll(true)" tertiary>
            {{ t('selectAll') }}
          </n-button>
          <n-button @click="multiActionSelectAll(false)" tertiary>
            {{ t('unselectAll') }}
          </n-button>
          <n-popconfirm v-if="enableUserDeleteEmail" @positive-click="multiActionDeleteMail">
            <template #trigger>
              <n-button tertiary type="error">{{ t('delete') }}</n-button>
            </template>
            {{ t('deleteMailTip') }}
          </n-popconfirm>
          <n-button @click="multiActionDownload" tertiary type="info">
            <template #icon>
              <n-icon :component="CloudDownloadRound" />
            </template>
            {{ t('downloadMail') }}
          </n-button>
        </n-space>
        <div v-else class="mail-toolbar">
          <n-space align="center" :size="[12, 12]">
            <n-button @click="multiActionModeClick(true)" type="primary" tertiary>
              {{ t('multiAction') }}
            </n-button>
            <n-pagination v-model:page="page" v-model:page-size="pageSize" :item-count="count" :page-sizes="[20, 50, 100]"
              show-size-picker />
            <n-switch v-model:value="autoRefresh" :round="false">
              <template #checked>
                {{ t('refreshAfter', { msg: autoRefreshInterval }) }}
              </template>
              <template #unchecked>
                {{ t('autoRefresh') }}
              </template>
            </n-switch>
            <n-button @click="backFirstPageAndRefresh" type="primary" tertiary>
              {{ t('refresh') }}
            </n-button>
          </n-space>
          <n-input v-if="showFilterInput" v-model:value="localFilterKeyword" class="mail-toolbar-filter"
            :placeholder="t('keywordQueryTip')"
            clearable />
        </div>
      </div>
      <!-- Empty mailbox: full-width guided empty state instead of an empty split -->
      <n-card v-if="count === 0" :bordered="false" embedded class="mail-item mail-empty-card">
        <div class="nb-empty">
          <div class="nb-empty-sticker">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
              stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </div>
          <div class="nb-empty-title">{{ t('emptyInboxTitle') }}</div>
          <p class="nb-empty-tip">{{ t('emptyInboxTip') }}</p>
          <n-space justify="center" :size="12">
            <n-button v-if="settings.address" type="primary" @click="copyAddress">{{ t('copyAddress') }}</n-button>
            <n-button type="success" @click="backFirstPageAndRefresh">{{ t('refreshInbox') }}</n-button>
          </n-space>
        </div>
      </n-card>
      <n-split class="left" direction="horizontal" :max="0.75" :min="0" :resize-trigger-size="8"
        :default-size="mailboxSplitSize" :on-update:size="onSpiltSizeChange" v-else-if="!mailListView || curMail">
        <template #resize-trigger>
          <div class="split-handle">
            <div class="split-handle__grip" />
          </div>
        </template>
        <template #1>
          <div class="mail-list-pane">
            <div class="mail-list-scroll mail-list-compact mail-list-flex">
              <n-list hoverable clickable>
                <n-list-item v-for="row in data" v-bind:key="row.id" @click="() => clickRow(row)"
                  :class="[mailItemClass(row), { 'mail-list-unread': enableMailReadStatus && row.is_unread === 1 }]">
                  <template #prefix v-if="multiActionMode">
                    <n-checkbox v-model:checked="row.checked" @click.stop />
                  </template>
                  <MailSummary :mail="row" :showEMailTo="showEMailTo" :enableMailReadStatus="enableMailReadStatus"
                    :previewLineClamp="mailListPreviewLineClampValue" />
                </n-list-item>
              </n-list>
            </div>
            <div class="mail-tip-card">
              <div class="mail-tip-title">{{ t('tipTitle') }}</div>
              <p class="mail-tip-text">{{ t('tipText') }}</p>
              <div class="mail-tip-domains">
                <n-tag v-for="domain in domains" :key="domain" size="small" type="info">{{ domain }}</n-tag>
              </div>
            </div>
          </div>
        </template>
        <template #2>
          <div class="reader-pane">
          <div v-if="curMail" style="margin: 0 0 12px;">
            <n-flex justify="space-between" align="center" :size="12">
              <n-space :wrap="false" align="center" :size="12">
                <n-button v-if="mailListView" @click="curMail = null" tertiary>
                  <template #icon>
                    <n-icon>
                      <ArrowBackIosNewFilled />
                    </n-icon>
                  </template>
                  {{ t('backToList') }}
                </n-button>
                <n-button @click="prevMail" :disabled="!canGoPrevMail" tertiary>
                  <template #icon>
                    <n-icon>
                      <ArrowBackIosNewFilled />
                    </n-icon>
                  </template>
                  {{ t('prevMail') }}
                </n-button>
              </n-space>
              <n-button @click="nextMail" :disabled="!canGoNextMail" tertiary icon-placement="right">
                <template #icon>
                  <n-icon>
                    <ArrowForwardIosFilled />
                  </n-icon>
                </template>
                {{ t('nextMail') }}
              </n-button>
            </n-flex>
          </div>
          <n-card :bordered="false" v-if="curMail" class="mail-item mail-reader-card" :title="curMail.subject"
            style="max-height: 100vh;">
            <MailContentRenderer :mail="curMail" :showEMailTo="showEMailTo"
              :enableUserDeleteEmail="enableUserDeleteEmail" :showReply="showReply" :showSaveS3="showSaveS3"
              :enableMailReadStatus="enableMailReadStatus" :onUpdateMailReadStatus="toggleCurrentMailUnread"
              :onDelete="deleteMail" :onReply="replyMail" :onForward="forwardMail" :onSaveToS3="saveToS3Proxy" />
          </n-card>
          <n-card :bordered="false" embedded class="mail-item mail-empty-card" v-else>
            <div class="nb-empty">
              <div class="nb-empty-sticker nb-empty-sticker--small">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                  stroke-linejoin="round" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </div>
              <div class="nb-empty-title">{{ count === 0 ? t('emptyInboxTitle') : t('pleaseSelectMail') }}</div>
              <p class="nb-empty-tip">{{ t('selectMailTip') }}</p>
            </div>
          </n-card>
          </div>
        </template>
      </n-split>
      <div v-else class="mail-list-scroll mail-list-compact">
        <n-list hoverable clickable>
          <n-list-item v-for="row in data" v-bind:key="row.id" @click="() => clickRow(row)"
            :class="[mailItemClass(row), { 'mail-list-unread': enableMailReadStatus && row.is_unread === 1 }]">
            <template #prefix v-if="multiActionMode">
              <n-checkbox v-model:checked="row.checked" @click.stop />
            </template>
            <MailSummary :mail="row" :showEMailTo="showEMailTo" :enableMailReadStatus="enableMailReadStatus"
              :previewLineClamp="mailListPreviewLineClampValue" />
          </n-list-item>
        </n-list>
      </div>
    </div>
    <div class="left" v-else>
      <n-space justify="space-between" align="center" :size="[8, 8]">
        <n-pagination v-model:page="page" v-model:page-size="pageSize" :item-count="count" simple />
        <n-switch v-model:value="autoRefresh" :round="false">
          <template #checked>
            {{ t('refreshAfter', { msg: autoRefreshInterval }) }}
          </template>
          <template #unchecked>
            {{ t('autoRefresh') }}
          </template>
        </n-switch>
        <n-button @click="backFirstPageAndRefresh" tertiary type="primary">
          {{ t('refresh') }}
        </n-button>
      </n-space>
      <div v-if="showFilterInput" style="margin-top: 12px;">
        <n-input v-model:value="localFilterKeyword"
          :placeholder="t('keywordQueryTip')" clearable />
      </div>
      <div v-if="data.length === 0" class="nb-empty mail-empty">
        <div class="nb-empty-sticker nb-empty-sticker--small">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
            stroke-linejoin="round" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </div>
        <div class="nb-empty-title">{{ t('emptyInboxTitle') }}</div>
        <p class="nb-empty-tip">{{ t('emptyInboxTip') }}</p>
        <n-space justify="center" :size="12">
          <n-button v-if="settings.address" type="primary" @click="copyAddress">{{ t('copyAddress') }}</n-button>
          <n-button type="success" @click="backFirstPageAndRefresh">{{ t('refreshInbox') }}</n-button>
        </n-space>
      </div>
      <div v-else class="mail-list-scroll mail-list-compact">
        <n-list hoverable clickable>
          <n-list-item v-for="row in data" v-bind:key="row.id" @click="() => clickRow(row)"
            :class="{ 'mail-list-unread': enableMailReadStatus && row.is_unread === 1 }">
            <MailSummary :mail="row" :showEMailTo="showEMailTo" :enableMailReadStatus="enableMailReadStatus"
              :previewLineClamp="mailListPreviewLineClampValue" />
          </n-list-item>
        </n-list>
      </div>
      <n-drawer v-model:show="curMail" width="100%" placement="bottom" :trap-focus="false" :block-scroll="false"
        style="height: 80vh;">
        <n-drawer-content :title="curMail ? curMail.subject : ''" closable>
          <div class="mail-mobile-reader">
            <MailContentRenderer :mail="curMail" :showEMailTo="showEMailTo"
              :enableUserDeleteEmail="enableUserDeleteEmail" :showReply="showReply" :showSaveS3="showSaveS3"
              :enableMailReadStatus="enableMailReadStatus" :onUpdateMailReadStatus="toggleCurrentMailUnread"
              :onDelete="deleteMail" :onReply="replyMail" :onForward="forwardMail"
              :onSaveToS3="saveToS3Proxy" />
          </div>
        </n-drawer-content>
      </n-drawer>
    </div>
    <n-modal v-model:show="showMultiActionDownload" preset="dialog" :title="t('downloadMail')">
      <n-tag type="info">
        {{ multiActionDownloadZip.filename }}
      </n-tag>
      <n-button tag="a" target="_blank" tertiary type="info" size="small" :download="multiActionDownloadZip.filename"
        :href="multiActionDownloadZip.url">
        <n-icon :component="CloudDownloadRound" />
        {{ t('downloadMail') + " zip" }}
      </n-button>
    </n-modal>
    <n-modal v-model:show="showMultiActionDelete" preset="dialog" :title="t('delete') + t('success')"
      negative-text="OK">
      <n-space justify="center">
        <n-progress type="circle" status="error" :percentage="multiActionDeleteProgress.percentage">
          <span style="text-align: center">
            {{ multiActionDeleteProgress.tip }}
          </span>
        </n-progress>
      </n-space>
    </n-modal>
  </div>
</template>

<style scoped>
.left {
  text-align: left;
}

.center {
  text-align: center;
}

.overlay {
  width: 100%;
  height: 100%;
  z-index: 1000;
}

.mail-list-compact :deep(.n-list-item.overlay-dark-backgroud) {
  background-color: rgba(255, 255, 255, 0.1);
}

.mail-list-compact :deep(.n-list-item.overlay-light-backgroud) {
  background-color: rgba(0, 0, 0, 0.1);
}

.mail-item {
  height: 100%;
}

.mail-empty {
  /* center the empty state in the same area the mail list would occupy */
  min-height: clamp(280px, 45vh, 480px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px 0;
}

/* desktop split view: center the placeholder result in its card.
   The card itself is a flex column filling the pane and the content
   flexes to fill the card, so the result centers at any pane height
   (the previous content-only rule left it stuck to the top). */
.mail-empty-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.mail-empty-card :deep(.n-card-content),
.mail-empty-card :deep(.n-card__content) {
  flex: 1 1 auto;
  /* fill the card even where flex sizing alone does not stretch it
     (the split-pane placeholder), so centering always has room */
  height: 100%;
  min-height: clamp(280px, 45vh, 480px);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* toolbar: controls left, filter stretched to the right edge so the
   row no longer ends halfway across the column */
.mail-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.mail-toolbar-filter {
  flex: 0 1 320px;
  margin-left: auto;
  min-width: 180px;
}

/* guided empty state: sticker envelope, one clear next step */
.nb-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px 16px;
}

.nb-empty-sticker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  background: var(--nb-mint, #7fe7d2);
  border: 3px solid var(--nb-line, #111111);
  border-radius: 20px;
  box-shadow: var(--nb-shadow, 5px 5px 0 #111111);
  color: #111111;
  transform: rotate(-3deg);
  margin-bottom: 18px;
}

.nb-empty-sticker svg {
  width: 52px;
  height: 52px;
}

.nb-empty-sticker--small {
  width: 72px;
  height: 72px;
  border-radius: 16px;
}

.nb-empty-sticker--small svg {
  width: 38px;
  height: 38px;
}

.nb-empty-title {
  font-weight: 900;
  font-size: 22px;
  margin-bottom: 8px;
}

.nb-empty-tip {
  margin: 0 0 18px;
  max-width: 460px;
  font-weight: 600;
  line-height: 1.7;
}

/* left split pane: list flexes, tip card anchors the bottom so the
   column no longer ends in blank space beside the tall reader */
.mail-list-pane {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.mail-list-flex {
  flex: 1 1 auto;
  min-height: 0;
  max-height: none;
}

.mail-tip-card {
  flex: 0 0 auto;
  margin-top: 12px;
  background: var(--nb-soft-mint, #d9f7ec);
  border: 3px solid var(--nb-line, #111111);
  border-radius: 14px;
  box-shadow: var(--nb-shadow-sm, 4px 4px 0 #111111);
  padding: 14px 16px;
}

.mail-tip-title {
  font-weight: 900;
  font-size: 15px;
  margin-bottom: 6px;
}

.mail-tip-text {
  margin: 0 0 10px;
  font-weight: 600;
  line-height: 1.65;
}

.mail-tip-domains {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* reader pane: flex column filling the split pane so the card gets a
   definite height and shrinks to fit. Without this the card sizes to
   its content, overflows the split pane by the prev/next row height,
   and the pane's overflow:hidden clips the card bottom (and the
   action row with it). */
.reader-pane {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.reader-pane .mail-reader-card,
.reader-pane .mail-empty-card {
  flex: 1 1 auto;
  min-height: 0;
  height: auto;
}

/* reader card stretches so the renderer's bottom action row can pin
   to the panel bottom instead of leaving dead white space. The card
   itself never scrolls: the mail body scrolls internally so the
   action row stays visible and clickable. */
.mail-reader-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.mail-reader-card :deep(.n-card-content),
.mail-reader-card :deep(.n-card__content) {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  /* border-box: with an indefinite card height the content padding
     otherwise adds outside the flex height and pushes the bottom
     action row past the card's bottom edge, where it gets clipped */
  box-sizing: border-box;
}

.mail-reader-card :deep(.mail-content-renderer) {
  flex: 1 1 auto;
  min-height: 0;
  box-sizing: border-box;
}

/* let the mail body absorb spare panel height so the bottom action
   row pins to the panel bottom; long mail scrolls inside the body
   area, never pushing the row out. Flex basis 0 + min-height 0 stop
   the body's intrinsic height (incl. the iframe's 400px floor) from
   inflating the panel and clipping the row. */
.mail-reader-card :deep(.mail-content) {
  flex: 1 1 0%;
  min-height: 0;
  overflow-y: auto;
}

.mail-reader-card :deep(.mail-iframe) {
  min-height: 0;
}

.left > .mail-list-scroll {
  margin-top: 12px;
}

:deep(.mail-item .n-card-header__main) {
  overflow-wrap: anywhere;
}

.mail-mobile-reader {
  min-width: 0;
}

.mail-list-scroll {
  overflow-y: auto;
  overflow-x: hidden;
  min-height: clamp(280px, 45vh, 480px);
  max-height: 100vh;
}

.mail-list-compact :deep(.n-list-item) {
  height: auto;
  padding: 12px 14px;
}

.mail-list-compact :deep(.n-list-item:not(.overlay):hover) {
  background-color: v-bind("isDark ? 'rgba(255, 255, 255, 0.04)' : themeVars.hoverColor");
}

.mail-list-scroll :deep(.n-list-item__main) {
  min-width: 0;
}

pre {
  white-space: pre-wrap;
  word-wrap: break-word;
}

.split-handle {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.split-handle__grip {
  width: 4px;
  height: 32px;
  border-radius: 8px;
  background-color: var(--n-resize-trigger-color);
  transition: background-color 0.2s;
}

.split-handle:hover .split-handle__grip {
  background-color: var(--n-resize-trigger-color-hover);
}
</style>
