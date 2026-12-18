import { describe, expect, it } from 'vitest'
import { announcementOutcome } from '../announcement'

const empty = { subscriberSuccess: 0, subscriberFailed: 0, subscriberRemoved: 0, groupSent: false, groupPinned: false }

describe('Telegram announcement feedback', () => {
    it.each([
        ['empty', {}],
        ['failed', { subscriberFailed: 2 }],
        ['failed', { groupError: 'unavailable' }],
        ['partial', { subscriberSuccess: 1, subscriberFailed: 1 }],
        ['partial', { groupSent: true, groupError: 'pin failed' }],
        ['partial', { groupSent: true, subscriberFailed: 1 }],
        ['partial', { subscriberSuccess: 1, groupError: 'unavailable' }],
        ['success', { subscriberSuccess: 2 }],
        ['success', { groupSent: true }],
        ['success', { groupSent: true, groupPinned: true }],
    ] as const)('reports %s for %j', (expected, result) => {
        expect(announcementOutcome({ ...empty, ...result })).toBe(expected)
    })
})
