import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { refDebounced, useDocumentVisibility, useIntervalFn } from '@vueuse/core'
import { api } from '../../api'

const pageSize = 20

// Only mounted while the saved policy is enabled. Keep one clock for the page,
// correct for client clock skew, and stop work while the document is hidden.
export function useCreationBlocks() {
    const visibility = useDocumentVisibility()
    const query = ref('')
    const source = ref('all')
    const search = refDebounced(computed(() => query.value.trim()), 300)
    const page = shallowRef(null)
    const offset = ref(0)
    const busy = ref(false)
    const failed = ref(false)
    const now = ref(0)
    let skew = 0
    let pending
    let disposed = false

    const rows = computed(() => page.value?.results.filter(item => item.expires > now.value) ?? [])
    const filtering = computed(() => !!search.value || source.value !== 'all')
    const searching = computed(() => search.value !== query.value.trim())

    async function refresh(start = offset.value) {
        if (disposed) return
        pending?.abort()
        const controller = new AbortController()
        pending = controller
        busy.value = true
        failed.value = false
        const filters = { source: source.value, offset: start, query: search.value }
        const base = '/admin/ip_blacklist/blocks'
        try {
            const options = { showLoading: false, signal: controller.signal }
            const data = filters.query
                ? await api.fetch(base, { ...options, method: 'POST', body: JSON.stringify(filters) })
                : await api.fetch(base + '?offset=' + start + '&source=' + filters.source, options)
            if (controller.signal.aborted) return
            if (start && !data.results.length) return refresh(0)
            const localTime = Math.floor(Date.now() / 1000)
            now.value = data.serverTime ?? localTime
            skew = now.value - localTime
            offset.value = start
            page.value = data
        } catch {
            if (!controller.signal.aborted) failed.value = true
        } finally {
            if (pending === controller) busy.value = false
        }
    }

    function tick() {
        now.value = Math.floor(Date.now() / 1000) + skew
        if (!busy.value && !failed.value && page.value && rows.value.length < page.value.results.length) refresh()
    }

    const clock = useIntervalFn(tick, 1000, { immediate: false })
    watch([visibility, page, failed], () => {
        if (visibility.value === 'visible' && page.value?.results.length && !failed.value) clock.resume()
        else clock.pause()
    })
    watch(visibility, state => {
        if (state === 'visible') refresh()
    })
    watch([source, search], () => {
        page.value = null
        offset.value = 0
        refresh()
    }, { immediate: true })
    onScopeDispose(() => {
        disposed = true
        pending?.abort()
    })

    return { source, query, rows, busy, offset, page, now, failed, filtering, searching, refresh, pageSize }
}
