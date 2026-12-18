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
            <n-space>
                <n-button :disabled="busy || (report && dirty)" @click="run()">{{ t('refresh') }}</n-button>
                <n-button type="primary" :disabled="busy || !report || dirty" @click="run('check')">
                    {{ t('check') }}
                </n-button>
            </n-space>
        </div>
        <template v-if="report">
            <p class="summary">{{ t('summary', { active, total: report.domains.length }) }}</p>
            <p>{{ t('hint') }}</p>
            <div class="domain-grid">
                <n-card v-for="row in report.domains" :key="row.domain" size="small" embedded :bordered="false">
                    <div class="toolbar">
                        <strong>{{ row.domain }}</strong>
                        <n-tag size="small" :type="row.paused ? 'warning' : 'success'">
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
                        <label>{{ t('telegram') }}</label>
                        <n-input v-model:value="form.telegramChatId" clearable :placeholder="t('optional')"
                            :disabled="busy || (!report.telegramConfigured && !form.telegramChatId)" />
                        <p>{{ report.telegramConfigured ? t('alertHint') : t('noBot') }}</p>
                    </n-space>
                </n-card>
                <n-card :title="t('limits')" size="small" embedded :bordered="false">
                    <p>{{ t('limitHint') }}</p>
                    <div v-for="key in limits" :key="key" class="limit">
                        <div>
                            {{ t(key) }}
                            <small v-if="key !== 'storageMiB'">{{ t('over', { count: report.overLimit[key] }) }}</small>
                        </div>
                        <n-input-number v-model:value="form[key]" :min="0" :max="1000000" :precision="0"
                            :disabled="busy" :placeholder="t('required')" />
                    </div>
                </n-card>
            </div>
            <div class="toolbar actions">
                <n-text v-if="dirty" type="warning">{{ invalid ? t('invalid') : t('dirty') }}</n-text>
                <n-space>
                    <n-button :disabled="busy || !dirty" @click="run()">{{ t('discard') }}</n-button>
                    <n-button type="primary" :disabled="busy || !dirty || invalid" @click="run('settings')">
                        {{ t('save') }}
                    </n-button>
                </n-space>
            </div>
            <div class="toolbar reset">
                <label>{{ t('resetLabel') }}</label>
                <n-input-group class="ip">
                    <n-input v-model:value="ip" :disabled="busy" placeholder="IPv4 / IPv6" />
                    <n-button :disabled="busy || dirty || !ip.trim()" @click="run('reset_ip')">{{ t('reset') }}</n-button>
                </n-input-group>
            </div>
        </template>
    </section>
</template>

<style scoped>
.health { max-width: 1040px; margin: 0 auto; padding: 6px; text-align: left; overflow-wrap: anywhere; }
.toolbar, .limit { display: flex; gap: 10px; align-items: center; justify-content: space-between; flex-wrap: wrap; }
h2, p, dl { margin: 0; }
strong { font-size: 16px; }
.summary { font-weight: 700; margin: 10px 0 4px; }
.domain-grid, .panels { display: grid; gap: 16px; margin: 18px 0; }
.domain-grid { grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); }
.panels { grid-template-columns: repeat(auto-fit, minmax(min(100%, 350px), 1fr)); }
dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; margin: 14px 0; }
dt, small { opacity: .75; }
dd { text-align: right; margin: 0; }
.limit { margin-top: 12px; }
.limit :deep(.n-input-number) { width: 144px; }
small { display: block; }
.actions { justify-content: flex-end; }
.reset { margin-top: 20px; border-top: 1px solid #ccc; padding-top: 18px; }
.ip { width: min(100%, 360px); }
</style>
