import { DEFAULT_LOCALE, getPathWithLocale, resolveSupportedLocale } from '../i18n/utils'

const stateKey = 'shotmail-star-state'
const localeKey = 'shotmail-star-locale'
let pending

export function beginStarAuthorization(url, locale) {
    const state = url.searchParams.get('state')
    if (url.origin !== 'https://github.com' || url.pathname !== '/login/oauth/authorize'
        || url.searchParams.get('redirect_uri') !== location.origin + '/redeem'
        || !state || !/^[a-f0-9]{32}$/.test(state)) return false

    sessionStorage.setItem(stateKey, state)
    sessionStorage.setItem(localeKey, locale)
    location.assign(url.href)
    return true
}

// Strip callback parameters before Vue Router starts and the app fetches its settings.
// Only the current tab may consume the result, and only once.
export function captureStarCallback() {
    if (location.pathname !== '/redeem') return
    const query = new URLSearchParams(location.search)
    if (!query.has('code') && !query.has('error') && !query.has('state')) return
    const expected = sessionStorage.getItem(stateKey)
    const locale = resolveSupportedLocale(sessionStorage.getItem(localeKey)) || DEFAULT_LOCALE
    history.replaceState(history.state, '', getPathWithLocale('/redeem', locale))
    if (!expected || expected !== query.get('state')) {
        pending = { error: 'state' }
        return
    }
    sessionStorage.removeItem(stateKey)
    sessionStorage.removeItem(localeKey)
    const code = query.get('code')
    pending = query.has('error') || !code ? { error: 'cancelled' } : { code, state: expected }
}

export function takeStarCallback() {
    const result = pending
    pending = undefined
    return result
}
