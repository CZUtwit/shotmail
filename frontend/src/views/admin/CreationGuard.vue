<script setup>
import { computed } from 'vue'
import { ShieldOutlined, LockOutlined } from '@vicons/material'
import { useScopedI18n } from '@/i18n/app'
import CreationBlocks from './CreationBlocks.vue'

const guard = defineModel({ required: true })
const props = defineProps({ saved: { type: Object, required: true } })
const { t } = useScopedI18n('views.admin.IpBlacklistSettings')
const fields = { windowMinutes: 1440, maxRequests: 500, blockMinutes: 43200 }
const dirty = computed(() => Object.keys(props.saved).some(key => guard.value[key] !== props.saved[key]))
const complete = computed(() => Object.keys(fields).every(key => guard.value[key] > 0))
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
                        :disabled="!guard.enabled && complete" :min="1" :max="max" :precision="0" :show-button="false" />
                </div>
            </div>
            <div aria-live="polite">
                <Transition name="rule">
                    <p v-if="saved.enabled && !guard.enabled" class="warning">{{ t('clearWarning') }}</p>
                    <p v-else-if="guard.enabled && complete" class="summary">
                        {{ t('rule', { window: guard.windowMinutes, number: guard.maxRequests + 1, minutes: guard.blockMinutes }) }}
                    </p>
                </Transition>
            </div>
            <div v-if="dirty" class="draft">
                <strong>{{ t('dirty') }}</strong>
                <n-button @click="guard = { ...saved }">{{ t('undo') }}</n-button>
            </div>
        </div>
        <div class="blocks">
            <CreationBlocks v-if="saved.enabled" />
            <template v-else>
                <h3>{{ t('blocks') }}</h3>
                <div class="inactive">
                    <span class="lock" aria-hidden="true"><n-icon size="34" :component="LockOutlined" /></span>
                    <p>{{ t('inactive') }}</p>
                </div>
            </template>
        </div>
    </section>
</template>

<style scoped>
.guard {
    container-type: inline-size;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.16fr);
    gap: 16px;
    margin-bottom: 20px;
}
.policy, .blocks {
    border: 2px solid var(--nb-line);
    border-radius: 14px;
    padding: 16px;
    background: var(--nb-soft-blue);
    overflow-wrap: anywhere;
    min-width: 0;
}
.policy { container-type: inline-size; align-self: start; }
.blocks { background: var(--nb-surface); display: flex; flex-direction: column; }
header, h3, .draft {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin: 0;
    flex-wrap: wrap;
}
header { min-height: 44px; }
h3 { font-size: 18px; font-weight: 850; justify-content: start; }
p { margin: 10px 0 0; line-height: 1.6; }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 16px; }
.fields > div { display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; font-weight: 700; }
.summary, .warning { padding: 10px 12px; border-radius: 8px; font-weight: 650; background: var(--nb-soft-yellow); }
.warning { background: var(--nb-soft-pink); }
.draft { margin-top: 12px; }
.inactive {
    display: grid;
    flex: 1;
    justify-items: center;
    align-content: center;
    margin-top: 14px;
    padding: 20px 12px;
    text-align: center;
    text-wrap: balance;
    background: var(--nb-surface-2);
    border-radius: 10px;
}
.lock {
    display: grid;
    place-items: center;
    background: var(--nb-yellow);
    border: 2px solid var(--nb-line);
    border-radius: 16px;
    box-shadow: var(--nb-shadow-sm);
    width: 52px;
    height: 52px;
    transform: rotate(-7deg);
}
@media (prefers-reduced-motion: no-preference) {
    .rule-enter-active { transition: opacity .2s, transform .2s; }
    .rule-enter-from { opacity: 0; transform: translateY(-5px); }
    .lock { animation: settle .38s ease-out; }
    @keyframes settle {
        from { transform: translateY(-6px) rotate(12deg); }
        70% { transform: rotate(-12deg); }
    }
}
@container (max-width: 880px) {
    .guard > div { grid-column: 1 / -1; }
}
@container (max-width: 470px) {
    .policy, .blocks { padding: 12px; }
    .fields { grid-template-columns: minmax(0, 1fr); }
    .fields > div { flex-direction: row; align-items: center; justify-content: space-between; }
    .fields .n-input-number { flex: 0 0 40%; }
}
</style>
