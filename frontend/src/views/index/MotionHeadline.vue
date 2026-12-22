<script setup>
import { computed } from 'vue'
import { usePreferredReducedMotion } from '@vueuse/core'

const props = defineProps({ headline: String, highlight: String })
const motion = usePreferredReducedMotion()

// Keep Latin words intact and let Chinese and Japanese punctuation travel
// with the preceding character. Real spaces allow natural line wrapping.
function split(text) {
    if (motion.value === 'reduce') return [text]
    if (/\s/u.test(text)) return text.split(/(\s+)/u)
    return text.match(/.[，。！？、]?/gu) || []
}

const leading = computed(() => split(props.headline))
const accent = computed(() => split(props.highlight))
</script>

<template>
    <h1 :aria-label="headline + ' ' + highlight">
        <span aria-hidden="true">
            <span v-for="(token, i) in leading" :key="i" :class="{ token: token.trim() }"
                :style="{ '--i': i }">{{ token }}</span>
            <span class="entry-highlight">
                <span v-for="(token, i) in accent" :key="i" :class="{ token: token.trim() }"
                    :style="{ '--i': leading.length + i }">{{ token }}</span>
            </span>
        </span>
    </h1>
</template>

<style scoped>
.entry-highlight {
    background: linear-gradient(transparent 62%, var(--nb-yellow) 62% 94%, transparent 94%);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
}
@media (prefers-reduced-motion: no-preference) {
    .token {
        display: inline-block;
        animation: reveal .36s var(--nb-spring) backwards;
        animation-delay: min(calc(var(--i) * 36ms), .4s);
    }
    .entry-highlight {
        background-repeat: no-repeat;
        animation: highlight .42s .2s ease-out backwards;
    }
    @keyframes reveal {
        from { opacity: 0; transform: translateY(.38em) rotate(3deg); }
        60% { opacity: 1; }
    }
    @keyframes highlight { from { background-size: 0 100%; } to { background-size: 100% 100%; } }
}
</style>
