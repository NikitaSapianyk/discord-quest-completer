<script setup lang="ts">
import { watch } from 'vue';
import { Pages, useGlobalState } from '@/composables/app-state';
import AppIcon from '@/components/AppIcon.vue';

const { page, setPage, nowPlaying, toast, dismissToast } = useGlobalState();

const nav = [
    { id: Pages.HOME, label: 'Games', icon: 'games' },
    { id: Pages.ACTIVITY, label: 'Activity', icon: 'activity' },
    { id: Pages.PLAYGROUND, label: 'Playground', icon: 'flask' },
    { id: Pages.SETTINGS, label: 'Settings', icon: 'settings' },
] as const;

let toastTimer: ReturnType<typeof setTimeout> | null = null;
watch(toast, (t) => {
    if (toastTimer) clearTimeout(toastTimer);
    if (t) toastTimer = setTimeout(dismissToast, 5000);
});
</script>

<template>
    <div class="relative flex h-dvh overflow-hidden bg-ink-950">
        <!-- ambient glow -->
        <div class="pointer-events-none absolute -top-40 left-1/3 h-[420px] w-[620px] rounded-full bg-accent/[0.07] blur-[120px]" />

        <!-- Sidebar -->
        <aside class="relative z-10 flex w-[68px] shrink-0 flex-col border-r border-white/[0.06] bg-ink-900/80 backdrop-blur lg:w-[232px]">
            <div class="flex items-center gap-3 px-4 pb-5 pt-5 max-lg:justify-center max-lg:px-0">
                <img src="/logo.png" alt="Logo" class="size-9 shrink-0 object-contain drop-shadow-[0_0_14px_rgb(139_123_255/0.35)]" />
                <div class="hidden leading-tight lg:block">
                    <div class="text-[15px] font-bold tracking-tight text-white">Quest Completer</div>
                    <div class="text-[11px] text-zinc-500">for Discord</div>
                </div>
            </div>

            <nav class="flex flex-1 flex-col gap-1 px-3">
                <button
                    v-for="item in nav"
                    :key="item.id"
                    :title="item.label"
                    class="group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition max-lg:justify-center"
                    :class="page === item.id
                        ? 'bg-white/[0.07] text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)]'
                        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'"
                    @click="setPage(item.id)"
                >
                    <AppIcon :name="item.icon" :size="18" :class="page === item.id ? 'text-accent' : ''" />
                    <span class="hidden lg:inline">{{ item.label }}</span>
                </button>
            </nav>

            <!-- Status -->
            <div class="m-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 max-lg:flex max-lg:justify-center max-lg:p-2.5">
                <div class="flex items-center gap-2.5">
                    <span
                        class="size-2.5 shrink-0 rounded-full"
                        :class="nowPlaying ? 'pulse-ok bg-ok' : 'bg-zinc-600'"
                    />
                    <div class="hidden min-w-0 lg:block">
                        <div class="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                            {{ nowPlaying ? 'Now playing' : 'Idle' }}
                        </div>
                        <div class="truncate text-[13px] text-zinc-200">{{ nowPlaying ?? 'No game running' }}</div>
                    </div>
                </div>
            </div>
        </aside>

        <!-- Content -->
        <main class="relative z-10 min-w-0 flex-1 overflow-y-auto">
            <slot />
        </main>

        <!-- Toast -->
        <Transition
            enter-active-class="transition duration-200 ease-out"
            leave-active-class="transition duration-150 ease-in"
            enter-from-class="translate-y-3 opacity-0"
            leave-to-class="translate-y-3 opacity-0"
        >
            <div
                v-if="toast"
                :key="toast.id"
                class="absolute bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-danger/30 bg-ink-800/95 p-3.5 pr-2 shadow-2xl backdrop-blur"
            >
                <AppIcon name="alert" :size="18" class="mt-0.5 text-danger" />
                <p class="selectable text-[13px] text-zinc-200">{{ toast.message }}</p>
                <button class="icon-btn size-6" @click="dismissToast"><AppIcon name="x" :size="14" /></button>
            </div>
        </Transition>
    </div>
</template>
