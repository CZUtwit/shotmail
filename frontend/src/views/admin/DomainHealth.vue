<script setup>
import { computed, onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { api } from '../../api'
import { useGlobalState } from '../../store'

const { t, locale } = useScopedI18n('views.admin.DomainHealth')
const { openSettings } = useGlobalState()
const message = useMessage()
const report = ref(null)
const form = ref(null)
const busy = ref(false)
const ip = ref('')
const limits = ['createPerMinute', 'createPerDay', 'receivePerMinute', 'storageMiB']
const dirty = computed(() => JSON.stringify(form.value) !== JSON.stringify(report.value?.settings))
const invalid = computed(() => limits.some(key => !Number.isInteger(form.value[key])) ||
    (!!form.value.telegramChatId.trim() && !/^-?[1-9]\d{0,15}$/.test(form.value.telegramChatId.trim())))
const active = computed(() => report.value.domains.filter(row => !row.paused).length)
const formatTime = value => value ? new Date(value).toLocaleString(locale.value) : '—'
const base = '/admin/domain_health'

async function refresh() {
    const data = await api.fetch(base)
    report.value = data
    form.value = { ...data.settings, pausedDomains: [...data.settings.pausedDomains] }
    openSettings.value.pausedDomains = data.domains.filter(row => row.paused).map(row => row.domain)
}

async function run(action = '') {
    if (busy.value) return
    busy.value = true
    try {
        if (action) {
            const body = action === 'reset_ip' ? { ip: ip.value.trim() } : action === 'settings' ? form.value : {}
            const res = await api.fetch(base + '/' + action, { method: 'POST', body: JSON.stringify(body) })
            if (action === 'check') {
                if (res.alertFailed) message.warning(t('alertFailed'))
                else message.success(t('checked', { count: res.checked }))
            } else if (action === 'reset_ip') {
                ip.value = ''
                message.success(t('resetDone'))
            } else message.success(t('saved'))
        }
        await refresh()
    } catch (error) {
        message.error(error.message)
    } finally {
        busy.value = false
    }
}

onMounted(() => run())
</script>

<template>
    <section class="health" data-testid="domain-health">
        <div class="toolbar">
            <h2>{{ t('title') }}</h2>
            <div class="paired-actions">
                <n-button :disabled="busy || (report && dirty)" @click="run()">{{ t('refresh') }}</n-button>
                <n-button type="primary" :disabled="busy || !report || dirty" @click="run('check')">
                    {{ t('check') }}
                </n-button>
            </div>
        </div>
        <template v-if="report">
            <div class="summary">
                <strong>{{ t('summary', { active, total: report.domains.length }) }}</strong>
                <span>{{ t('hint') }}</span>
            </div>
            <div class="domain-grid">
                <n-card v-for="row in report.domains" :key="row.domain" size="small" embedded :bordered="false">
                    <div class="toolbar">
                        <strong>{{ row.domain }}</strong>
                        <n-tag size="small" :bordered="false" :type="row.paused ? 'warning' : 'success'">
                            {{ row.paused ? t('paused') : t('active') }}
                        </n-tag>
                    </div>
                    <dl>
                        <dt>MX</dt>
                        <dd>
                            <n-text :type="row.check?.unhealthy ? 'error' : 'default'">
                                {{ t(row.check?.status || 'pending') }}
                            </n-text>
                            <div v-if="row.check?.hosts.length">{{ row.check.hosts.join(', ') }}</div>
                        </dd>
                        <dt>{{ t('lastCheck') }}</dt>
                        <dd>{{ formatTime(row.check?.checkedAt) }}</dd>
                        <dt>{{ t('received') }}</dt><dd>{{ row.received }}</dd>
                        <dt>{{ t('latest') }}</dt><dd>{{ formatTime(row.latest && row.latest.replace(' ', 'T') + 'Z') }}</dd>
                    </dl>
                    <n-checkbox-group v-model:value="form.pausedDomains" :disabled="busy">
                        <n-checkbox :value="row.domain">{{ t('manualPause') }}</n-checkbox>
                    </n-checkbox-group>
                </n-card>
            </div>
            <div class="panels">
                <n-card :title="t('monitoring')" size="small" embedded :bordered="false">
                    <n-space vertical :size="12">
                        <n-checkbox v-model:checked="form.scheduled" :disabled="busy">{{ t('scheduled') }}</n-checkbox>
                        <n-checkbox v-model:checked="form.autoPause" :disabled="busy">{{ t('autoPause') }}</n-checkbox>
                        <p>{{ t('recovery') }}</p>
                        <label for="health-telegram">{{ t('telegram') }}</label>
                        <n-input :input-props="{ id: 'health-telegram' }" v-model:value="form.telegramChatId" clearable :placeholder="t('optional')"
                            :disabled="busy || (!report.telegramConfigured && !form.telegramChatId)" />
                        <p>{{ report.telegramConfigured ? t('alertHint') : t('noBot') }}</p>
                    </n-space>
                </n-card>
                <n-card :title="t('limits')" size="small" embedded :bordered="false">
                    <p>{{ t('limitHint') }}</p>
                    <div v-for="key in limits" :key="key" class="limit">
                        <label :for="'limit-' + key">
                            {{ t(key) }}
                            <small v-if="key !== 'storageMiB'">{{ t('over', { count: report.overLimit[key] }) }}</small>
                        </label>
                        <n-input-number :input-props="{ id: 'limit-' + key }" v-model:value="form[key]" :min="0" :max="1000000" :precision="0"
                            :disabled="busy" :placeholder="t('required')" />
                    </div>
                </n-card>
            </div>
            <div class="toolbar actions">
                <n-text v-if="dirty" type="warning">{{ invalid ? t('invalid') : t('dirty') }}</n-text>
                <div class="paired-actions">
                    <n-button :disabled="busy || !dirty" @click="run()">{{ t('discard') }}</n-button>
                    <n-button type="primary" :disabled="busy || !dirty || invalid" @click="run('settings')">
                        {{ t('save') }}
                    </n-button>
                </div>
            </div>
            <div class="toolbar reset">
                <label for="health-ip">{{ t('resetLabel') }}</label>
                <n-input-group class="ip query-bar">
                    <n-input :input-props="{ id: 'health-ip' }" v-model:value="ip" :disabled="busy" placeholder="IPv4 / IPv6" />
                    <n-button :disabled="busy || dirty || !ip.trim()" @click="run('reset_ip')">{{ t('reset') }}</n-button>
                </n-input-group>
            </div>
        </template>
    </section>
</template>

<style scoped>
.health {
    display: grid;
    gap: 18px;
    grid-template-columns: minmax(0, 1fr);
    text-align: left;
    overflow-wrap: anywhere;
    container-type: inline-size;
}
.toolbar, .summary { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.toolbar { justify-content: space-between; }
.paired-actions { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 10px; }
.paired-actions .n-button { min-width: 112px; }
.paired-actions :deep(.n-button__content) { white-space: normal; line-height: 1.2; }
h2, p, dl { margin: 0; }
strong { font-size: 16px; }
.summary { gap: 8px 14px; }
.summary strong { font-size: 14px; background: var(--nb-soft-blue); padding: 5px 10px; border-radius: 6px; }
.summary span, p { color: #534f47; }
.domain-grid, .panels { display: grid; gap: 16px; }
.domain-grid { grid-template-columns: repeat(auto-fit, minmax(min(100%, 314px), 1fr)); }
.panels { grid-template-columns: repeat(auto-fit, minmax(min(100%, 392px), 1fr)); }
.health .n-card { box-shadow: none !important; min-width: 0; }
.domain-grid :deep(.n-card-content) { display: flex; flex-direction: column; }
.domain-grid .n-tag {
    height: 28px;
    border: 0 !important;
    padding-inline: 10px;
    border-radius: 6px !important;
}
dl {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
    gap: 6px 10px;
    margin: 12px 0;
    font-variant-numeric: tabular-nums;
}
dt, small { color: #625e55; }
dd { text-align: right; margin: 0; }
.domain-grid .n-checkbox-group { margin-top: auto; border-top: 1px solid var(--nb-divider); padding-top: 8px; }
.panels :deep(.n-card-header__main) { font-weight: 850; font-size: 18px; }
.panels .n-card:first-child { background-color: #f3fcf8 !important; }
.limit {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 164px;
    gap: 8px;
    align-items: center;
    margin-top: 12px;
}
.limit .n-input-number { min-width: 0; }
small { display: block; }
.actions { justify-content: flex-end; }
.reset { border-top: 1px solid #bbb6a8; padding-top: 18px; }
.reset .ip.query-bar { width: min(100%, 440px); }
@container (max-width: 620px) {
    .paired-actions { width: 100%; }
    .paired-actions .n-button { min-width: 0; }
    .reset .ip.query-bar { width: 100%; }
}
@container (max-width: 380px) {
    .limit { grid-template-columns: minmax(0, 1fr); gap: 4px; }
}
</style>
