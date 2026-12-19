<script setup>
import { useMediaQuery } from '@vueuse/core'

const interactive = useMediaQuery('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')

// Measure the stationary frame, never the tilted SVG, to avoid pointer feedback.
function tilt(event) {
    if (!interactive.value || event.pointerType === 'touch') return
    const frame = event.currentTarget
    const box = frame.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    frame.style.setProperty('--light-x', x * 100 + '%')
    frame.style.setProperty('--light-y', y * 100 + '%')
    frame.style.setProperty('--tilt-x', (0.5 - y) * 15 + 'deg')
    frame.style.setProperty('--tilt-y', (x - 0.5) * 20 + 'deg')
}
</script>

<template>
    <div class="mail-art" aria-hidden="true" @pointermove="tilt">
        <svg viewBox="0 0 460 272" fill="none" stroke="var(--nb-line)" stroke-width="4.5"
            stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">
            <!-- The open flap and the two folds share the same lower edge. -->
            <path class="flight-trail" d="M25 187c53 37 100 0 62-13-26-9-50 41 47 43" stroke-width="3" stroke-dasharray="6 9" />
            <g transform="rotate(-9 230 143)">
                <path fill="var(--nb-line)" d="M118 116 218 39q12-9 24 0l100 77v110q0 17-17 17H135q-17 0-17-17Z"
                    transform="translate(6 8)" />
                <path fill="var(--nb-blue)" d="M118 116 218 39q12-9 24 0l100 77v110q0 17-17 17H135q-17 0-17-17Z" />
                <path fill="var(--nb-surface)" d="M144 158V52q0-12 12-12h116l44 44v75l-86 44Z" />
                <path fill="var(--nb-soft-blue)" d="M272 40v32q0 12 12 12h32Z" />
                <g fill="var(--nb-line)" stroke="none">
                    <rect x="196" y="95" width="11" height="22" rx="5.5" />
                    <rect x="249" y="95" width="11" height="22" rx="5.5" />
                </g>
                <path d="M212 122q16 19 32 0" />
                <path stroke="var(--nb-pink)" stroke-width="10" d="M181 118h8m78 0h8" />
                <path fill="var(--nb-blue)" d="M118 116 230 190l112-74v110q0 17-17 17H135q-17 0-17-17Z" />
                <path fill="var(--nb-soft-blue)" d="m122 237 95-69q13-10 26 0l95 69q-6 6-13 6H135q-7 0-13-6Z" />
                <path fill="var(--nb-yellow)" d="m247 153-46 54h29l-9 36 45-57h-28Z" />
                <path d="M77 120h24m-48 22h42m-26 22h31" />
            </g>
            <g class="at-stamp" transform="rotate(14 349 78)">
                <circle cx="353" cy="83" r="34" fill="var(--nb-line)" />
                <circle cx="349" cy="78" r="34" fill="var(--nb-pink)" />
                <path d="M359 95a20 20 0 1 1 9-16c0 10-13 13-13 4V69m0 9a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z" />
            </g>
            <path class="spark" fill="var(--nb-mint)" d="M90 23q3 25 26 28-23 3-26 28-4-25-27-28 23-3 27-28Z" />
            <path class="spark" fill="var(--nb-yellow)" d="M399 143q4 25 26 28-22 3-26 28-4-25-26-28 22-3 26-28Z" />
            <path d="M385 220v20m-10-10h20M175 16v18m-9-9h18M400 99l17-6m-23-12 10-14" />
            <circle cx="47" cy="87" r="6" fill="var(--nb-pink)" stroke-width="3" />
            <circle cx="337" cy="244" r="6" fill="var(--nb-mint)" stroke-width="3" />
        </svg>
    </div>
</template>

<style scoped>
.mail-art { position: relative; isolation: isolate; }
svg { display: block; width: 100%; height: auto; pointer-events: none; }
@media (prefers-reduced-motion: no-preference) {
    .mail-art { animation: arrive .55s cubic-bezier(.2,.8,.25,1.1); }
    .spark {
        transform-box: fill-box;
        transform-origin: center;
        animation: glint .55s .18s backwards;
    }
    .spark + .spark { animation-delay: .28s; }
    .flight-trail { animation: trail .68s ease-out; }
    @keyframes arrive {
        from { opacity: 0; transform: translate(-10px, 10px) rotate(-3deg); }
    }
    @keyframes glint {
        from { transform: rotate(-38deg) scale(.15); }
        65% { transform: scale(1.18); }
    }
    @keyframes trail { from { stroke-dashoffset: 45; } }
}
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    .mail-art::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: -1;
        opacity: 0;
        background: radial-gradient(circle at var(--light-x, 50%) var(--light-y, 50%), #fff, transparent 44%);
        mask-image: radial-gradient(ellipse, black 40%, transparent 72%);
        transition: opacity .26s ease;
    }
    .mail-art:hover::before { opacity: .92; }
    svg { transition: transform .32s ease-out; }
    .mail-art:hover svg {
        transform: perspective(650px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)) scale(1.035);
        transition-duration: .14s;
    }
    .at-stamp { transition: translate .35s cubic-bezier(.2,.9,.3,1.6); }
    .mail-art:hover .at-stamp { translate: 4px -6px; }
}
</style>
