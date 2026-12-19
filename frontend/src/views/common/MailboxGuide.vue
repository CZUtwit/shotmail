<script setup>
import { useScopedI18n } from '@/i18n/app'
import { KeyRound, LightbulbOutlined, MailOutlineOutlined } from '@vicons/material'
import MailIllustration from '../index/MailIllustration.vue'

defineProps({
    mode: { type: String, required: true },
    preview: { type: String, default: '' },
})
const { t } = useScopedI18n('views.common.Login')
</script>

<template>
    <aside class="mailbox-guide" :class="{ composing: mode === 'register' }">
        <div class="guide-picture" aria-hidden="true">
            <MailIllustration />
        </div>
        <div :key="mode" class="guide-copy">
            <h2 v-if="mode === 'register'"><n-icon :component="MailOutlineOutlined" />{{ t('preview') }}</h2>
            <h2 v-else-if="mode === 'password'"><n-icon :component="KeyRound" />{{ t('passwordGuide') }}</h2>
            <h2 v-else><n-icon :component="LightbulbOutlined" />{{ t('credentialGuide') }}</h2>
            <p v-if="mode === 'register'">
                <bdi v-if="preview" class="preview-address">{{ preview }}</bdi>
                <span v-else>{{ t('noDomains') }}</span>
            </p>
            <p v-else>{{ t(mode === 'password' ? 'passwordAdvice' : 'credentialAdvice') }}</p>
        </div>
    </aside>
</template>

<style scoped>
.mailbox-guide {
    display: flex;
    flex-direction: column;
    min-width: 0;
    border: 2px solid var(--nb-line);
    border-radius: 18px;
    background: var(--nb-surface);
    box-shadow: var(--nb-shadow);
    overflow: hidden;
    text-align: left;
}
.guide-picture {
    flex: 1;
    display: grid;
    place-items: center;
    min-height: 190px;
    padding: 14px;
    background-color: var(--nb-soft-blue);
    background-image: radial-gradient(#17295524 1.2px, transparent 1.2px);
    background-size: 17px 17px;
    border-bottom: 2px solid var(--nb-line);
    transition: background-color .24s;
}
.composing .guide-picture { background-color: var(--nb-mint); }
.mail-art { width: min(100%, 380px); }
.guide-copy { padding: 20px clamp(18px, 2vw, 30px) 24px; }
.guide-copy h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
    font-size: 19px;
    font-weight: 850;
    line-height: 1.4;
}
.guide-copy .n-icon { font-size: 24px; flex: none; }
.guide-copy p {
    font-size: 15px;
    font-weight: 550;
    line-height: 1.65;
    margin: 0;
    overflow-wrap: anywhere;
}
.preview-address {
    font: 700 16px/1.6 ui-monospace, monospace;
    background: var(--nb-soft-yellow);
    box-decoration-break: clone;
    padding: 2px 4px;
}
@container (max-width: 840px) {
    .mailbox-guide { flex-direction: row; }
    .guide-copy { flex: 1; min-width: 0; padding: 16px; }
    .guide-copy h2 { font-size: 17px; }
    .guide-picture {
        min-height: 0;
        padding: 4px;
        flex: 0 0 28%;
        border-bottom: 0;
        border-right: 2px solid var(--nb-line);
    }
    .mail-art { width: min(100%, 178px); }
}
@container (max-width: 480px) {
    .guide-copy { padding: 14px; }
    .guide-copy .n-icon { display: none; }
    .guide-picture { flex-basis: 24%; padding: 0; }
    .mail-art { width: 120%; max-width: none; justify-self: center; }
}
</style>
