<script setup>
import { computed, ref, h, onMounted, watch } from 'vue';
import { vTabNavigation } from '@/utils/tab-navigation'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router';
import { AddRound, ViewListOutlined } from '@vicons/material'
import { NBadge, NPopconfirm, NButton, NDropdown } from 'naive-ui'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getRouterPathWithLang, utcToLocalDate } from '../../utils'
import { useElementSize, useMediaQuery } from '@vueuse/core'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'

import Login from '../common/Login.vue';
import QuickAddress from './QuickAddress.vue';

const { jwt, openSettings, loading, useUTCDate } = useGlobalState()
const message = useMessage()
const router = useRouter()

const { locale, t } = useScopedI18n('views.user.AddressManagement')
const { t: credentialT } = useScopedI18n('components.AddressCredentialModal')

const data = ref([])
const count = ref(0)
const page = ref(1)
const pageSize = ref(20)
const addressQuery = ref('')
const activeQuery = ref('')
const showTranferAddress = ref(false)
const currentAddress = ref("")
const currentAddressId = ref(0)
const targetUserEmail = ref('')
const showAddressCredential = ref(false)
const panel = ref(null)
const { width } = useElementSize(panel)
const narrowScreen = useMediaQuery('(max-width: 900px)')
const useCards = computed(() => narrowScreen.value || width.value < 840)
const unlinkTarget = ref(null)
const addressTab = ref('address')
const hasLoaded = ref(false)
const currentAddressCredential = ref('')
const credentialAddress = ref('')

const showCredential = async (row) => {
    try {
        const { jwt: addressCredential } = await api.fetch(`/user_api/bind_address_jwt/${row.id}`)
        currentAddressCredential.value = addressCredential
        credentialAddress.value = row.name
        showAddressCredential.value = true
    } catch (error) {
        message.error(error.message || "error")
    }
}

const changeMailAddress = async (address_id) => {
    try {
        const res = await api.fetch(`/user_api/bind_address_jwt/${address_id}`);
        if (!res.jwt) {
            message.error("jwt not found");
            return;
        }
        jwt.value = res.jwt;
        await router.push(getRouterPathWithLang("/", locale.value))
        location.reload();
    } catch (error) {
        console.log(error)
        message.error(error.message || "error");
    }
}

const unbindAddress = async (address_id) => {
    try {
        const res = await api.fetch(`/user_api/unbind_address`, {
            method: 'POST',
            body: JSON.stringify({ address_id })
        });
        message.success(t('unbindAddress') + " " + t('success'));
        if (page.value === 1) {
            await fetchData();
        } else {
            page.value = 1;
        }
    } catch (error) {
        console.log(error)
        message.error(error.message || "error");
    }
}

const transferAddress = async () => {
    if (!targetUserEmail.value) {
        message.error("targetUserEmail is required");
        return;
    }
    if (!currentAddressId.value) {
        message.error("currentAddressId is required");
        return;
    }
    try {
        const res = await api.fetch(`/user_api/transfer_address`, {
            method: 'POST',
            body: JSON.stringify({
                address_id: currentAddressId.value,
                target_user_email: targetUserEmail.value
            })
        });
        message.success(t('transferAddress') + " " + t('success'));
        if (page.value === 1) {
            await fetchData();
        } else {
            page.value = 1;
        }
        showTranferAddress.value = false;
        currentAddressId.value = 0;
        currentAddress.value = "";
        targetUserEmail.value = "";
    } catch (error) {
        console.log(error)
        message.error(error.message || "error");
    }
}

const fetchData = async () => {
    try {
        const params = new URLSearchParams({
            limit: String(pageSize.value),
            offset: String((page.value - 1) * pageSize.value),
        });
        if (activeQuery.value) params.set('query', activeQuery.value);
        const { results, count: addressCount } = await api.fetch(
            `/user_api/bind_address?${params.toString()}`
        );
        data.value = results;
        if (page.value === 1) {
            count.value = addressCount;
        }
        hasLoaded.value = true;
    } catch (error) {
        console.log(error)
        message.error(error.message || "error");
    }
}

const searchData = () => {
    const query = addressQuery.value.trim();
    if (query.length > 100 || /[%_]/.test(query)) {
        message.error(t('invalidQuery'));
        return;
    }
    addressQuery.value = query;
    activeQuery.value = addressQuery.value;
    if (page.value === 1) {
        fetchData();
    } else {
        page.value = 1;
    }
}

const onAddressAction = (key, row) => {
    if (key === 'credential') return showCredential(row)
    if (key === 'unbind') unlinkTarget.value = row
    if (key === 'transfer') {
        currentAddressId.value = row.id
        currentAddress.value = row.name
        targetUserEmail.value = ''
        showTranferAddress.value = true
    }
}

// Both layouts use the same actions and confirmation flows.
const AddressActions = ({ row }) => h('div', { class: 'address-actions' }, [
    h(NPopconfirm, { onPositiveClick: () => changeMailAddress(row.id) }, {
        trigger: () => h(NButton, { type: 'primary' }, { default: () => t('openMailbox') }),
        default: () => t('openMailbox') + '?'
    }),
    h(NDropdown, {
        trigger: 'click',
        placement: 'bottom-end',
        options: [
            { key: 'credential', label: credentialT(openSettings.value.addressPasswordLoginOnly ? 'sessionToken' : 'addressCredential') },
            { key: 'transfer', label: t('transferAddress') },
            { key: 'unbind', label: () => h('span', { class: 'address-unbind' }, t('unbindAddress')) },
        ],
        onSelect: key => onAddressAction(key, row),
    }, {
        default: () => h(NButton, { 'aria-haspopup': 'menu' }, { default: () => t('more') }),
    }),
])
AddressActions.props = ['row']

const onQuickCreated = async () => {
    // show the new address at the top of the unfiltered first page
    addressQuery.value = ''
    activeQuery.value = ''
    if (page.value === 1) {
        await fetchData()
    } else {
        page.value = 1
    }
}

const columns = computed(() => [
    {
        title: t('emailAddress'),
        key: "name",
        className: 'address-name'
    },
    {
        title: t('mail_count'),
        key: "mail_count",
        align: "center",
        width: locale.value === 'zh' ? 84 : 106,
        render(row) {
            return h(NBadge, {
                value: row.mail_count,
                'show-zero': true,
                max: 99,
                type: "success"
            })
        }
    },
    {
        title: t('send_count'),
        key: "send_count",
        align: "center",
        width: locale.value === 'zh' ? 84 : 106,
        render(row) {
            return h(NBadge, {
                value: row.send_count,
                'show-zero': true,
                max: 99,
                type: "info"
            })
        }
    },
    ...(openSettings.value.enableAddressExpiry ? [{
        title: t('expires_at'),
        key: "expires_at",
        width: 158,
        render(row) {
            return row.expires_at ? utcToLocalDate(row.expires_at, useUTCDate.value) : t('neverExpires');
        }
    }] : []),
    {
        title: t('actions'),
        key: 'actions',
        align: 'center',
        width: locale.value === 'zh' ? 244 : 316,
        render: row => h(AddressActions, { row })
    }
])

onMounted(async () => {
    await fetchData()
})

watch([page, pageSize], async () => {
    await fetchData();
})
</script>

<template>
    <div ref="panel" class="address-management" :class="{ compact: useCards }">
        <n-modal :show="!!unlinkTarget" preset="dialog" :title="t('unbindAddress')" type="warning"
            :positive-text="t('unbindAddress')" :negative-text="t('cancel')"
            @positive-click="unbindAddress(unlinkTarget.id)" @update:show="visible => { if (!visible) unlinkTarget = null }">
            <b class="address-card-name">{{ unlinkTarget?.name }}</b>
            <p>{{ t(openSettings.addressPasswordLoginOnly ? 'unbindPasswordTip' : 'unbindAddressTip') }}</p>
        </n-modal>
        <AddressCredentialModal v-model:show="showAddressCredential" :address="credentialAddress"
            :jwt="currentAddressCredential" />
        <n-modal v-model:show="showTranferAddress" preset="dialog" :title="t('transferAddress')">
            <div class="transfer-address">
                <p>{{ t("transferAddressTip") }}</p>
                <p>{{ t('transferAddress') + ": " + currentAddress }}</p>
                <n-input v-model:value="targetUserEmail" :placeholder="t('targetUserEmail')" />
            </div>
            <template #action>
                <n-button :loading="loading" @click="transferAddress" size="small" tertiary type="error">
                    {{ t('transferAddress') }}
                </n-button>
            </template>
        </n-modal>
        <n-tabs v-tab-navigation v-model:value="addressTab" type="segment" class="address-tabs" :class="{ adding: addressTab === 'create_or_bind' }">
            <template #prefix>
                <h1 class="address-title">{{ t('title') }}</h1>
            </template>
            <n-tab-pane name="address">
                <template #tab><n-icon :component="ViewListOutlined" aria-hidden="true" />{{ t('address') }}</template>
                <QuickAddress v-if="openSettings.enableUserCreateEmail" :compact="useCards"
                    @created="onQuickCreated" @open="changeMailAddress" />
                <div class="address-toolbar">
                    <form class="address-query" @submit.prevent="searchData">
                        <n-input v-model:value="addressQuery" data-testid="user-address-search" clearable
                            :input-props="{ 'aria-label': t('addressQueryTip') }" :placeholder="t('addressQueryTip')" />
                        <n-button attr-type="submit">{{ t('query') }}</n-button>
                    </form>
                    <n-pagination v-if="count > 0" v-model:page="page" v-model:page-size="pageSize" :item-count="count"
                        :page-sizes="[20, 50, 100]" :simple="useCards" :show-size-picker="!useCards" :page-slot="5">
                        <template #prefix="{ itemCount }">
                            {{ t('itemCount') }}: {{ itemCount }}
                        </template>
                    </n-pagination>
                </div>
                <n-empty v-if="data.length === 0" class="address-empty" size="large"
                    :description="hasLoaded ? t(activeQuery ? 'emptySearch' : 'emptyAddress') : undefined">
                    <template v-if="hasLoaded && !activeQuery" #extra>
                        <n-button @click="addressTab = 'create_or_bind'">
                            {{ t('create_or_bind') }}
                        </n-button>
                    </template>
                </n-empty>
                <ul v-else-if="useCards" class="address-cards">
                    <li v-for="row in data" :key="row.id" class="address-card">
                        <div class="address-card-name">{{ row.name }}</div>
                        <div class="address-card-meta">
                            <span>{{ t('mail_count') }} <b>{{ row.mail_count }}</b></span>
                            <span>{{ t('send_count') }} <b>{{ row.send_count }}</b></span>
                            <span v-if="openSettings.enableAddressExpiry">
                                {{ t('expires_at') }}
                                <b>{{ row.expires_at ? utcToLocalDate(row.expires_at, useUTCDate) : t('neverExpires') }}</b>
                            </span>
                        </div>
                        <AddressActions :row="row" />
                    </li>
                </ul>
                <n-data-table v-else :columns="columns" :data="data" table-layout="fixed"
                    :bordered="false" embedded />
            </n-tab-pane>
            <n-tab-pane name="create_or_bind">
                <template #tab><n-icon :component="AddRound" aria-hidden="true" />{{ t('create_or_bind') }}</template>
                <Login guided />
            </n-tab-pane>
        </n-tabs>
    </div>
</template>

<style scoped>
.address-management {
    --panel-gap: 16px;
    min-width: 0;
}
.address-title {
    margin: 0;
    font-size: clamp(24px, 2.2vw, 32px);
    font-weight: 900;
    line-height: 1.35;
    letter-spacing: -.035em;
    text-align: left;
}
.address-title::after {
    content: '';
    display: inline-block;
    width: .64em;
    height: .64em;
    margin-left: 8px;
    background: var(--nb-pink);
    clip-path: polygon(50% 0, 62% 34%, 100% 50%, 62% 63%, 50% 100%, 36% 63%, 0 50%, 36% 34%);
    vertical-align: top;
}
.address-tabs > :deep(.n-tabs-nav) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--nb-gap);
}
.address-tabs > :deep(.n-tabs-nav .n-tabs-nav__prefix) { padding: 0; min-width: 0; }
.address-tabs > :deep(.n-tabs-nav .n-tabs-rail) {
    width: min(100%, 340px);
    min-width: 0 !important;
    flex: none;
    padding: 0 !important;
    gap: 0 !important;
    border-radius: 12px;
    border: 2px solid var(--nb-line);
    background: var(--nb-surface) !important;
    overflow: hidden;
    position: relative;
}
.address-tabs > :deep(.n-tabs-nav .n-tabs-tab) {
    border: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    white-space: normal;
    text-align: center;
    line-height: 1.2;
    padding: 0 6px;
    height: var(--nb-control-height);
    background: transparent !important;
}
.address-tabs > :deep(.n-tabs-nav .n-tabs-tab__label) {
    display: flex;
    gap: 6px;
    align-items: center;
}
.address-tabs > :deep(.n-tabs-nav .n-icon) { font-size: 20px; flex: none; }
.address-tabs > :deep(.n-tabs-nav .n-tabs-tab-wrapper + .n-tabs-tab-wrapper) {
    position: relative;
    box-shadow: inset 2px 0 var(--nb-line);
}
.address-tabs > :deep(.n-tabs-nav .n-tabs-rail)::before {
    content: '';
    position: absolute;
    inset: 0 50% 0 0;
    background: var(--nb-yellow);
}
.address-tabs.adding > :deep(.n-tabs-nav .n-tabs-rail)::before { transform: translateX(100%); }
@media (prefers-reduced-motion: no-preference) {
    .address-tabs > :deep(.n-tabs-nav .n-tabs-rail)::before {
        transition: transform 230ms cubic-bezier(.2,.8,.25,1);
    }
}
.address-tabs > :deep(.n-tab-pane) { padding-top: var(--panel-gap); }
.compact .address-tabs > :deep(.n-tabs-nav) { flex-wrap: wrap; }
@media (max-width: 600px) {
    .address-tabs > :deep(.n-tabs-nav .n-tabs-rail) { width: 100%; }
}
.address-toolbar, .address-query {
    display: flex;
    gap: var(--nb-gap);
    align-items: center;
    min-width: 0;
}
.address-toolbar {
    flex-wrap: wrap;
    margin-bottom: var(--panel-gap);
}
.address-query { flex: 1 1 310px; }
.address-query .n-input { min-width: 0; }
.address-query .n-button { min-width: 108px; }
.compact .address-toolbar, .compact .address-query {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
}
.compact .n-pagination { justify-content: center; }
.address-management :deep(th) { white-space: nowrap; }
.address-management :deep(.address-name), .transfer-address { overflow-wrap: anywhere; }
.address-empty { padding: 48px 12px; }
.address-cards {
    display: grid;
    gap: var(--panel-gap);
    margin: 0;
    padding: 0;
    list-style: none;
}
.address-card {
    min-width: 0;
    padding: 14px;
    text-align: left;
    background: var(--nb-surface);
    border: 2px solid var(--nb-line);
    border-radius: 14px;
    box-shadow: var(--nb-shadow-sm);
}
.address-card-name {
    font-size: 16px;
    font-weight: 800;
    overflow-wrap: anywhere;
}
.address-card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    margin: 10px 0 14px;
}
.address-card-meta > span:first-child,
.address-card-meta > span:nth-child(2) {
    background: var(--nb-soft-mint);
    padding: 2px 8px;
    border-radius: 6px;
}
.address-card-meta > span:nth-child(2) { background: var(--nb-soft-blue); }
.address-card-meta > span:last-child { align-self: center; }
.address-management :deep(.address-actions) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--nb-gap);
}
.address-management :deep(.address-actions .n-button) {
    width: 100%;
    min-width: 0;
    padding-inline: 6px;
    white-space: normal;
    line-height: 1.15;
}
:global(.address-unbind) {
    display: block;
    border-radius: 6px;
    font-weight: 700;
    line-height: 1.5;
    padding: 4px 8px;
    background: var(--nb-soft-pink) !important;
    color: #8a153d !important;
}
</style>
