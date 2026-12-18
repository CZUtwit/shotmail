export type AnnouncementResult = {
    subscriberSuccess: number
    subscriberFailed: number
    subscriberRemoved: number
    groupSent: boolean
    groupPinned: boolean
    groupError?: string
}

export const announcementOutcome = (result: AnnouncementResult) => {
    const delivered = result.subscriberSuccess > 0 || result.groupSent
    const failed = result.subscriberFailed > 0 || !!result.groupError
    if (!delivered) return failed ? 'failed' : 'empty'
    return failed ? 'partial' : 'success'
}
