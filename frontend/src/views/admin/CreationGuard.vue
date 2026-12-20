<script setup>
import { ref, watch } from 'vue'
import { ShieldOutlined } from '@vicons/material'
import { useScopedI18n } from '@/i18n/app'
import { api } from '../../api'

const guard = defineModel({ required: true })
const props = defineProps({ active: Boolean })
const { t, locale } = useScopedI18n('views.admin.IpBlacklistSettings')
const message = useMessage()
const fields = { windowMinutes: 1440, maxRequests: 500, blockMinutes: 43200 }
const blocks = ref(null)
const busy = ref(false)
const offset = ref(0)
const formatTime = seconds => new Date(seconds * 1000).toLocaleString(locale.value, {
    month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit',
})

async function refresh(start = 0) {
    busy.value = true
    try {
        const data = await api.fetch('/admin/ip_blacklist/blocks?offset=' + start, { showLoading: false })
        if (start && !data.results.length) return await refresh()
        offset.value = start
        blocks.value = data
    } catch (error) {
        blocks.value = null
        message.error(error.message)
    } finally {
        busy.value = false
    }
}

async function unblock({ id, started }) {
    busy.value = true
    try {
        const result = await api.fetch('/admin/ip_blacklist/unblock', {
            method: 'POST', body: JSON.stringify({ id, started }), showLoading: false,
        })
        if (result.removed) message.success(t('released'))
        await refresh(offset.value)
    } catch (error) {
        message.error(error.message)
    } finally {
        busy.value = false
    }
}

watch(() => props.active, active => {
    if (active) refresh()
    else blocks.value = null
}, { immediate: true })
</script>

<template>
    <section class="guard" data-testid="creation-guard">
        <div class="policy">
            <header>
                <h3><n-icon :component="ShieldOutlined" />{{ t('guard') }}</h3>
                <n-switch v-model:value="guard.enabled" :aria-label="t('guard')" :round="false" />
            </header>
            <p>{{ t('scope') }}</p>
            <div class="fields">
                <div v-for="(max, key) in fields" :key="key">
                    <label :for="'guard-' + key">{{ t(key) }}</label>
                    <n-input-number v-model:value="guard[key]" :input-props="{ id: 'guard-' + key }"
                        :disabled="!guard.enabled" :min="1" :max="max" :precision="0" :show-button="false" />
                </div>
            </div>
            <p v-if="active && !guard.enabled" class="warning">{{ t('clearWarning') }}</p>
            <p v-else-if="guard.enabled" class="summary">
                {{ t('rule', { window: guard.windowMinutes, number: guard.maxRequests + 1, minutes: guard.blockMinutes }) }}
            </p>
        </div>
        <div class="blocks">
            <header>
                <h3>{{ t('blocks') }}</h3>
                <n-button v-if="active" :loading="busy" @click="refresh()">{{ t('reload') }}</n-button>
            </header>
            <p v-if="!active">{{ t('inactive') }}</p>
            <template v-else-if="blocks">
                <p v-if="!blocks.results.length">{{ t('empty') }}</p>
                <ul v-else>
                    <li v-for="row in blocks.results" :key="row.id">
                        <div>
                            <strong>{{ row.source === 'ip' ? 'IP' : 'Telegram' }} · {{ row.label }}</strong>
                            <div>{{ t('expires', { count: row.attempts, time: formatTime(row.expires) }) }}</div>
                        </div>
                        <n-popconfirm @positive-click="unblock(row)">
                            <template #trigger>
                                <n-button :disabled="busy">{{ t('unblock') }}</n-button>
                            </template>
                            {{ t('confirm', { label: row.label }) }}
                        </n-popconfirm>
                    </li>
                </ul>
                <footer v-if="offset || blocks.hasMore">
                    <n-button :disabled="busy || !offset" @click="refresh(offset - 20)">{{ t('previous') }}</n-button>
                    <n-button :disabled="busy || !blocks.hasMore" @click="refresh(offset + 20)">{{ t('next') }}</n-button>
                </footer>
            </template>
        </div>
    </section>
</template>

<style scoped>
.guard {
    container-type: inline-size;
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 16px;
    margin-bottom: 20px;
}
.policy, .blocks {
    border: 2px solid var(--nb-line);
    border-radius: 14px;
    padding: 16px;
    background: var(--nb-soft-blue);
    overflow-wrap: anywhere;
}
.blocks { background: var(--nb-surface); }
header, h3, li, footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin: 0;
}
header { min-height: 44px; flex-wrap: wrap; }
h3 { font-size: 18px; font-weight: 800; }
p { margin: 10px 0 0; line-height: 1.6; }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 16px; }
.fields > div { display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; font-weight: 700; }
.summary, .warning { text-wrap: balance; padding: 10px 12px; border-radius: 8px; font-weight: 650; background: var(--nb-soft-yellow); }
.warning { background: var(--nb-pink); color: var(--nb-line); }
ul { margin: 10px 0; padding: 0; max-height: 415px; overflow: auto; }
li { padding: 12px 4px; border-top: 1px solid var(--nb-divider); }
li > div { min-width: 0; text-wrap: balance; }
li .n-button { flex: none; }
@container (max-width: 880px) {
    .guard > div { grid-column: 1 / -1; }
}
@container (max-width: 470px) {
    .policy, .blocks { padding: 12px; }
    .fields { grid-template-columns: minmax(0, 1fr); }
    .fields > div { flex-direction: row; align-items: center; justify-content: space-between; }
    .fields .n-input-number { flex: 0 0 40%; }
    li { flex-wrap: wrap; }
    li > div { flex: 1 1 130px; }
}
</style>
