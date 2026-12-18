<script setup>
import { watch, onMounted, ref, onBeforeUnmount, computed, nextTick } from "vue";
import { createReusableTemplate } from '@vueuse/core'
import { useMessage, useThemeVars } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import { SearchOutlined, RefreshRound, CloudDownloadRound } from '@vicons/material'
import { useIsMobile } from '../utils/composables'
import { processItem } from '../utils/email-parser'
import { buildReplyModel, buildForwardModel } from '../utils/mail-actions'
import MailContentRenderer from "./MailContentRenderer.vue";
import MailSummary from "./MailSummary.vue";

const [DefineMailList, MailList] = createReusableTemplate()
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
const filterTerm = computed(() => localFilterKeyword.value?.trim().toLowerCase() || '')
const updatingSelection = ref(false)
const filterInput = ref(null)
const filterButton = ref(null)
const showMobileFilter = ref(false)

const toggleMobileFilter = async () => {
  showMobileFilter.value = !showMobileFilter.value
  if (!showMobileFilter.value) localFilterKeyword.value = ''
  await nextTick()
  if (showMobileFilter.value) filterInput.value?.focus()
  else filterButton.value?.$el.focus()
}

const clearFilter = () => {
  localFilterKeyword.value = ''
  if (isMobile.value && showMobileFilter.value) toggleMobileFilter()
}

const {
  isDark, mailboxSplitSize, mailListView, mailListPreviewLineClamp, indexTab, loading,
  autoRefresh, autoRefreshCountdown, configAutoRefreshInterval, sendMailModel, settings, openSettings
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

// Keep filtering local to the loaded page, including when viewing admin mail.
const data = computed(() => {
  const keyword = filterTerm.value
  if (!keyword) return rawData.value
  return rawData.value.filter(mail =>
    [mail.source, mail.subject, mail.text, mail.message].some(field => field?.toLowerCase().includes(keyword))
  )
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
  return currentIndex > 0 || (!filterTerm.value && page.value > 1)
})

const canGoNextMail = computed(() => {
  if (!curMail.value) return false
  const currentIndex = data.value.findIndex(mail => mail.id === curMail.value.id)
  return currentIndex < data.value.length - 1 || (!filterTerm.value && count.value > page.value * pageSize.value)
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
watch(localFilterKeyword, () => {
  if (data.value.some(mail => mail.id === curMail.value?.id)) return
  curMail.value = !isMobile.value && !mailListView.value ? data.value[0] || null : null
})
// A desktop preview should not open a modal drawer when the layout narrows.
watch(isMobile, mobile => {
  if (mobile) {
    curMail.value = null
    showMobileFilter.value = Boolean(filterTerm.value)
  }
})

const multiActionMode = ref(false)
const selectedIds = computed(() => data.value.filter(row => row.checked).map(row => row.id))
const showMultiActionDownload = ref(false)
const showMultiActionDelete = ref(false)
const multiActionDownloadZip = ref({})
const multiActionDeleteProgress = ref({ percentage: 0, tip: '0/0' })

const { t } = useScopedI18n('components.MailBox')

const refreshPaused = computed(() => multiActionMode.value || Boolean(filterTerm.value) || page.value > 1
  || Boolean(curMail.value && (mailListView.value || isMobile.value)))

const setupAutoRefresh = async (autoRefresh) => {
  // auto refresh every configAutoRefreshInterval seconds
  autoRefreshInterval.value = configAutoRefreshInterval.value;
  autoRefreshCountdown.value = autoRefreshInterval.value;
  if (autoRefresh) {
    clearInterval(timer.value);
    timer.value = setInterval(async () => {
      if (refreshPaused.value) {
        autoRefreshCountdown.value = null
        return
      }
      if (loading.value || requestedPage) return
      autoRefreshInterval.value--;
      autoRefreshCountdown.value = autoRefreshInterval.value;
      if (autoRefreshInterval.value <= 0) {
        autoRefreshInterval.value = configAutoRefreshInterval.value;
        autoRefreshCountdown.value = autoRefreshInterval.value;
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
    )
    if (requestedPage !== pagination) return
    const parsed = await Promise.all(results.map(item => processItem({ ...item, checked: false })))
    if (requestedPage !== pagination) return
    rawData.value = parsed
    loadedPage = pagination
    if (pagination.page === 1 || totalCount > 0) count.value = totalCount
    curMail.value = null
    if (!multiActionMode.value && !isMobile.value && !mailListView.value && data.value.length > 0) {
      curMail.value = data.value[0]
    }
    return true
  } catch (error) {
    if (requestedPage !== pagination) return
    message.error(error.message || 'error')
    page.value = loadedPage.page
    pageSize.value = loadedPage.pageSize
  } finally {
    if (requestedPage === pagination) requestedPage = null
  }
}

const backFirstPageAndRefresh = async () => {
  page.value = 1
  await refresh()
}

const clickRow = (row) => {
  if (updatingSelection.value) return
  if (multiActionMode.value) {
    row.checked = !row.checked;
    return;
  }
  if (mailListView.value && curMail.value?.id === row.id) {
    curMail.value = null;
    return;
  }
  openMail(row);
};


const mailItemClass = (row) => {
  if (multiActionMode.value) return row.checked ? 'mail-selected' : ''
  return curMail.value && row.id == curMail.value.id ? (isDark.value ? 'overlay overlay-dark-backgroud' : 'overlay overlay-light-backgroud') : '';
};

const deleteMail = async () => {
  try {
    await props.deleteMail(curMail.value.id);
    count.value = Math.max(0, count.value - 1)
    if (rawData.value.length === 1 && page.value > 1) page.value--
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
  multiActionMode.value = enableMulti
  if (enableMulti) curMail.value = null
  else if (!isMobile.value && !mailListView.value) curMail.value = data.value[0] || null
  multiActionSelectAll(false)
}

const multiActionSelectAll = (checked) => {
  data.value.forEach((item) => {
    item.checked = checked;
  });
}

const multiActionDeleteMail = async () => {
  if (updatingSelection.value) return
  updatingSelection.value = true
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
    count.value = Math.max(0, count.value - deletedIds.size)
    if (selectedMails.length === rawData.value.length && page.value > 1) page.value--
    multiActionModeClick(false)
    showMultiActionDelete.value = true;
    message.success(t("success"));
    await refresh();
  } catch (error) {
    rawData.value = rawData.value.filter(mail => !deletedIds.has(mail.id))
    count.value = Math.max(0, count.value - deletedIds.size)
    if (deletedIds.has(curMail.value?.id)) curMail.value = null
    message.error(error.message || "error");
  } finally {
    updatingSelection.value = false
    loading.value = false;
  }
}

const releaseDownload = () => {
  if (multiActionDownloadZip.value.url) URL.revokeObjectURL(multiActionDownloadZip.value.url)
  multiActionDownloadZip.value = {}
}

const multiActionDownload = async () => {
  if (updatingSelection.value) return
  updatingSelection.value = true
  try {
    loading.value = true;
    const selectedMails = data.value.filter((item) => item.checked);
    if (selectedMails.length === 0) {
      message.error(t('pleaseSelectMail'));
      return;
    }
    const { default: JSZip } = await import('jszip')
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
    updatingSelection.value = false
    loading.value = false;
  }
}

onMounted(async () => {
  await refresh();
});

onBeforeUnmount(() => {
  releaseDownload()
  requestedPage = null
  if (autoRefreshCountdown.value === null) autoRefreshCountdown.value = configAutoRefreshInterval.value
  clearInterval(timer.value)
})
</script>

<template>
  <div>
    <DefineMailList>
      <n-list hoverable clickable :show-divider="false">
        <n-list-item v-for="row in data" :key="row.id" tabindex="0"
          @click="clickRow(row)" @keydown.enter.self.prevent="clickRow(row)" @keydown.space.self.prevent="clickRow(row)"
          :class="[mailItemClass(row), { 'mail-list-unread': enableMailReadStatus && row.is_unread === 1 }]">
          <template #prefix v-if="multiActionMode">
            <n-checkbox v-model:checked="row.checked" :aria-label="row.subject || row.source"
              :disabled="updatingSelection" @click.stop />
          </template>
          <MailSummary :mail="row" :showEMailTo="showEMailTo" :enableMailReadStatus="enableMailReadStatus"
            :previewLineClamp="mailListPreviewLineClampValue" />
        </n-list-item>
      </n-list>
    </DefineMailList>

    <div v-if="multiActionMode" class="mail-toolbar mail-selection">
      <strong role="status">{{ t('selected', { count: selectedIds.length }) }}</strong>
      <n-button :disabled="updatingSelection" @click="multiActionModeClick(false)">
        {{ t('cancelMultiAction') }}
      </n-button>
      <n-button :disabled="updatingSelection" @click="multiActionSelectAll(selectedIds.length !== data.length)">
        {{ t(selectedIds.length === data.length ? 'unselectAll' : 'selectAll') }}
      </n-button>
      <n-button @click="multiActionDownload" :disabled="!selectedIds.length || updatingSelection" type="info">
        <template #icon><n-icon :component="CloudDownloadRound" /></template>
        {{ t('downloadMail') }}
      </n-button>
      <n-popconfirm v-if="enableUserDeleteEmail" @positive-click="multiActionDeleteMail">
        <template #trigger>
          <n-button type="error" :disabled="!selectedIds.length || updatingSelection">{{ t('delete') }}</n-button>
        </template>
        {{ t('deleteMailTip') }}
      </n-popconfirm>
    </div>

    <div v-else-if="count > 0 || filterTerm" class="mail-toolbar">
      <strong class="mail-count" role="status">
        {{ filterTerm ? t('matches', { count: data.length }) : t('total', { count }) }}
      </strong>
      <n-button v-if="showFilterInput && isMobile" ref="filterButton" class="filter-button"
        :aria-label="t('keywordQueryTip')" :aria-expanded="showMobileFilter"
        :type="showMobileFilter ? 'success' : 'default'" @click="toggleMobileFilter">
        <template #icon><n-icon :component="SearchOutlined" /></template>
      </n-button>
      <n-input v-if="showFilterInput && (!isMobile || showMobileFilter)" ref="filterInput"
        v-model:value="localFilterKeyword" class="mail-toolbar-filter"
        :input-props="{ 'aria-label': t('keywordQueryTip') }" :placeholder="t('keywordQueryTip')" clearable
        @keydown.esc="clearFilter">
        <template #prefix><n-icon :component="SearchOutlined" /></template>
      </n-input>
      <n-button v-if="data.length" :disabled="loading" @click="multiActionModeClick(true)">{{ t('multiAction') }}</n-button>
      <n-button type="primary" class="refresh-button" :aria-label="t('refresh')" @click="refresh()">
        <template #icon><n-icon :component="RefreshRound" /></template>
        <span v-if="!isMobile">{{ t('refresh') }}</span>
      </n-button>
      <n-pagination v-if="count > 20" v-model:page="page" v-model:page-size="pageSize" :item-count="count"
        :page-sizes="[20, 50, 100]" :simple="isMobile" :show-size-picker="!isMobile" />
    </div>
    <div v-if="filterTerm && !data.length" class="nb-empty mail-empty">
      <n-icon size="48" :component="SearchOutlined" />
      <div class="nb-empty-title">{{ t('noMatches') }}</div>
      <n-button type="primary" @click="clearFilter">{{ t('clearFilters') }}</n-button>
    </div>
    <div v-else-if="!isMobile" class="left">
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
              <MailList />
            </div>
            <div class="mail-tip-card">
              <div class="mail-tip-title">{{ t('tipTitle') }}</div>
              <p class="mail-tip-text">{{ t('tipText') }}</p>
              <ul class="mail-tip-domain-list">
                <li v-for="domain in domains" :key="domain">{{ domain }}</li>
              </ul>
            </div>
          </div>
        </template>
        <template #2>
          <div class="reader-pane">
          <n-card :bordered="false" v-if="curMail" class="mail-item mail-reader-card">
            <MailContentRenderer :mail="curMail" :showEMailTo="showEMailTo"
              :enableUserDeleteEmail="enableUserDeleteEmail" :showReply="showReply" :showSaveS3="showSaveS3"
              :enableMailReadStatus="enableMailReadStatus" :onUpdateMailReadStatus="toggleCurrentMailUnread"
              :onDelete="deleteMail" :onReply="replyMail" :onForward="forwardMail" :onSaveToS3="saveToS3Proxy"
              :onPrev="prevMail" :onNext="nextMail" :canPrev="canGoPrevMail" :canNext="canGoNextMail"
              :onBack="mailListView ? () => { curMail = null } : null" />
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
        <MailList />
      </div>
    </div>
    <div class="left" v-else>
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
        <MailList />
      </div>
      <n-drawer v-model:show="curMail" width="100%" placement="bottom" :trap-focus="false" :block-scroll="false"
        style="height: 80vh;">
        <n-drawer-content :title="curMail ? curMail.subject : ''" closable>
          <div class="mail-mobile-reader">
            <MailContentRenderer :mail="curMail" :showEMailTo="showEMailTo" :showSubject="false"
              :enableUserDeleteEmail="enableUserDeleteEmail" :showReply="showReply" :showSaveS3="showSaveS3"
              :enableMailReadStatus="enableMailReadStatus" :onUpdateMailReadStatus="toggleCurrentMailUnread"
              :onDelete="deleteMail" :onReply="replyMail" :onForward="forwardMail"
              :onSaveToS3="saveToS3Proxy"
              :onPrev="prevMail" :onNext="nextMail" :canPrev="canGoPrevMail" :canNext="canGoNextMail" />
          </div>
        </n-drawer-content>
      </n-drawer>
    </div>
    <n-modal v-model:show="showMultiActionDownload" preset="dialog" :title="t('downloadMail')"
      style="max-width: calc(100vw - 24px)" @after-leave="releaseDownload">
      <p class="zip-filename">{{ multiActionDownloadZip.filename }}</p>
      <n-button tag="a" target="_blank" tertiary type="info" size="small" :download="multiActionDownloadZip.filename"
        :href="multiActionDownloadZip.url">
        <n-icon :component="CloudDownloadRound" />
        {{ t('downloadMail') }} (.zip)
      </n-button>
    </n-modal>
    <n-modal v-model:show="showMultiActionDelete" preset="dialog" :title="t('deleted')"
      style="max-width: calc(100vw - 24px)" negative-text="OK">
      <n-space justify="center">
        <n-progress type="circle" status="success" :percentage="multiActionDeleteProgress.percentage">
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

.mail-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 2px 4px 18px 0;
  flex-wrap: wrap;
}

.zip-filename { overflow-wrap: anywhere; }
.mail-count { margin-right: auto; font-size: 16px; }
.mail-toolbar :deep(.n-input__input-el) { font-size: 16px; }
.mail-toolbar :deep(.n-button), .mail-toolbar :deep(.n-input) { min-height: 44px; }
.mail-toolbar-filter { flex: 1 1 200px; max-width: 350px; min-width: 0; }
.mail-list-scroll :deep(.n-list-item.mail-selected) { background-color: var(--nb-mint) !important; }
.mail-list-scroll :deep(.n-list-item:focus-visible) {
  outline: 3px solid #2457d6;
  outline-offset: -6px;
}

@media (max-width: 767px) {
  .mail-toolbar { gap: 10px; margin-bottom: 14px; }
  .mail-toolbar-filter { flex-basis: 100%; max-width: none; order: 1; }
  .mail-toolbar .filter-button, .mail-toolbar .refresh-button { width: 44px; font-size: 17px; }
  .mail-toolbar :deep(.n-pagination) { margin: 0 auto; order: 2; }
  .mail-toolbar :deep(.n-button) { padding: 0 10px; }
  .mail-selection { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mail-selection > strong { grid-column: 1 / -1; }
  .mail-selection :deep(.n-button__content) { white-space: normal; line-height: 1.2; }
  .mail-count { font-size: 14px; }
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

/* left split pane: list sizes to its cards (capped, then scrolls),
   tip card follows it — the mail card ends with its content like the
   preview instead of stretching to a fixed panel height */
.mail-list-pane {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.mail-list-pane .mail-list-flex {
  flex: 0 1 auto;
  min-height: 0;
  max-height: 560px;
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

.reader-pane .mail-empty-card {
  flex: 1 1 auto;
  min-height: 0;
  height: auto;
}

/* Preview frame: the reader card ends with its content for short mail;
   long mail caps at the pane height and scrolls inside the body. */
.reader-pane .mail-reader-card {
  flex: 0 1 auto;
  min-height: 0;
  max-height: 100%;
  height: auto;
}

.mail-list-pane {
  padding-right: 6px;
}

.reader-pane {
  padding-left: 6px;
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
  flex: 0 1 auto;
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
  padding-right: 5px;
}

.mail-list-compact :deep(.n-list-item) {
  height: auto;
  padding: 12px 14px;
}

/* Preview frame: every mail is its own card. */
.mail-list-scroll :deep(.n-list) {
  background: transparent !important;
  border: none !important;
}

.mail-list-scroll :deep(.n-list-item) {
  background: var(--nb-surface, #ffffff);
  border: 3px solid var(--nb-line, #111111) !important;
  border-radius: 12px;
  box-shadow: var(--nb-shadow-sm, 4px 4px 0 #111111);
  margin-bottom: 12px;
}

.mail-list-scroll :deep(.n-list-item.overlay) {
  background: #ffedb0;
}

.mail-tip-domain-list {
  list-style: none;
  margin: 0;
  padding: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-weight: 700;
  font-size: 13px;
}

.mail-tip-domain-list li {
  padding: 6px 0;
  border-bottom: 2px dashed rgba(17, 17, 17, 0.35);
  overflow-wrap: anywhere;
}

.mail-tip-domain-list li:last-child {
  border-bottom: none;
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
