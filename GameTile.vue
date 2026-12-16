<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = withDefaults(defineProps<{
    name: string;
    size?: number;
    /** Discord application id + icon hash -> official game icon from Discord's CDN */
    appId?: string;
    iconHash?: string | null;
}>(), { size: 40 });

const failed = ref(false);
watch(() => [props.appId, props.iconHash], () => (failed.value = false));

const iconUrl = computed(() =>
    props.appId && props.iconHash && !failed.value
        ? `https://cdn.discordapp.com/app-icons/${props.appId}/${props.iconHash}.png?size=128`
        : null
);

// Fallback: deterministic neutral tile with the first letter
const letter = computed(() => (props.name.replace(/[^\p{L}\p{N}]/gu, '')[0] ?? '?').toUpperCase());
const radius = computed(() => props.size * 0.19 + 'px');
</script>

<template>
    <img
        v-if="iconUrl"
        :src="iconUrl"
        :alt="name"
        :width="size"
        :height="size"
        loading="lazy"
        class="shrink-0 bg-ink-700 object-cover"
        :style="{ width: size + 'px', height: size + 'px', borderRadius: radius, boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.1)' }"
        @error="failed = true"
    />
    <div
        v-else
        class="flex shrink-0 items-center justify-center bg-gradient-to-br from-zinc-700 to-zinc-900 font-bold text-zinc-200"
        :style="{ width: size + 'px', height: size + 'px', borderRadius: radius, fontSize: size * 0.42 + 'px', boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.1)' }"
    >
        {{ letter }}
    </div>
</template>
