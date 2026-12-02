<script setup>
import { computed, ref, h, onMounted, watch } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router';
import { NBadge, NPopconfirm, NButton } from 'naive-ui'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getRouterPathWithLang, utcToLocalDate } from '../../utils'
import { useIsMobile } from '../../utils/composables'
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
const isMobile = useIsMobile()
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

// Shared by the desktop table and the mobile cards.
const renderActions = (row) => {
    return h('div', { class: 'address-actions' }, [
        h(NButton,
            {
                tertiary: true,
                type: "primary",
                onClick: () => showCredential(row)
            },
            { default: () => credentialT(openSettings.value.addressPasswordLoginOnly ? 'sessionToken' : 'addressCredential') }
        ),
        h(NPopconfirm,
            {
                onPositiveClick: () => changeMailAddress(row.id)
            },
            {
                trigger: () => h(NButton,
                    {
                        tertiary: true,
                        type: "primary",
                    },
                    { default: () => t('openMailbox') }
                ),
                default: () => `${t('openMailbox')}?`
            }
        ),
        h(NButton,
            {
                tertiary: true,
                type: "primary",
                onClick: () => {
                    currentAddressId.value = row.id;
                    currentAddress.value = row.name;
                    showTranferAddress.value = true;
                }
            },
            { default: () => t('transferAddress') }
        ),
        h(NPopconfirm,
            {
                onPositiveClick: () => unbindAddress(row.id)
            },
            {
                trigger: () => h(NButton,
                    {
                        tertiary: true,
                        type: "error",
                    },
                    { default: () => t('unbindAddress') }
                ),
                default: () => t(openSettings.value.addressPasswordLoginOnly ? 'unbindPasswordTip' : 'unbindAddressTip')
            }
        ),
    ])
}

const AddressActions = (props) => renderActions(props.row)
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
        minWidth: 200
    },
    {
        title: t('mail_count'),
        key: "mail_count",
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
        render(row) {
            return h(NBadge, {
                value: row.send_count,
                'show-zero': true,
                max: 99,
                type: "success"
            })
        }
    },
    ...(openSettings.value.enableAddressExpiry ? [{
        title: t('expires_at'),
        key: "expires_at",
        render(row) {
            return row.expires_at ? utcToLocalDate(row.expires_at, useUTCDate.value) : t('neverExpires');
        }
    }] : []),
    {
        title: t('actions'),
        key: 'actions',
        width: 300,
        render: (row) => renderActions(row)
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
    <div class="address-management">
        <AddressCredentialModal v-model:show="showAddressCredential" :address="credentialAddress"
            :jwt="currentAddressCredential" />
        <n-modal v-model:show="showTranferAddress" preset="dialog" :title="t('transferAddress')">
            <span>
                <p>{{ t("transferAddressTip") }}</p>
                <p>{{ t('transferAddress') + ": " + currentAddress }}</p>
                <n-input v-model:value="targetUserEmail" :placeholder="t('targetUserEmail')" />
            </span>
            <template #action>
                <n-button :loading="loading" @click="transferAddress" size="small" tertiary type="error">
                    {{ t('transferAddress') }}
                </n-button>
            </template>
        </n-modal>
        <n-tabs v-model:value="addressTab" type="segment">
            <n-tab-pane name="address" :tab="t('address')">
                <QuickAddress v-if="openSettings.enableUserCreateEmail" @created="onQuickCreated"
                    @open="changeMailAddress" />
                <n-input-group class="query-bar" style="margin-top: 12px;">
                    <n-input v-model:value="addressQuery" data-testid="user-address-search" clearable :placeholder="t('addressQueryTip')"
                        @keydown.enter="searchData" />
                    <n-button @click="searchData" type="primary" tertiary>
                        {{ t('query') }}
                    </n-button>
                </n-input-group>
                <n-pagination v-if="count > 0" v-model:page="page" v-model:page-size="pageSize" :item-count="count"
                    :page-sizes="[20, 50, 100]" :simple="isMobile" :show-size-picker="!isMobile">
                    <template #prefix="{ itemCount }">
                        {{ t('itemCount') }}: {{ itemCount }}
                    </template>
                </n-pagination>
                <n-empty v-if="data.length === 0" class="address-empty" size="large"
                    :description="hasLoaded ? t(activeQuery ? 'emptySearch' : 'emptyAddress') : undefined">
                    <template v-if="hasLoaded && !activeQuery" #extra>
                        <n-button @click="addressTab = 'create_or_bind'">
                            {{ t('create_or_bind') }}
                        </n-button>
                    </template>
                </n-empty>
                <ul v-else-if="isMobile" class="address-cards">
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
                <n-data-table v-else :columns="columns" :data="data" :scroll-x="openSettings.enableAddressExpiry ? 860 : 700"
                    :bordered="false" embedded />
            </n-tab-pane>
            <n-tab-pane name="create_or_bind" :tab="t('create_or_bind')">
                <Login />
            </n-tab-pane>
        </n-tabs>
    </div>
</template>

<style scoped>
.n-pagination {
    margin-top: 16px;
    margin-bottom: 16px;
}

.address-empty {
    padding: 48px 12px;
}

.address-cards {
    display: grid;
    gap: 16px;
    margin: 14px 0 0;
    padding: 0 4px 4px 0;
    list-style: none;
}

.address-card {
    padding: 14px;
    text-align: left;
    background: var(--nb-surface, #fff);
    border: 3px solid var(--nb-line, #111);
    border-radius: 16px;
    box-shadow: 3px 3px 0 var(--nb-line, #111);
}

.address-card-name {
    font-size: 16px;
    font-weight: 800;
    overflow-wrap: anywhere;
}

.address-card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 6px 0 12px;
    font-size: 12px;
}

.address-management :deep(.address-actions) {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.address-card :deep(.address-actions) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.address-card :deep(.address-actions .n-button) {
    width: 100%;
    /* keep the theme control height; height:auto used to stretch
       these to ~52px, taller than every other button */
    white-space: normal;
}
</style>
