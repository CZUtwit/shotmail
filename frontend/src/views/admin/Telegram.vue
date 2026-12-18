<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { announcementOutcome, type AnnouncementResult } from '@/utils/announcement'
import { useScopedI18n } from '@/i18n/app'

// @ts-ignore
import { api } from '../../api'
// @ts-ignore
const message = useMessage()

const { t } = useScopedI18n('views.admin.Telegram')

const status = ref({
    fetched: false,
})

const fetchStatus = async () => {
    try {
        const res = await api.fetch(`/admin/telegram/status`)
        Object.assign(status.value, res)
        status.value.fetched = true
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

const init = async () => {
    try {
        await api.fetch(`/admin/telegram/init`, {
            method: 'POST',
        })
        message.success(t('successTip'))
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

const newsStatus = ref({
    fetched: false,
})

const fetchNewsStatus = async () => {
    try {
        const res = await api.fetch(`/admin/telegram/news/status`)
        Object.assign(newsStatus.value, res)
        newsStatus.value.fetched = true
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

const initNews = async () => {
    try {
        await api.fetch(`/admin/telegram/news/init`, {
            method: 'POST',
        })
        message.success(t('successTip'))
        await getSettings();
        await fetchNewsStatus();
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

const announceText = ref('')
const announceToSubscribers = ref(true)
const announceToGroup = ref(true)
const announcePin = ref(true)
const announceResult = ref<AnnouncementResult | null>(null)
const savedGroupId = ref('')
const savedPinEnabled = ref(false)
const announcing = ref(false)

const sendAnnouncement = async () => {
    if (announcing.value) return
    announceResult.value = null
    if (!announceText.value.trim()) {
        message.error(t('announceTextRequired'))
        return
    }
    if (!announceToSubscribers.value && !announceToGroup.value) {
        message.error(t('announceTargetRequired'))
        return
    }
    if (announceToGroup.value && (!savedGroupId.value || savedGroupId.value !== settings.value.newsGroupChatId.trim())) {
        message.error(t('announceSaveGroup'))
        return
    }
    announcing.value = true
    try {
        const res = await api.fetch(`/admin/telegram/news/announce`, {
            method: 'POST',
            body: JSON.stringify({
                text: announceText.value,
                toSubscribers: announceToSubscribers.value,
                toGroup: announceToGroup.value,
                pin: announcePin.value && announceToGroup.value && savedPinEnabled.value,
                expectedGroupChatId: announceToGroup.value ? savedGroupId.value : undefined,
            }),
        })
        announceResult.value = res
        switch (announcementOutcome(res)) {
            case 'success': message.success(t('announceSuccess')); break
            case 'partial': message.warning(t('announcePartial')); break
            case 'failed': message.error(t('announceFailed')); break
            case 'empty': message.warning(t('announceEmpty')); break
        }
    } catch (error) {
        message.error((error as Error).message || "error");
    } finally {
        announcing.value = false
    }
}

class TelegramSettings {
    enableAllowList: boolean;
    allowList: string[];
    miniAppUrl: string;
    enableGlobalMailPush: boolean;
    globalMailPushList: string[];
    webhookDomain: string = '';
    enableGroupVerify: boolean = false;
    verifyTimeoutMinutes: number = 5;
    verifyMaxAttempts: number = 3;
    verifyWelcomeMessage: string = '';
    enableGroupAntiSpam: boolean = true;
    antiSpamKeywords: string[] = [];
    antiSpamBlockExternalTgLinks: boolean = true;
    antiSpamNewMemberLinkHours: number = 24;
    enableJoinNewsGate: boolean = false;
    newsBotUsername: string = '';
    newsGroupChatId: string = '';
    newsPinAnnouncement: boolean = true;

    constructor(
        enableAllowList: boolean, allowList: string[], miniAppUrl: string,
        enableGlobalMailPush: boolean, globalMailPushList: string[]
    ) {
        this.enableAllowList = enableAllowList;
        this.allowList = allowList;
        this.miniAppUrl = miniAppUrl;
        this.enableGlobalMailPush = enableGlobalMailPush;
        this.globalMailPushList = globalMailPushList;
    }
}

const settings = ref(new TelegramSettings(false, [], '', false, []))

const getSettings = async () => {
    try {
        const res = await api.fetch(`/admin/telegram/settings`)
        Object.assign(settings.value, res)
        savedGroupId.value = settings.value.newsGroupChatId
        savedPinEnabled.value = settings.value.newsPinAnnouncement
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

const saveSettings = async () => {
    try {
        const groupId = settings.value.newsGroupChatId.trim()
        const pinEnabled = settings.value.newsPinAnnouncement
        await api.fetch(`/admin/telegram/settings`, {
            method: 'POST',
            body: JSON.stringify(settings.value),
        })
        savedGroupId.value = groupId
        savedPinEnabled.value = pinEnabled
        message.success(t('successTip'))
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

onMounted(async () => {
    await getSettings();
})
</script>

<template>
    <div class="center">
        <n-card :bordered="false" embedded style="max-width: 800px; overflow: auto;">
            <n-flex justify="end">
                <n-button @click="fetchStatus" secondary>
                    {{ t('status') }}
                </n-button>
                <n-button @click="init" type="primary">
                    {{ t('init') }}
                </n-button>
                <n-button @click="saveSettings" type="primary">
                    {{ t('save') }}
                </n-button>
            </n-flex>
            <n-card :bordered="false" embedded>
                <n-form-item-row :label="t('enableTelegramAllowList')">
                    <n-input-group>
                        <n-checkbox v-model:checked="settings.enableAllowList" style="width: 20%;">
                            {{ t('enable') }}
                        </n-checkbox>
                        <n-select v-model:value="settings.allowList" filterable multiple tag style="width: 80%;"
                            :placeholder="t('telegramAllowList')">
                            <template #empty>
                                <n-text depth="3">
                                    {{ t('manualInputPrompt') }}
                                </n-text>
                            </template>
                        </n-select>
                    </n-input-group>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('enableGlobalMailPush')">
                    <n-input-group>
                        <n-checkbox v-model:checked="settings.enableGlobalMailPush" style="width: 20%;">
                            {{ t('enable') }}
                        </n-checkbox>
                        <n-select v-model:value="settings.globalMailPushList" filterable multiple tag
                            style="width: 80%;" :placeholder="t('globalMailPushList')">
                            <template #empty>
                                <n-text depth="3">
                                    {{ t('manualInputPrompt') }}
                                </n-text>
                            </template>
                        </n-select>
                    </n-input-group>
                    <template #feedback>
                        <n-text depth="3">
                            {{ t('globalMailPushListTip') }}
                        </n-text>
                    </template>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('miniAppUrl')">
                    <n-input v-model:value="settings.miniAppUrl"></n-input>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('webhookDomain')">
                    <n-input v-model:value="settings.webhookDomain"
                        :placeholder="t('webhookDomainPlaceholder')"></n-input>
                    <template #feedback>
                        <n-text depth="3">
                            {{ t('webhookDomainTip') }}
                        </n-text>
                    </template>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('enableGroupVerify')">
                    <n-checkbox v-model:checked="settings.enableGroupVerify">
                        {{ t('enable') }}
                    </n-checkbox>
                    <template #feedback>
                        <n-text depth="3">
                            {{ t('groupVerifyTip') }}
                        </n-text>
                    </template>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('verifyTimeoutMinutes')">
                    <n-input-number v-model:value="settings.verifyTimeoutMinutes" :min="1" :max="60"
                        style="width: 100%;"></n-input-number>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('verifyMaxAttempts')">
                    <n-input-number v-model:value="settings.verifyMaxAttempts" :min="1" :max="10"
                        style="width: 100%;"></n-input-number>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('verifyWelcomeMessage')">
                    <n-input v-model:value="settings.verifyWelcomeMessage" type="textarea"
                        :placeholder="t('verifyWelcomeMessagePlaceholder')"></n-input>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('enableJoinNewsGate')">
                    <n-checkbox v-model:checked="settings.enableJoinNewsGate">
                        {{ t('enable') }}
                    </n-checkbox>
                    <template #feedback>
                        <n-text depth="3">
                            {{ t('joinNewsGateTip') }}
                        </n-text>
                    </template>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('newsBotUsername')">
                    <n-input v-model:value="settings.newsBotUsername"
                        :placeholder="t('newsBotUsernamePlaceholder')"></n-input>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('newsGroupChatId')">
                    <n-input v-model:value="settings.newsGroupChatId"
                        :placeholder="t('newsGroupChatIdPlaceholder')"></n-input>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('newsPinAnnouncement')">
                    <n-checkbox v-model:checked="settings.newsPinAnnouncement">
                        {{ t('enable') }}
                    </n-checkbox>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('enableGroupAntiSpam')">
                    <n-checkbox v-model:checked="settings.enableGroupAntiSpam">
                        {{ t('enable') }}
                    </n-checkbox>
                    <template #feedback>
                        <n-text depth="3">
                            {{ t('groupAntiSpamTip') }}
                        </n-text>
                    </template>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('antiSpamBlockExternalTgLinks')">
                    <n-checkbox v-model:checked="settings.antiSpamBlockExternalTgLinks">
                        {{ t('enable') }}
                    </n-checkbox>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('antiSpamNewMemberLinkHours')">
                    <n-input-number v-model:value="settings.antiSpamNewMemberLinkHours" :min="0" :max="720"
                        style="width: 100%;"></n-input-number>
                </n-form-item-row>
                <br />
                <n-form-item-row :label="t('antiSpamKeywords')">
                    <n-select v-model:value="settings.antiSpamKeywords" filterable multiple tag
                        :placeholder="t('antiSpamKeywords')">
                        <template #empty>
                            <n-text depth="3">
                                {{ t('manualInputPrompt') }}
                            </n-text>
                        </template>
                    </n-select>
                </n-form-item-row>
            </n-card>
            <n-card :bordered="false" embedded :title="t('newsBotTitle')">
                <n-flex justify="end">
                    <n-button @click="fetchNewsStatus" secondary>
                        {{ t('newsStatus') }}
                    </n-button>
                    <n-button @click="initNews" type="primary">
                        {{ t('newsInit') }}
                    </n-button>
                </n-flex>
                <br />
                <n-form-item-row :label="t('announceText')">
                    <n-input v-model:value="announceText" type="textarea" :rows="5"
                        :placeholder="t('announcePlaceholder')"></n-input>
                </n-form-item-row>
                <br />
                <n-flex>
                    <n-checkbox v-model:checked="announceToSubscribers">
                        {{ t('announceToSubscribers') }}
                    </n-checkbox>
                    <n-checkbox v-model:checked="announceToGroup">
                        {{ t('announceToGroup') }} {{ savedGroupId }}
                    </n-checkbox>
                    <n-checkbox :checked="announceToGroup && savedPinEnabled && announcePin"
                        @update:checked="announcePin = $event"
                        :disabled="!announceToGroup || !savedPinEnabled">
                        {{ t('announcePin') }}
                    </n-checkbox>
                </n-flex>
                <br />
                <n-button @click="sendAnnouncement" type="primary" :loading="announcing">
                    {{ t('sendAnnouncement') }}
                </n-button>
                <n-alert v-if="announceResult" style="margin-top: 12px" :show-icon="false">
                    {{ t('announceCounts', { sent: announceResult.subscriberSuccess, failed: announceResult.subscriberFailed, removed: announceResult.subscriberRemoved }) }}
                    <div v-if="announceResult.groupSent">
                        {{ t(announceResult.groupPinned ? 'announcePinned' : 'announcePosted') }}
                    </div>
                    <div v-if="announceResult.groupError">
                        {{ t(announceResult.groupSent ? 'announcePinFailed' : 'announceGroupFailed') }}
                    </div>
                </n-alert>
                <pre v-if="newsStatus.fetched">{{ JSON.stringify(newsStatus, null, 2) }}</pre>
            </n-card>
            <pre v-if="status.fetched">{{ JSON.stringify(status, null, 2) }}</pre>
        </n-card>
    </div>
</template>

<style scoped>
.center {
    display: flex;
    text-align: left;
    place-items: center;
    justify-content: center;
}
</style>
