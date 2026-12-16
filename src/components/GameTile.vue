<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 40 });

// Deterministic hue from the game name so every game gets a stable "cover" colour
const hue = computed(() => {
    let h = 0;
    for (const ch of props.name) h = (h * 31 + ch.charCodeAt(0)) % 360;
    return h;
});
const letter = computed(() => (props.name.replace(/[^\p{L}\p{N}]/gu, '')[0] ?? '?').toUpperCase());
</script>

<template>
    <div
        class="flex shrink-0 items-center justify-center font-bold text-white/95 shadow-inner"
        :style="{
            width: size + 'px',
            height: size + 'px',
            borderRadius: size * 0.28 + 'px',
            fontSize: size * 0.42 + 'px',
            background: `linear-gradient(145deg, hsl(${hue} 60% 42%), hsl(${(hue + 40) % 360} 55% 24%))`,
            boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.12)',
        }"
    >
        {{ letter }}
    </div>
</template>
