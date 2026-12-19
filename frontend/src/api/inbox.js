import { api } from './index'

// Account requests always keep the selected address, including subsequent batches.
export function createInbox(path, address = () => '') {
    const query = (unread) => {
        const params = new URLSearchParams()
        if (address()) params.set('address', address())
        if (unread) params.set('unread', '1')
        return params
    }
    const endpoint = (action, params) => path + '/' + action + (params.size ? '?' + params : '')
    const list = async (limit, offset, { unread, ids, signal } = {}) => {
        if (ids && offset >= ids.length) return { results: [], count: 0 }
        const params = query(unread)
        params.set('limit', limit)
        params.set('offset', ids ? 0 : offset)
        if (ids) params.set('ids', ids.slice(offset, offset + limit).join(','))
        const response = await api.fetch(path + '?' + params, { signal })
        return { results: response.results, count: ids ? ids.length : response.count }
    }
    const search = async (keyword, unread, signal, onProgress) => {
        const ids = []
        const params = query(unread)
        let before
        do {
            const batch = await api.fetch(endpoint('search', params), {
                method: 'POST', showLoading: false, signal,
                body: JSON.stringify({ query: keyword, before }),
            })
            signal.throwIfAborted()
            ids.push(...batch.ids)
            onProgress(ids.length)
            before = batch.nextBefore
        } while (before)
        return ids
    }
    const setRead = (ids, isUnread) => api.fetch(endpoint('read', query(false)), {
        method: 'PATCH', showLoading: false, body: JSON.stringify({ ids, isUnread }),
    })
    return { list, search, setRead }
}
