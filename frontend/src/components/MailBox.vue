<script setup>
import { watch, onMounted, ref, onBeforeUnmount, computed, nextTick } from "vue";
import { createReusableTemplate, useMediaQuery } from '@vueuse/core'
import { useMessage } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import { SearchOutlined, RefreshRound, CloudDownloadRound, MarkEmailUnreadOutlined } from '@vicons/material'
import { useIsMobile } from '../utils/composables'
import { processItem } from '../utils/email-parser'
import { buildReplyModel, buildForwardModel } from '../utils/mail-actions'
import MailContentRenderer from "./MailContentRenderer.vue";
import MailSummary from "./MailSummary.vue";

const [DefineMailList, MailList] = createReusableTemplate()
const message = useMessage()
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
  inbox: Object,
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
const unreadOnly = ref(false)
const matchedIds = ref(null)
const searching = ref(false)
const progress = ref(0)
let controller
const filteringPage = computed(() => Boolean(filterTerm.value) && !matchedIds.value)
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
  const reload = unreadOnly.value || matchedIds.value
  cancelSearch()
  unreadOnly.value = false
  matchedIds.value = null
  localFilterKeyword.value = ''
  if (reload) backFirstPageAndRefresh()
  if (isMobile.value && showMobileFilter.value) toggleMobileFilter()
}

const {
  mailboxSplitSize, mailListView, mailListPreviewLineClamp, indexTab, loading,
  autoRefresh, autoRefreshCountdown, configAutoRefreshInterval, sendMailModel, settings
} = useGlobalState()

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

// Typing previews the current page. Only an explicit submission searches older messages.
const data = computed(() => {
  const keyword = filterTerm.value
  const rows = unreadOnly.value
    ? rawData.value.filter(mail => mail.is_unread === 1 || curMail.value?.id === mail.id)
    : rawData.value
  if (!filteringPage.value) return rows
  return rows.filter(mail =>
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
  return currentIndex > 0 || (!filteringPage.value && page.value > 1)
})

const canGoNextMail = computed(() => {
  if (!curMail.value) return false
  const currentIndex = data.value.findIndex(mail => mail.id === curMail.value.id)
  return currentIndex < data.value.length - 1 || (!filteringPage.value && count.value > page.value * pageSize.value)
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
  cancelSearch()
  if (matchedIds.value) {
    matchedIds.value = null
    backFirstPageAndRefresh()
    return
  }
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
const selectedUnread = computed(() => data.value.filter(row => row.checked && row.is_unread === 1).map(row => row.id))
const selectedIds = computed(() => data.value.filter(row => row.checked).map(row => row.id))
const showMultiActionDownload = ref(false)
const showMultiActionDelete = ref(false)
const multiActionDownloadZip = ref({})
const multiActionDeleteProgress = ref({ percentage: 0, tip: '0/0' })

const { t } = useScopedI18n('components.MailBox')

const refreshPaused = computed(() => multiActionMode.value || Boolean(filterTerm.value) || unreadOnly.value || page.value > 1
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

const refresh = async ({ unread = unreadOnly.value, ids = matchedIds.value, signal } = {}) => {
  const pagination = { page: page.value, pageSize: pageSize.value }
  requestedPage = pagination
  try {
    const { results, count: totalCount } = await props.fetchMailData(
      pagination.pageSize, (pagination.page - 1) * pagination.pageSize,
      { unread, ids, signal }
    )
    if (requestedPage !== pagination || signal?.aborted) return
    const parsed = await Promise.all(results.map(item => processItem({ ...item, checked: false })))
    if (requestedPage !== pagination || signal?.aborted) return
    if (pagination.page > 1 && !parsed.length && unread) {
      return backFirstPageAndRefresh()
    }
    // Commit filters with their rows so an interrupted request leaves the old view usable.
    unreadOnly.value = unread
    matchedIds.value = ids
    rawData.value = parsed
    loadedPage = pagination
    if (pagination.page === 1 || totalCount > 0) count.value = totalCount
    curMail.value = null
    if (!multiActionMode.value && !isMobile.value && !mailListView.value && data.value.length > 0) {
      curMail.value = data.value[0]
    }
    return true
  } catch (error) {
    if (requestedPage !== pagination || signal?.aborted) return
    message.error(error.message || 'error')
    page.value = loadedPage.page
    pageSize.value = loadedPage.pageSize
  } finally {
    if (requestedPage === pagination) requestedPage = null
  }
}

const backFirstPageAndRefresh = async (filters = {}) => {
  page.value = 1
  return refresh(filters)
}

const cancelSearch = () => {
  controller?.abort()
  controller = null
  searching.value = false
}

const searchAll = async (unread = unreadOnly.value) => {
  const keyword = localFilterKeyword.value?.trim()
  if (!props.inbox || !keyword || searching.value) return
  controller = new AbortController()
  const { signal } = controller
  searching.value = true
  progress.value = 0
  try {
    const ids = await props.inbox.search(keyword, unread, signal, n => { progress.value = n })
    if (signal.aborted) return
    await backFirstPageAndRefresh({ ids, unread, signal })
  } catch (error) {
    if (!signal.aborted) message.error(error.message || 'error')
  } finally {
    if (!signal.aborted) cancelSearch()
  }
}

const reloadInbox = () => matchedIds.value ? searchAll() : refresh()

const toggleUnread = async () => {
  const unread = !unreadOnly.value
  if (matchedIds.value) await searchAll(unread)
  else await backFirstPageAndRefresh({ unread })
}

const forgetMatches = (ids) => {
  if (matchedIds.value) matchedIds.value = matchedIds.value.filter(id => !ids.has(id))
}

// Keep the current message readable while the drawer is open.
watch(curMail, (current, previous) => {
  if (unreadOnly.value && !current && previous?.is_unread === 0 && rawData.value.includes(previous) &&
      !multiActionMode.value && !requestedPage && (isMobile.value || mailListView.value)) {
    reloadInbox()
  }
})

const markSelectedRead = async () => {
  if (updatingSelection.value || !selectedUnread.value.length) return
  updatingSelection.value = true
  try {
    const ids = selectedUnread.value
    await props.inbox.setRead(ids, false)
    const changed = new Set(ids)
    for (const row of rawData.value) {
      if (changed.has(row.id)) row.is_unread = 0
    }
    multiActionModeClick(false)
    if (unreadOnly.value) {
      forgetMatches(changed)
      await backFirstPageAndRefresh()
    }
    message.success(t('success'))
  } catch (error) {
    message.error(error.message || 'error')
  } finally {
    updatingSelection.value = false
  }
}

const clickRow = (row) => {
  if (updatingSelection.value || searching.value) return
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
  return curMail.value && row.id == curMail.value.id ? 'overlay' : '';
};

const deleteMail = async () => {
  try {
    const id = curMail.value.id
    await props.deleteMail(id)
    forgetMatches(new Set([id]))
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
    forgetMatches(deletedIds)
    count.value = Math.max(0, count.value - deletedIds.size)
    if (selectedMails.length === rawData.value.length && page.value > 1) page.value--
    multiActionModeClick(false)
    showMultiActionDelete.value = true;
    message.success(t("success"));
    await refresh();
  } catch (error) {
    rawData.value = rawData.value.filter(mail => !deletedIds.has(mail.id))
    forgetMatches(deletedIds)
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

// Spotlight hover (motion layer): feed the pointer position to the
// radial-gradient in styles/motion.css via CSS variables.
const spotlight = useMediaQuery('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
const onListPointerMove = (event) => {
  if (!spotlight.value || event.pointerType === 'touch') return;
  const item = event.target.closest?.('.n-list-item');
  if (!item) return;
  const rect = item.getBoundingClientRect();
  item.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  item.style.setProperty('--my', `${event.clientY - rect.top}px`);
};

onMounted(async () => {
  await refresh();
});

onBeforeUnmount(() => {
  cancelSearch()
  releaseDownload()
  requestedPage = null
  if (autoRefreshCountdown.value === null) autoRefreshCountdown.value = configAutoRefreshInterval.value
  clearInterval(timer.value)
})
</script>

<template>
  <div>
    <DefineMailList>
      <n-list hoverable clickable :show-divider="false" @pointermove="onListPointerMove">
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
      <n-button v-if="inbox && enableMailReadStatus" class="mark-read" type="primary"
        :disabled="!selectedUnread.length || updatingSelection" @click="markSelectedRead">
        {{ t('markSelectedRead') }}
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

    <div v-else-if="count > 0 || filterTerm || unreadOnly" class="mail-toolbar">
      <strong class="mail-count" role="status">
        <template v-if="searching">{{ t('searching', { count: progress }) }}</template>
        <template v-else>{{ filterTerm ? t('matches', { count: filteringPage ? data.length : count }) : t('total', { count }) }}</template>
      </strong>
      <n-button v-if="showFilterInput && isMobile" ref="filterButton" class="filter-button"
        :aria-label="t('keywordQueryTip')" :aria-expanded="showMobileFilter"
        :type="showMobileFilter ? 'success' : 'default'" @click="toggleMobileFilter">
        <template #icon><n-icon :component="SearchOutlined" /></template>
      </n-button>
      <form v-if="showFilterInput && (!isMobile || showMobileFilter)" class="mail-toolbar-filter"
        @submit.prevent="searchAll()">
        <n-input ref="filterInput" v-model:value="localFilterKeyword"
          :input-props="{ 'aria-label': t('keywordQueryTip') }" :placeholder="t('keywordQueryTip')" clearable
          :maxlength="inbox ? 100 : undefined" @keydown.esc="clearFilter">
          <template #prefix><n-icon :component="SearchOutlined" /></template>
        </n-input>
        <n-button v-if="searching" type="warning" @click="cancelSearch">{{ t('stopSearch') }}</n-button>
        <n-button v-else-if="inbox" attr-type="submit" :disabled="!filterTerm || loading"
          :type="matchedIds ? 'success' : 'default'">{{ t('searchAll') }}</n-button>
      </form>
      <n-button v-if="inbox && enableMailReadStatus" class="unread-button" :aria-pressed="unreadOnly"
        :aria-label="t('unreadOnly')" :title="t('unreadOnly')" :disabled="searching || loading"
        :type="unreadOnly ? 'success' : 'default'" @click="toggleUnread">
        <template #icon><n-icon :component="MarkEmailUnreadOutlined" /></template>
        <span v-if="!isMobile">{{ t('unreadOnly') }}</span>
      </n-button>
      <n-button v-if="data.length" class="select-button" :disabled="loading || searching" @click="multiActionModeClick(true)">{{ t('multiAction') }}</n-button>
      <n-button type="primary" class="refresh-button" :aria-label="t('refresh')" :disabled="searching" @click="reloadInbox">
        <template #icon><n-icon :component="RefreshRound" /></template>
        <span v-if="!isMobile">{{ t('refresh') }}</span>
      </n-button>
      <n-pagination v-if="count > 20" :disabled="searching" v-model:page="page" v-model:page-size="pageSize" :item-count="count"
        :page-sizes="[20, 50, 100]" :simple="isMobile" :show-size-picker="!isMobile" />
    </div>
    <div v-if="(filterTerm || unreadOnly) && !data.length" class="nb-empty mail-empty">
      <n-icon size="48" :component="SearchOutlined" />
      <div class="nb-empty-title">{{ t(filteringPage ? 'noMatches' : 'noResults') }}</div>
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
            <n-button type="success" @click="backFirstPageAndRefresh()">{{ t('refreshInbox') }}</n-button>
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
            <div class="mail-list-scroll mail-list-flex">
              <MailList />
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
      <div v-else class="mail-list-scroll">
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
          <n-button type="success" @click="backFirstPageAndRefresh()">{{ t('refreshInbox') }}</n-button>
        </n-space>
      </div>
      <div v-else class="mail-list-scroll">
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
  margin: 0 0 16px;
  flex-wrap: wrap;
}

.zip-filename { overflow-wrap: anywhere; }
.mail-count { margin-right: auto; font-size: 16px; }
.mail-toolbar :deep(.n-input__input-el) { font-size: 16px; }
.mail-toolbar :deep(.n-button), .mail-toolbar :deep(.n-input) { min-height: 44px; }
.mail-toolbar-filter {
  display: flex;
  flex: 1 1 328px;
  min-width: 0;
  gap: var(--nb-gap);
}
.mail-toolbar-filter .n-input { min-width: 0; }
.mail-toolbar-filter .n-button { min-width: 112px; }
.mail-toolbar :deep(.n-button__content) { white-space: normal; line-height: 1.2; }
@media (min-width: 768px) {
  .mail-toolbar :is(.unread-button, .select-button, .refresh-button), .mail-toolbar-filter .n-button { width: 116px; padding: 0 6px; }
  .mail-selection .n-button { flex: 1 1 130px; max-width: 180px; }
  .mail-selection strong { margin-right: auto; }
}
.mail-list-scroll :deep(.n-list-item.mail-selected) { background-color: var(--nb-mint) !important; }
.mail-list-scroll :deep(.n-list-item:focus-visible) {
  outline: 3px solid #2457d6;
  outline-offset: -6px;
}

@media (max-width: 767px) {
  .mail-toolbar { gap: 10px; margin-bottom: 14px; }
  .mail-toolbar-filter { flex-basis: 100%; max-width: none; order: 1; }
  .mail-toolbar :is(.filter-button, .unread-button, .select-button, .refresh-button) {
    width: 56px;
    padding-inline: 4px !important;
  }
  .mail-toolbar .select-button :deep(.n-button__content) { white-space: normal; line-height: 1.1; }
  .mail-toolbar .filter-button, .mail-toolbar .refresh-button { font-size: 17px; }
  .mail-toolbar :deep(.n-pagination) { margin: 0 auto; order: 2; }
  .mail-toolbar :deep(.n-button) { padding: 0 10px; }
  .mail-selection { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mail-selection > strong, .mail-selection .mark-read { grid-column: 1 / -1; }
  .mail-toolbar:has(.unread-button) .mail-count { flex-basis: 100%; }
  .mail-toolbar:has(.unread-button) > .n-button { flex: 1; }
  .mail-toolbar-filter .n-button { max-width: 46%; min-width: 0; }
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

/* Both columns share a frame height. Scroll the list and message independently. */
.left.n-split {
  height: clamp(480px, calc(100dvh - 380px), 820px);
}
.mail-list-pane, .reader-pane {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.mail-list-pane { padding-right: 4px; }
.reader-pane { padding-left: 4px; }
.mail-list-pane .mail-list-flex, .reader-pane .mail-item {
  flex: 1 1 0;
  min-height: 0;
  max-height: 100%;
  box-shadow: none !important;
}
.mail-reader-card {
  display: flex;
  flex-direction: column;
  overflow: auto;
}

.mail-reader-card :deep(.n-card-content),
.mail-reader-card :deep(.n-card__content) {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.mail-reader-card :deep(.mail-content-renderer) {
  flex: 1 1 auto;
  min-height: 0;
  box-sizing: border-box;
}

.mail-reader-card :deep(.mail-content) {
  flex: 1 0 120px;
  min-height: 0;
  overflow-y: auto;
}

.mail-reader-card :deep(.mail-iframe) {
  min-height: 0;
}

.mail-mobile-reader { min-width: 0; }
.mail-list-scroll {
  overflow-y: auto;
  overflow-x: hidden;
  max-height: 100dvh;
  min-height: clamp(280px, 45vh, 480px);
  border: 2px solid var(--nb-line);
  border-radius: 16px;
  background: var(--nb-surface);
}
.mail-list-scroll :deep(.n-list) {
  background: transparent !important;
  border: none !important;
}
.mail-list-scroll :deep(.n-list-item) {
  padding: 12px 14px;
  border-radius: 0;
  height: auto;
  border-bottom: 1px solid var(--nb-divider) !important;
}
.mail-list-scroll :deep(.n-list-item.overlay) {
  background: #ffedb0;
  box-shadow: inset 5px 0 var(--nb-yellow);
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
