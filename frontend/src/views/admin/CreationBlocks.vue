<script setup>
import { ref } from 'vue'
import { GppGoodOutlined, RefreshRound, SearchOutlined } from '@vicons/material'
import { useScopedI18n } from '@/i18n/app'
import { api } from '../../api'
import { useCreationBlocks } from './useCreationBlocks'

const { t, locale } = useScopedI18n('views.admin.IpBlacklistSettings')
const message = useMessage()
const { source, query, rows, busy, offset, page, now, failed, filtering, searching, refresh, pageSize } = useCreationBlocks()
const releasing = ref('')
const sources = ['all', 'ip', 'telegram']
const formatTime = seconds => new Date(seconds * 1000).toLocaleString(locale.value, {
    month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit',
})

function countdown(seconds) {
    const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    return parts.map(value => String(value).padStart(2, '0')).join(':')
}

async function unblock({ id, started }) {
    if (releasing.value) return
    releasing.value = id
    try {
        const result = await api.fetch('/admin/ip_blacklist/unblock', {
            method: 'POST', body: JSON.stringify({ id, started }), showLoading: false,
        })
        if (result.removed) message.success(t('released'))
        await refresh()
    } catch (error) {
        message.error(error.message)
    } finally {
        releasing.value = ''
    }
}
</script>

<template>
    <header>
        <h3>{{ t('blocks') }} <span v-if="page && !failed" class="total">{{ page.total ?? rows.length }}</span></h3>
        <n-button :aria-label="t('reload')" :loading="busy" @click="refresh()">
            <template #icon><n-icon :component="RefreshRound" /></template>
            {{ t('reload') }}
        </n-button>
    </header>
    <div class="filters">
        <div class="sources">
            <button v-for="key in sources" :key="key" type="button" :aria-pressed="source === key"
                @click="source = key">{{ key === 'all' ? t('all') : key === 'ip' ? 'IP' : 'Telegram' }}</button>
        </div>
        <n-input v-model:value="query" :maxlength="64" clearable :placeholder="t('find')"
            :input-props="{ 'aria-label': t('find'), autocomplete: 'off', spellcheck: false }">
            <template #prefix><n-icon :component="SearchOutlined" /></template>
        </n-input>
    </div>
    <p v-if="failed" role="alert" class="notice">{{ t('loadFailed') }}</p>
    <div v-else-if="!page" class="notice"><n-spin size="small" /></div>
    <div v-else-if="!rows.length" role="status" class="notice">
        <n-icon size="38" :component="filtering ? SearchOutlined : GppGoodOutlined" />
        {{ filtering ? t('noResults') : t('empty') }}
    </div>
    <TransitionGroup v-else :key="offset" name="block" tag="ul" appear :aria-busy="busy || searching">
        <li v-for="row in rows" :key="row.id + ':' + row.started">
            <div class="identity">
                <div class="name">
                    <b :class="row.source">{{ row.source === 'ip' ? 'IP' : 'Telegram' }}</b>
                    <strong>{{ row.label }}</strong>
                </div>
                <div class="meta">
                    <span>{{ t('expires', { count: row.attempts, time: formatTime(row.expires) }) }}</span>
                    <time :aria-label="t('remaining', { time: countdown(row.expires - now) })"
                        :datetime="'PT' + (row.expires - now) + 'S'">{{ countdown(row.expires - now) }}</time>
                </div>
                <div class="track" aria-hidden="true">
                    <span :style="{ transform: 'scaleX(' + (row.expires - now) / (row.expires - row.started) + ')' }" />
                </div>
            </div>
            <n-popconfirm @positive-click="unblock(row)">
                <template #trigger>
                    <n-button :disabled="busy || searching || !!releasing" :loading="releasing === row.id">{{ t('unblock') }}</n-button>
                </template>
                {{ t('confirm', { label: row.label }) }}
            </n-popconfirm>
        </li>
    </TransitionGroup>
    <footer v-if="page && !failed && (offset || page.hasMore)">
        <n-button :disabled="busy || !offset" @click="refresh(offset - pageSize)">{{ t('previous') }}</n-button>
        <span>{{ offset + 1 }}–{{ offset + rows.length }} / {{ page.total }}</span>
        <n-button :disabled="busy || !page.hasMore" @click="refresh(offset + pageSize)">{{ t('next') }}</n-button>
    </footer>
</template>

<style scoped>
header, h3, footer, .filters, .sources, li, .meta, .name {
    display: flex;
    gap: 10px;
    align-items: center;
    justify-content: space-between;
}
header, .filters, .meta, .name, footer { flex-wrap: wrap; }
h3 { margin: 0; font-weight: 850; font-size: 18px; }
.total, .name b { background: var(--nb-yellow); border-radius: 6px; padding: 2px 8px; font-size: 14px; font-weight: 800; }
.filters { margin: 16px 0 10px; }
.sources {
    gap: 0;
    flex: 1 1 216px;
    background: var(--nb-surface);
    border: 2px solid var(--nb-line);
    border-radius: 10px;
    overflow: hidden;
}
.sources button {
    flex: auto;
    min-height: 40px;
    font: inherit;
    font-weight: 750;
    background: transparent;
    border: 0;
    color: inherit;
    cursor: pointer;
}
.sources button:focus-visible { outline: 3px solid #2457d6; outline-offset: -4px; }
.sources button[aria-pressed="true"] { background: var(--nb-line); color: var(--nb-surface); }
.filters .n-input { flex: 1 1 194px; min-width: 0; }
.notice {
    margin: 0;
    flex: 1;
    min-height: 130px;
    padding: 12px;
    text-align: center;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 8px;
    background: var(--nb-soft-mint);
    border-radius: 10px;
    font-weight: 650;
}
.notice[role="alert"] { background: var(--nb-soft-pink); }
ul { margin: 0; padding: 0; max-height: 400px; overflow: auto; }
li { flex-wrap: wrap; padding: 14px 4px; border-top: 1px solid var(--nb-divider); gap: 16px; }
.identity { flex: 1 1 152px; min-width: 0; }
.name { justify-content: start; gap: 6px; font-size: 16px; }
.name b { font-size: 13px; background: var(--nb-mint); color: var(--nb-line); }
.name b.telegram { background: var(--nb-soft-blue); }
.meta { gap: 3px 8px; margin: 5px 0 7px; font-size: 14px; }
time { font-variant-numeric: tabular-nums; font-weight: 750; }
.track { height: 5px; border-radius: 5px; background: var(--nb-divider); overflow: hidden; }
.track span { display: block; height: 100%; background: var(--nb-pink); transform-origin: left; }
footer { margin-top: 14px; }
@media (prefers-reduced-motion: no-preference) {
    .track span { transition: transform 1s linear; }
    .sources button { transition: background-color .16s, color .16s; }
    .block-enter-active, .block-leave-active { transition: opacity .18s, transform .18s ease-out; }
    .block-enter-from, .block-leave-to { opacity: 0; transform: translateX(-8px); }
}
</style>
