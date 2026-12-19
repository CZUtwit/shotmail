<script setup>
import { ref, onMounted, computed, watch, useId } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import { NewLabelOutlined, EmailOutlined, RedeemOutlined } from '@vicons/material'

import AdminContact from '../common/AdminContact.vue'
import Turnstile from '../../components/Turnstile.vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getRouterPathWithLang, hashPassword, resolveExpiryPayload } from '../../utils'

const props = defineProps({
    bindUserAddress: {
        type: Function,
        default: async () => { await api.bindUserAddress(); },
        required: true
    },
    newAddressPath: {
        type: Function,
        default: async (address_name, domain, cf_token, enableRandomSubdomain, expiryPayload = {}) => {
            return await api.fetch("/api/new_address", {
                method: "POST",
                body: JSON.stringify({
                    name: address_name,
                    domain: domain,
                    cf_token: cf_token,
                    enableRandomSubdomain: enableRandomSubdomain,
                    ...expiryPayload,
                }),
            });
        },
        required: true
    },
    enableExpiry: {
        type: Boolean,
        default: true,
    },
})

const message = useMessage()
const notification = useNotification()
const router = useRouter()

const {
    jwt, loading, openSettings, creationDomains,
    showAddressCredential, userSettings, addressPassword
} = useGlobalState()

const formId = useId()
const tabValue = ref('signin')
const credential = ref('')
const emailName = ref("")
const emailDomain = ref("")
const cfToken = ref("")
const subdomainMode = ref("normal")
const customSubdomain = ref("")
const expiryMode = ref("never")
const expiresAt = ref(null)
const expiryOptions = computed(() => [
    { label: t('neverExpires'), value: 'never' },
    { label: t('expiry1h'), value: '1h' },
    { label: t('expiry24h'), value: '24h' },
    { label: t('expiry3d'), value: '3d' },
    { label: t('expiry7d'), value: '7d' },
    { label: t('expiry30d'), value: '30d' },
    { label: t('expiryCustom'), value: 'custom' },
])
const loginCfToken = ref("")
const loginTurnstileRef = ref(null)
const loginMethod = ref('credential') // 'credential' or 'password'
const loginAddress = ref('')
const loginPassword = ref('')

// 根据 openSettings 初始化登录方式
const initLoginMethod = () => {
    if (openSettings.value?.enableAddressPassword) {
        loginMethod.value = 'password';
    } else {
        loginMethod.value = 'credential';
    }
}

const login = async () => {
    if (loginMethod.value === 'password') {
        // Password login
        if (!loginAddress.value || !loginPassword.value) {
            message.error(t('emailPasswordRequired'));
            return;
        }
        try {
            const res = await api.fetch('/api/address_login', {
                method: 'POST',
                body: JSON.stringify({
                    email: loginAddress.value,
                    password: await hashPassword(loginPassword.value),
                    cf_token: loginCfToken.value
                })
            });
            jwt.value = res.jwt;
            await api.getSettings();
            try {
                await props.bindUserAddress();
            } catch (error) {
                message.error(`${t('bindUserAddressError')}: ${error.message}`);
            }
            await router.push(getRouterPathWithLang("/", locale.value));
        } catch (error) {
            message.error(error.message || "error");
            loginTurnstileRef.value?.refresh?.();
        }
        return;
    }
    if (!credential.value) {
        message.error(t('credentialInput'));
        return;
    }
    try {
        await api.fetch('/open_api/credential_login', {
            method: 'POST',
            body: JSON.stringify({
                credential: credential.value,
                cf_token: loginCfToken.value
            })
        });
        jwt.value = credential.value;
        await api.getSettings();
        try {
            await props.bindUserAddress();
        } catch (error) {
            message.error(`${t('bindUserAddressError')}: ${error.message}`);
        }
        await router.push(getRouterPathWithLang("/", locale.value));
    } catch (error) {
        message.error(error.message || "error");
        loginTurnstileRef.value?.refresh?.();
    }
}

const { locale, t } = useScopedI18n('views.common.Login')

const loginAndBindTag = computed(() => {
    if (userSettings.value.user_email) {
        return t('loginAndBind')
    }
    return t('login')
})

const addressRegex = computed(() => {
    try {
        if (openSettings.value.addressRegex) {
            return new RegExp(openSettings.value.addressRegex, 'g');
        }
    } catch (error) {
        console.error(error);
        message.error(`Invalid addressRegex: ${openSettings.value.addressRegex}`);
    }
    return /[^a-z0-9]/g;
});

// Generate the preview locally so the create form also works with third-party scripts blocked.
const generateName = () => {
    const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'.replace(addressRegex.value, '')
    const length = Math.min(openSettings.value.maxAddressLen || 30, Math.max(10, openSettings.value.minAddressLen || 1))
    if (!alphabet || length < 1 || length > 65536) {
        message.warning(t('randomHint'))
        return
    }
    const bytes = crypto.getRandomValues(new Uint8Array(length))
    emailName.value = Array.from(bytes, byte => alphabet[byte % alphabet.length]).join('')
}

const expiryEnabled = computed(() => props.enableExpiry && openSettings.value.enableAddressExpiry);

const newEmail = async () => {
    try {
        let expiryPayload = {};
        if (expiryEnabled.value) {
            expiryPayload = resolveExpiryPayload(expiryMode.value, expiresAt.value);
            if (!expiryPayload) {
                message.error(t('invalidExpiryDateTime'));
                return;
            }
        }
        // If custom names are disabled, send empty name to trigger backend auto-generation
        const nameToSend = openSettings.value.disableCustomAddressName ? "" : emailName.value;
        const domainToSend = subdomainMode.value === "custom"
            ? `${customSubdomain.value.trim()}.${emailDomain.value}`
            : emailDomain.value;
        const res = await props.newAddressPath(
            nameToSend,
            domainToSend,
            cfToken.value,
            subdomainMode.value === "random",
            expiryPayload
        );
        jwt.value = res["jwt"];
        addressPassword.value = res["password"] || '';
        await api.getSettings();
        await router.push(getRouterPathWithLang("/", locale.value));
        showAddressCredential.value = true;
        try {
            await props.bindUserAddress();
        } catch (error) {
            message.error(`${t('bindUserAddressError')}: ${error.message}`);
        }
    } catch (error) {
        message.error(error.message || "error");
    }
};

const openRedeemPage = async () => {
    await router.push(getRouterPathWithLang('/redeem', locale.value));
};

const addressPrefix = computed(() => {
    // if user has role, return role prefix
    if (userSettings.value?.user_role) {
        return userSettings.value.user_role.prefix || "";
    }
    // if user has no role, return default prefix
    return openSettings.value.prefix;
});

const canUseRandomSubdomain = computed(() => {
    if (!emailDomain.value) {
        return false;
    }
    return (openSettings.value.randomSubdomainDomains || []).includes(emailDomain.value);
});

watch(canUseRandomSubdomain, (enabled) => {
    if (!enabled) {
        subdomainMode.value = "normal";
    }
});

const domainsOptions = computed(() => {
    const roleDomains = userSettings.value.user_role?.domains;
    const allowed = roleDomains?.length ? roleDomains : openSettings.value.defaultDomains;
    if (!allowed?.length) return creationDomains.value;
    return creationDomains.value.filter(domain => allowed.includes(domain.value));
});

const showNewAddressTab = computed(() => {
    if (openSettings.value.disableAnonymousUserCreateEmail
        && !userSettings.value.user_email
    ) {
        return false;
    }
    return openSettings.value.enableUserCreateEmail;
});

watch(domainsOptions, (options) => {
    if (!options.some(item => item.value === emailDomain.value)) {
        emailDomain.value = options[0]?.value || "";
    }
}, { immediate: true });

onMounted(async () => {
    if (!openSettings.value.fetched) {
        await api.getOpenSettings(message, notification);
    }
    initLoginMethod();
});
</script>

<template>
    <div class="entry-form">
        <n-alert v-if="userSettings.user_email" :show-icon="false" :bordered="false" closable>
            <span>{{ t('bindUserInfo') }}</span>
        </n-alert>
        <n-tabs v-if="openSettings.fetched" v-model:value="tabValue" size="large" justify-content="space-evenly">
            <n-tab-pane name="signin" :tab="userSettings.user_email ? loginAndBindTag : t('loginTab')">
                <n-form>
                    <div v-if="loginMethod === 'password'">
                        <n-form-item-row :label="t('email')" :label-props="{ for: formId + '-email' }" :show-feedback="false" required>
                            <n-input v-model:value="loginAddress" placeholder="name@example.com"
                                :input-props="{ id: formId + '-email', autocomplete: 'username', inputmode: 'email' }" />
                        </n-form-item-row>
                        <n-form-item-row :label="t('password')" :label-props="{ for: formId + '-password' }" :show-feedback="false" required>
                            <n-input v-model:value="loginPassword" type="password" show-password-on="click"
                                :placeholder="t('passwordHint')" :input-props="{ id: formId + '-password', autocomplete: 'current-password' }"
                                @keyup.enter="login" />
                        </n-form-item-row>
                    </div>

                    <div v-else>
                        <n-form-item-row :label="t('credential')" :label-props="{ for: formId + '-credential' }" :show-feedback="false" required>
                            <n-input v-model:value="credential" type="textarea" :autosize="{ minRows: 5, maxRows: 8 }"
                                :placeholder="t('credentialHint')" :input-props="{ id: formId + '-credential', spellcheck: false }" />
                        </n-form-item-row>
                    </div>

                    <Turnstile ref="loginTurnstileRef" v-if="openSettings.enableGlobalTurnstileCheck"
                        v-model:value="loginCfToken" />

                    <div class="switch-login-button">
                        <n-button v-if="openSettings?.enableAddressPassword && !openSettings.addressPasswordLoginOnly"
                            @click="loginMethod === 'password' ? loginMethod = 'credential' : loginMethod = 'password'"
                            text class="switch-login">
                            {{ loginMethod === 'password' ? t('credentialLogin') : t('passwordLogin') }}
                        </n-button>
                    </div>

                    <div class="entry-actions">
                        <n-button @click="login" :loading="loading" type="primary" block secondary strong>
                            <template #icon>
                                <n-icon :component="EmailOutlined" />
                            </template>
                            {{ loginAndBindTag }}
                        </n-button>
                        <n-button v-if="showNewAddressTab" @click="tabValue = 'register'" type="success" block secondary strong>
                            <template #icon>
                                <n-icon :component="NewLabelOutlined" />
                            </template>
                            {{ t('getNewEmail') }}
                        </n-button>
                    </div>
                </n-form>
            </n-tab-pane>
            <n-tab-pane v-if="showNewAddressTab" name="register" :tab="t('createTab')">
                <n-form>
                    <div class="name-row">
                        <label :for="formId + '-name'">{{ t('mailboxName') }}</label>
                        <n-button v-if="!openSettings.disableCustomAddressName" @click="generateName" text>
                            {{ t('generateName') }}
                        </n-button>
                    </div>
                    <p v-if="openSettings.fetched && !domainsOptions.length" role="status">{{ t('noDomains') }}</p>
                    <n-input-group class="address-compose">
                        <n-input-group-label v-if="addressPrefix">
                            {{ addressPrefix }}
                        </n-input-group-label>
                        <n-input v-if="!openSettings.disableCustomAddressName" v-model:value="emailName"
                            :input-props="{ id: formId + '-name', autocomplete: 'off' }" :placeholder="t('randomHint')"
                            :minlength="openSettings.minAddressLen" :maxlength="openSettings.maxAddressLen" />
                        <n-input v-else :value="t('autoGeneratedName')" :input-props="{ id: formId + '-name' }" disabled />
                        <n-input-group-label>@</n-input-group-label>
                        <n-select v-model:value="emailDomain" :aria-label="t('domain')" :consistent-menu-width="false"
                            :options="domainsOptions" />
                    </n-input-group>
                    <n-form-item-row v-if="canUseRandomSubdomain" :show-feedback="false">
                        <div style="width: 100%;">
                            <n-radio-group v-model:value="subdomainMode">
                                <n-space :size="[14, 4]">
                                    <n-radio value="normal">{{ t('normalSubdomain') }}</n-radio>
                                    <n-radio value="random">{{ t('enableRandomSubdomain') }}</n-radio>
                                    <n-radio value="custom">{{ t('enableCustomSubdomain') }}</n-radio>
                                </n-space>
                            </n-radio-group>
                            <p v-if="subdomainMode === 'random'" style="margin: 8px 0 0; opacity: 0.75;">
                                {{ t('randomSubdomainTip') }}
                            </p>
                            <n-input-group v-if="subdomainMode === 'custom'" style="margin-top: 8px;">
                                <n-input v-model:value="customSubdomain" />
                                <n-input-group-label>.{{ emailDomain }}</n-input-group-label>
                            </n-input-group>
                        </div>
                    </n-form-item-row>
                    <n-form-item-row v-if="expiryEnabled" :show-feedback="false" :label="t('expiresAt')">
                        <div style="width: 100%;">
                            <n-select v-model:value="expiryMode" :options="expiryOptions" />
                            <n-date-picker v-if="expiryMode === 'custom'" v-model:value="expiresAt"
                                type="datetime" format="yyyy-MM-dd HH:mm:ss" clearable
                                :placeholder="t('selectExpiryDateTime')"
                                :is-date-disabled="(ts) => ts < new Date().setHours(0, 0, 0, 0)"
                                style="width: 100%; margin-top: 8px;" />
                        </div>
                    </n-form-item-row>
                    <Turnstile v-model:value="cfToken" />
                    <n-button type="primary" block secondary strong @click="newEmail" :loading="loading"
                        :disabled="!domainsOptions.length || (subdomainMode === 'custom' && !customSubdomain.trim()) || (expiryEnabled && expiryMode === 'custom' && !expiresAt)">
                        <template #icon>
                            <n-icon :component="NewLabelOutlined" />
                        </template>
                        {{ t('getNewEmail') }}
                    </n-button>
                </n-form>
            </n-tab-pane>
            <n-tab-pane name="help" :tab="t('help')">
                <n-alert :show-icon="false" :bordered="false">
                    <span>{{ t('pleaseGetNewEmail') }}</span>
                </n-alert>
                <AdminContact />
            </n-tab-pane>
        </n-tabs>
        <div v-if="(openSettings.enableRedeemCode && tabValue !== 'help') || $slots.account" class="entry-links">
            <n-button v-if="openSettings.enableRedeemCode && tabValue !== 'help'" text
                :data-testid="tabValue === 'signin' ? 'redeem-entry' : 'redeem-entry-register'" @click="openRedeemPage">
                <template #icon><n-icon :component="RedeemOutlined" /></template>
                {{ t('useRedeemCode') }}
            </n-button>
            <slot name="account" />
        </div>
    </div>
</template>


<style scoped>
.n-alert {
    margin-top: 12px;
    margin-bottom: 12px;
    text-align: center;
}

.entry-form :deep(.n-tabs-nav) {
    margin-bottom: 8px;
}

.entry-form :deep(.n-tabs-tab) {
    min-height: 44px;
    box-sizing: border-box;
    font-weight: 750;
}

.entry-form :deep(.n-tabs-bar) {
    height: 4px;
    border-radius: 4px;
}

.entry-form :deep(.n-tabs-tab--active .n-tabs-tab__label) {
    background: linear-gradient(transparent 60%, var(--nb-yellow) 60%);
}

.entry-form :deep(.n-tabs-tab:focus-visible) {
    outline: 3px solid #2457d6;
    outline-offset: -3px;
}

.entry-form :deep(.n-form-item) { margin-bottom: 16px; }
.entry-form :deep(.n-input__input-el) { font-size: 16px; }
.entry-form :deep(.n-radio) { min-height: 44px; align-items: center; }
.entry-form :deep(.n-button) { min-height: 44px; }
.entry-form .switch-login-button :deep(.n-button),
.entry-form .entry-links :deep(.n-button),
.entry-form .name-row :deep(.n-button) {
    padding: 0 6px;
    border: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
    text-decoration: underline;
    text-underline-offset: 4px;
}

.entry-form :deep(.n-button:hover) { text-decoration-thickness: 2px; }

.entry-actions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
    gap: 12px;
}
.entry-actions:lang(zh) {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 118px), 1fr));
}
.entry-actions .n-button {
    min-width: 0;
    font-size: 16px;
    min-height: var(--nb-control-height);
}
.entry-actions :deep(.n-button__content) { white-space: normal; line-height: 1.2; }

.name-row, .entry-links, .switch-login-button {
    display: flex;
    align-items: center;
    gap: 8px 20px;
    flex-wrap: wrap;
}

.name-row {
    justify-content: space-between;
    font-weight: 700;
    margin-bottom: 6px;
}

.address-compose { margin-bottom: 16px; }
.entry-form .address-compose :deep(.n-input),
.entry-form .address-compose :deep(.n-base-selection) {
    border-radius: 12px !important;
}
.entry-form .address-compose :deep(.n-input-group-label) {
    min-height: var(--nb-control-height);
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
}
.entry-links {
    margin-top: 24px;
    padding-top: 10px;
    justify-content: center;
    border-top: 2px dashed var(--nb-divider);
}

.switch-login-button {
    justify-content: flex-end;
    margin: -10px 0 12px;
}

.switch-login-button:empty { display: none; }
.n-form { text-align: left; }

@media (max-width: 540px) {
    .entry-form :deep(.n-tabs-tab) { font-size: 14px; }
    .entry-actions .n-button { font-size: 15px; }
    .entry-links { column-gap: 14px; }
}
</style>
