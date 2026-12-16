<script setup lang="ts">
import { useGlobalState } from '@/composables/app-state';
import AppIcon from '@/components/AppIcon.vue';

const { logs, clearLogs } = useGlobalState();

const color = {
    info: 'text-sky-400',
    error: 'text-danger',
    warning: 'text-warn',
    debug: 'text-zinc-500',
} as const;
</script>

<template>
    <div class="mx-auto max-w-4xl px-8 py-8">
        <div class="mb-6 flex items-end justify-between">
            <div>
                <h1 class="text-2xl font-bold tracking-tight text-white">Activity</h1>
                <p class="mt-1 text-zinc-500">Everything the app did this session.</p>
            </div>
            <button class="btn-ghost btn-sm" :disabled="logs.length === 0" @click="clearLogs">
                <AppIcon name="trash" :size="14" /> Clear
            </button>
        </div>

        <div class="card selectable overflow-hidden font-mono text-[12px]">
            <div v-if="logs.length === 0" class="px-6 py-14 text-center font-sans text-zinc-500">
                Nothing yet. Launch a game and events will show up here.
            </div>
            <ul v-else class="divide-y divide-white/[0.05]">
                <li v-for="(log, i) in [...logs].reverse()" :key="i" class="flex gap-3 px-4 py-2">
                    <span class="shrink-0 text-zinc-600">{{ new Date(log.timestamp).toLocaleTimeString() }}</span>
                    <span class="w-14 shrink-0 font-semibold uppercase" :class="color[log.type]">{{ log.type }}</span>
                    <span class="min-w-0 break-words text-zinc-300">{{ log.message }}</span>
                </li>
            </ul>
        </div>
    </div>
</template>
