<script setup>
import { ref, h, onMounted, watch, computed } from 'vue';
import { useElementSize } from '@vueuse/core'
import { NButton, NDropdown, NIcon, useMessage } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { hashPassword, utcToLocalDate } from '../../utils'
import { ArrowDownwardRound, ArrowUpwardRound, EmailOutlined, MoreHorizRound, SearchRound, SendOutlined } from '@vicons/material'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'

const {
    loading, adminTab, openSettings,
    adminMailTabAddress, adminSendBoxTabAddress,
    useUTCDate
} = useGlobalState()
const message = useMessage()

const { t } = useScopedI18n('views.admin.Account')
const list = ref(null)
const { width } = useElementSize(list)
const cards = computed(() => width.value < (openSettings.value.enableAddressExpiry ? 970 : 890))

const showEmailCredential = ref(false)
const curEmailCredential = ref("")
const curEmailAddress = ref("")
const curDeleteAddressId = ref(0);
const curClearInboxAddressId = ref(0);
const curClearSentItemsAddressId = ref(0);
const showResetPassword = ref(false);
const curResetPasswordAddressId = ref(0);
const newPassword = ref('');

// Multi-action mode state
const checkedRowKeys = ref([]);
const showMultiActionModal = ref(false);
const multiActionProgress = ref({ percentage: 0, tip: '0/0' });
const multiActionTitle = ref('');

const selectedCount = computed(() => checkedRowKeys.value.length);
const showMultiActionBar = computed(() => checkedRowKeys.value.length > 0);

const addressQuery = ref("")
const sortBy = ref("")
const sortOrder = ref("")

const data = ref([])
const count = ref(0)
const page = ref(1)
const pageSize = ref(20)
const showDeleteAccount = ref(false)
const showClearInbox = ref(false)
const showClearSentItems = ref(false)

const showCredential = async (row) => {
    try {
        curEmailAddress.value = row.name
        curEmailCredential.value = await api.adminShowAddressCredential(row.id)
        showEmailCredential.value = true
    } catch (error) {
        message.error(error.message || "error");
        showEmailCredential.value = false
        curEmailCredential.value = ""
        curEmailAddress.value = ""
    }
}

const deleteEmail = async () => {
    try {
        await api.adminDeleteAddress(curDeleteAddressId.value)
        message.success(t("success"));
        await fetchData()
    } catch (error) {
        message.error(error.message || "error");
    } finally {
        showDeleteAccount.value = false
    }
}

const clearInbox = async () => {
    try {
        await api.fetch(`/admin/clear_inbox/${curClearInboxAddressId.value}`, {
            method: 'DELETE'
        });
        message.success(t("success"));
        await fetchData()
    } catch (error) {
        message.error(error.message || "error");
    } finally {
        showClearInbox.value = false
    }
}

const clearSentItems = async () => {
    try {
        await api.fetch(`/admin/clear_sent_items/${curClearSentItemsAddressId.value}`, {
            method: 'DELETE'
        });
        message.success(t("success"));
        await fetchData()
    } catch (error) {
        message.error(error.message || "error");
    } finally {
        showClearSentItems.value = false
    }
}

const resetPassword = async () => {
    const normalizedPassword = newPassword.value.trim()
    if (!normalizedPassword) {
        message.error(t("newPassword"));
        return;
    }
    try {
        await api.fetch(`/admin/address/${curResetPasswordAddressId.value}/reset_password`, {
            method: 'POST',
            body: JSON.stringify({
                password: await hashPassword(normalizedPassword)
            })
        });
        message.success(t("passwordResetSuccess"));
        newPassword.value = '';
        showResetPassword.value = false;
    } catch (error) {
        message.error(error.message || "error");
    }
}

// Multi-action mode functions
const multiActionSelectAll = () => {
    checkedRowKeys.value = data.value.map(item => item.id);
}

const multiActionUnselectAll = () => {
    checkedRowKeys.value = [];
}

// 通用批量操作函数
const executeBatchOperation = async ({
    shouldSkip = () => false,
    apiCall,
    title,
    operationName = 'operation'
}) => {
    try {
        loading.value = true;
        const selectedAddresses = data.value.filter((item) =>
            checkedRowKeys.value.includes(item.id)
        );

        if (selectedAddresses.length === 0) {
            message.error(t('pleaseSelectAddress'));
            return;
        }

        const failedIds = [];
        const totalCount = selectedAddresses.length;

        multiActionProgress.value = {
            percentage: 0,
            tip: `0/${totalCount}`
        };
        multiActionTitle.value = title;
        showMultiActionModal.value = true;

        for (const [index, address] of selectedAddresses.entries()) {
            try {
                if (!shouldSkip(address)) {
                    await apiCall(address.id);
                }
            } catch (error) {
                console.error(`${operationName} failed for address ${address.id}:`, error);
                failedIds.push(address.id);
            }
            multiActionProgress.value = {
                percentage: Math.floor((index + 1) / totalCount * 100),
                tip: `${index + 1}/${totalCount}`
            };
        }

        await fetchData();
        checkedRowKeys.value = failedIds;
        message.success(t("success"));
    } catch (error) {
        message.error(error.message || "error");
    } finally {
        loading.value = false;
    }
}

const multiActionDeleteAccounts = async () => {
    await executeBatchOperation({
        apiCall: (id) => api.adminDeleteAddress(id),
        title: t('multiDelete') + ' ' + t('success'),
        operationName: 'Delete'
    });
}

const multiActionClearInbox = async () => {
    await executeBatchOperation({
        shouldSkip: (address) => address.mail_count <= 0,
        apiCall: (id) => api.fetch(`/admin/clear_inbox/${id}`, {
            method: 'DELETE'
        }),
        title: t('multiClearInbox') + ' ' + t('success'),
        operationName: 'ClearInbox'
    });
}

const multiActionClearSentItems = async () => {
    await executeBatchOperation({
        shouldSkip: (address) => address.send_count <= 0,
        apiCall: (id) => api.fetch(`/admin/clear_sent_items/${id}`, {
            method: 'DELETE'
        }),
        title: t('multiClearSentItems') + ' ' + t('success'),
        operationName: 'ClearSentItems'
    });
}

const fetchData = async () => {
    try {
        addressQuery.value = addressQuery.value.trim()
        const { results, count: addressCount } = await api.fetch(
            `/admin/address`
            + `?limit=${pageSize.value}`
            + `&offset=${(page.value - 1) * pageSize.value}`
            + (addressQuery.value ? `&query=${encodeURIComponent(addressQuery.value)}` : "")
            + (sortBy.value ? `&sort_by=${sortBy.value}` : "")
            + (sortOrder.value ? `&sort_order=${sortOrder.value}` : "")
        );
        data.value = results;
        // Batch actions apply only to the addresses visible on this page.
        checkedRowKeys.value = checkedRowKeys.value.filter(id => results.some(row => row.id === id))
        if (page.value === 1 || addressCount > 0) {
            count.value = addressCount ?? 0;
        }
    } catch (error) {
        console.error(error);
        message.error(error.message || "error");
    }
}

const searchData = () => {
    if (page.value === 1) {
        fetchData();
    } else {
        page.value = 1;
    }
}

const handleSorterChange = (sorter) => {
    sortBy.value = sorter.columnKey || "";
    sortOrder.value = sorter.order || "";
    if (page.value === 1) {
        fetchData();
    } else {
        page.value = 1;
    }
}

const openMailbox = (row, sent) => {
    if (sent) adminSendBoxTabAddress.value = row.name
    else adminMailTabAddress.value = row.name
    adminTab.value = sent ? 'sendBox' : 'mails'
    window.scrollTo({ top: 0, behavior: 'instant' })
}

const MailCount = ({ row, sent }) => {
    const value = sent ? row.send_count : row.mail_count
    const label = t(sent ? 'viewSendBox' : 'viewMails')
    return h(NButton, {
        class: ['row-action', sent ? 'sent' : 'received'],
        title: label,
        'aria-label': `${label} (${value})`,
        disabled: !value,
        onClick: () => openMailbox(row, sent),
    }, {
        icon: () => h(NIcon, { component: sent ? SendOutlined : EmailOutlined }),
        default: () => String(value),
    })
}

const Source = ({ row }) => {
    const val = row.source_meta
    if (!val) return '—'
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(val) || (val.includes(':') && /^[0-9a-fA-F:]+$/.test(val))) {
        return h('a', { href: `https://ip.im/${val}`, target: '_blank', rel: 'noopener noreferrer' }, val)
    }
    return val
}

const RowMenu = ({ row }) => {
    return h(NDropdown, {
        trigger: 'click',
        options: [
            {
                label: t('showCredential'),
                key: 'credential',
                props: {
                    onClick: () => showCredential(row)
                }
            },
            {
                label: t('viewMails'),
                key: 'mails',
                show: row.mail_count > 0,
                props: {
                    onClick: () => {
                        openMailbox(row, false)
                    }
                }
            },
            {
                label: t('viewSendBox'),
                key: 'sendBox',
                show: row.send_count > 0,
                props: {
                    onClick: () => {
                        openMailbox(row, true)
                    }
                }
            },
            {
                label: t('clearInbox'),
                key: 'clearInbox',
                show: row.mail_count > 0,
                props: {
                    onClick: () => {
                        curClearInboxAddressId.value = row.id;
                        showClearInbox.value = true;
                    }
                }
            },
            {
                label: t('clearSentItems'),
                key: 'clearSentItems',
                show: row.send_count > 0,
                props: {
                    onClick: () => {
                        curClearSentItemsAddressId.value = row.id;
                        showClearSentItems.value = true;
                    }
                }
            },
            {
                label: t('resetPassword'),
                key: 'resetPassword',
                show: openSettings.value?.enableAddressPassword,
                props: {
                    onClick: () => {
                        curResetPasswordAddressId.value = row.id;
                        showResetPassword.value = true;
                    }
                }
            },
            {
                label: t('delete'),
                key: 'delete',
                props: {
                    onClick: () => {
                        curDeleteAddressId.value = row.id;
                        showDeleteAccount.value = true;
                    }
                }
            }
        ]
    }, {
        default: () => h(NButton, {
            class: 'row-action more', title: t('actions'), 'aria-label': t('actions'),
        }, { icon: () => h(NIcon, { component: MoreHorizRound }) })
    })
}

const EmailName = ({ name }) => {
    const split = name.indexOf('@') + 1
    return [name.slice(0, split), h('wbr'), name.slice(split)]
}

const dateValue = (row, key) => key === 'expires_at' && !row[key] ? t('neverExpires') : utcToLocalDate(row[key], useUTCDate.value)
const dates = computed(() => ['created_at', 'updated_at', ...(openSettings.value.enableAddressExpiry ? ['expires_at'] : [])])
const sortable = (key, title) => ({
    key, title, sorter: true, sortOrder: sortBy.value === key ? sortOrder.value : false,
})
const columns = computed(() => [
    { type: 'selection', width: 40 },
    { ...sortable('id', 'ID'), width: 68 },
    {
        ...sortable('name', t('emailAddress')), className: 'email-cell',
        render: row => h(EmailName, { name: row.name }),
    },
    ...dates.value.map(key => ({
        ...(key === 'expires_at' ? { key, title: t(key) } : sortable(key, t(key))),
        width: 104,
        render: row => dateValue(row, key),
    })),
    { ...sortable('source_meta', t('source_meta')), width: '14%', render: row => h(Source, { row }) },
    ...['mail_count', 'send_count'].map(key => ({
        ...sortable(key, t(key)), width: 98, align: 'center',
        render: row => h(MailCount, { row, sent: key === 'send_count' }),
    })),
    { key: 'actions', title: t('actions'), width: 92, align: 'center', render: row => h(RowMenu, { row }) },
])
const sortOptions = computed(() => columns.value.filter(col => col.sorter)
    .map(col => ({ label: col.title, value: col.key })))

watch([page, pageSize], async () => {
    await fetchData()
})

onMounted(async () => {
    await fetchData()
})
</script>

<template>
    <div ref="list" class="accounts" :class="{ compact: cards }">
        <AddressCredentialModal v-model:show="showEmailCredential" :address="curEmailAddress"
            :jwt="curEmailCredential" />
        <n-modal v-model:show="showDeleteAccount" preset="dialog" :title="t('deleteMailbox')">
            <p>{{ t('deleteTip') }}</p>
            <template #action>
                <n-button :loading="loading" @click="deleteEmail" size="small" tertiary type="error">
                    {{ t('deleteMailbox') }}
                </n-button>
            </template>
        </n-modal>
        <n-modal v-model:show="showClearInbox" preset="dialog" :title="t('clearInbox')">
            <p>{{ t('clearInboxTip') }}</p>
            <template #action>
                <n-button :loading="loading" @click="clearInbox" size="small" tertiary type="error">
                    {{ t('clearInbox') }}
                </n-button>
            </template>
        </n-modal>
        <n-modal v-model:show="showClearSentItems" preset="dialog" :title="t('clearSentItems')">
            <p>{{ t('clearSentItemsTip') }}</p>
            <template #action>
                <n-button :loading="loading" @click="clearSentItems" size="small" tertiary type="error">
                    {{ t('clearSentItems') }}
                </n-button>
            </template>
        </n-modal>

        <n-modal v-model:show="showResetPassword" preset="dialog" :title="t('resetPassword')">
            <n-form-item :label="t('newPassword')">
                <n-input v-model:value="newPassword" type="password" placeholder="" show-password-on="click"
                    @keyup.enter="resetPassword" />
            </n-form-item>
            <template #action>
                <n-button :loading="loading" @click="resetPassword" size="small" tertiary type="info">
                    {{ t('resetPassword') }}
                </n-button>
            </template>
        </n-modal>
        <div class="account-tools">
            <n-input-group class="query-bar">
                <n-input v-model:value="addressQuery" clearable :placeholder="t(width < 500 ? 'search' : 'addressQueryTip')"
                    :input-props="{ 'aria-label': t('emailAddress') }" @keydown.enter="searchData">
                    <template #prefix><n-icon :component="SearchRound" /></template>
                </n-input>
                <n-button @click="searchData" type="primary">{{ t('query') }}</n-button>
            </n-input-group>
            <div class="account-paging">
                <strong role="status">{{ t('itemCount') }} <b>{{ count }}</b></strong>
                <n-pagination v-model:page="page" v-model:page-size="pageSize" :item-count="count"
                    :page-sizes="[20, 50, 100]" :page-slot="5" :simple="width < 660" :show-size-picker="width >= 660" />
            </div>
        </div>
        <div v-if="cards && data.length" class="card-tools">
            <n-checkbox :checked="data.every(row => checkedRowKeys.includes(row.id))"
                :indeterminate="selectedCount > 0 && selectedCount < data.length"
                @update:checked="value => value ? multiActionSelectAll() : multiActionUnselectAll()">
                {{ t('selectAll') }}
            </n-checkbox>
            <n-select :value="sortBy || null" :options="sortOptions" :placeholder="t('sort')" clearable
                @update:value="key => handleSorterChange({ columnKey: key, order: key ? sortOrder || 'descend' : '' })" />
            <n-button :disabled="!sortBy" :aria-label="t('reverseOrder')"
                @click="handleSorterChange({ columnKey: sortBy, order: sortOrder === 'ascend' ? 'descend' : 'ascend' })">
                <template #icon><n-icon :component="sortOrder === 'ascend' ? ArrowUpwardRound : ArrowDownwardRound" /></template>
            </n-button>
        </div>

        <div v-if="showMultiActionBar" class="batch-tools">
            <n-button v-if="!cards" @click="multiActionSelectAll" tertiary>
                {{ t('selectAll') }}
            </n-button>
            <n-button v-if="!cards" @click="multiActionUnselectAll" tertiary>
                {{ t('unselectAll') }}
            </n-button>
            <n-popconfirm @positive-click="multiActionDeleteAccounts">
                <template #trigger>
                    <n-button tertiary type="error">{{ t('multiDelete') }}</n-button>
                </template>
                {{ t('multiDeleteTip') }}
            </n-popconfirm>
            <n-popconfirm @positive-click="multiActionClearInbox">
                <template #trigger>
                    <n-button tertiary type="warning">{{ t('multiClearInbox') }}</n-button>
                </template>
                {{ t('multiClearInboxTip') }}
            </n-popconfirm>
            <n-popconfirm @positive-click="multiActionClearSentItems">
                <template #trigger>
                    <n-button tertiary type="warning">{{ t('multiClearSentItems') }}</n-button>
                </template>
                {{ t('multiClearSentItemsTip') }}
            </n-popconfirm>
            <n-tag type="info">
                {{ t('selectedItems') }}: {{ selectedCount }}
            </n-tag>
        </div>
        <n-data-table v-if="!cards" v-model:checked-row-keys="checkedRowKeys" :columns="columns" :data="data"
            :bordered="false" :row-key="row => row.id" remote @update:sorter="handleSorterChange" embedded />
        <n-checkbox-group v-else-if="data.length" v-model:value="checkedRowKeys" class="account-cards">
            <article v-for="row in data" :key="row.id" class="account-card">
                <div class="card-address">
                    <n-checkbox :value="row.id"><strong><EmailName :name="row.name" /></strong></n-checkbox>
                    <small>#{{ row.id }}</small>
                </div>
                <dl>
                    <template v-for="key in dates" :key="key">
                        <dt>{{ t(key) }}</dt><dd>{{ dateValue(row, key) }}</dd>
                    </template>
                    <dt>{{ t('source_meta') }}</dt><dd><Source :row="row" /></dd>
                </dl>
                <div class="card-actions">
                    <MailCount :row="row" :sent="false" />
                    <MailCount :row="row" :sent="true" />
                    <RowMenu :row="row" />
                </div>
            </article>
        </n-checkbox-group>
        <n-empty v-else />
        <div v-if="width < 660 && count > 20" class="card-paging">
            <n-select :value="pageSize" :aria-label="t('pageSize')"
                :options="[20, 50, 100].map(value => ({ value, label: t('perPage', { value }) }))"
                @update:value="value => { pageSize = value; page = 1 }" />
            <n-pagination v-if="count > pageSize" v-model:page="page" :page-size="pageSize" :item-count="count"
                simple @update:page="list?.scrollIntoView({ block: 'start' })" />
        </div>

        <!-- Multi-action progress modal -->
        <n-modal v-model:show="showMultiActionModal" preset="dialog" :title="multiActionTitle" negative-text="OK">
            <n-space justify="center">
                <n-progress type="circle" status="info" :percentage="multiActionProgress.percentage">
                    <span style="text-align: center">
                        {{ multiActionProgress.tip }}
                    </span>
                </n-progress>
            </n-space>
        </n-modal>

    </div>
</template>

<style scoped>
.account-tools, .account-paging, .card-tools, .card-address {
    display: flex;
    align-items: center;
    gap: 12px;
}
.account-tools {
    gap: 14px 20px;
    margin-bottom: 16px;
    flex-wrap: wrap;
    justify-content: space-between;
}
.account-tools .query-bar { flex: 1 1 300px; }
.account-paging { justify-content: space-between; flex-wrap: wrap; }
.account-paging strong { white-space: nowrap; }
.account-paging b { padding: 4px 8px; border-radius: 6px; background: var(--nb-mint); }
.compact .account-tools > * { flex-basis: 100%; max-width: none; }
.accounts { overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
.accounts :deep(.n-data-table) { table-layout: fixed; }
.accounts :deep(.n-data-table-table) { table-layout: fixed !important; }
.accounts :deep(.n-data-table td), .accounts :deep(.n-data-table th) {
    padding: 10px 8px;
    line-height: 1.45;
    white-space: normal;
    word-break: normal;
}
.accounts :deep(.n-data-table td) { font-size: 13px; }
.accounts :deep(td.email-cell) { font-size: 14px; font-weight: 700; }
.accounts :deep(a) { color: #214ab6; text-underline-offset: 3px; }
.accounts :deep(.row-action) {
    width: 74px;
    max-width: 100%;
    padding: 0 4px;
    font-variant-numeric: tabular-nums;
    border: 1.5px solid #bcb9ae !important;
    border-radius: 9px !important;
}
.accounts :deep(.received:not([disabled])) { background-color: var(--nb-soft-mint) !important; border-color: #296455 !important; }
.accounts :deep(.sent:not([disabled])) { background-color: var(--nb-soft-blue) !important; border-color: #466297 !important; }
.accounts :deep(.row-action:not([disabled]):hover) { border-color: var(--nb-line) !important; background-color: var(--nb-yellow) !important; }
.batch-tools {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
    align-items: stretch;
    gap: 8px;
    margin-bottom: 14px;
}
.batch-tools :deep(.n-button__content) { white-space: normal; line-height: 1.2; }
.batch-tools .n-tag { justify-content: center; }
.card-paging { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.card-paging .n-select { width: 106px; }
.card-tools { margin-bottom: 14px; gap: 8px; }
.card-tools > :first-child { margin-right: auto; flex: 0 1 auto; max-width: 45%; overflow-wrap: anywhere; }
.card-tools .n-select { flex: 1 0 102px; max-width: min(50%, 220px); min-width: 0; }
.account-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); gap: 14px; }
.account-card {
    display: flex;
    flex-direction: column;
    min-width: 0;
    background: white;
    border: 2px solid;
    border-radius: 14px;
    padding: 14px;
}
.card-address { gap: 8px; align-items: center; line-height: 1.4; }
.card-address :deep(.n-checkbox) { min-width: 0; }
.card-address :deep(.n-checkbox__label) { min-width: 0; white-space: normal; }
.card-address strong { font-size: 15px; }
.card-address small { flex-shrink: 0; color: #585650; margin-left: auto; }
dl { display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; font-size: 13px; }
dt { color: #585650; }
dd { margin: 0; text-align: right; }
.card-actions { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: auto; }
.card-actions :deep(.row-action) { width: 100%; }
</style>
