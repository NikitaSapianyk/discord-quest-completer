<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { invoke } from '@tauri-apps/api/core';
import { getVersion } from '@tauri-apps/api/app';
import { openUrl } from '@tauri-apps/plugin-opener';
import { useGlobalState } from '@/composables/app-state';
import AppIcon from '@/components/AppIcon.vue';

const { addLog, showToast } = useGlobalState();
const version = ref('');
const confirmClear = ref(false);

onMounted(async () => {
    try { version.value = await getVersion(); } catch { /* browser preview */ }
});

async function openFolder() {
    try { await invoke('open_games_folder'); }
    catch (e) { addLog('error', String(e)); }
}

async function clearGames() {
    if (!confirmClear.value) {
        confirmClear.value = true;
        setTimeout(() => (confirmClear.value = false), 4000);
        return;
    }
    confirmClear.value = false;
    try {
        await invoke('clear_games');
        addLog('info', 'Removed all generated dummy games');
        showToast('info', 'Dummy games removed. They will be re-created when needed.');
    } catch (e) { addLog('error', String(e)); }
}
</script>

<template>
    <div class="mx-auto max-w-3xl px-8 py-8">
        <h1 class="text-2xl font-bold tracking-tight text-white">Settings</h1>
        <p class="mb-6 mt-1 text-zinc-500">Storage and information about the app.</p>

        <section class="card mb-5 p-5">
            <h2 class="section-label mb-3">Storage</h2>
            <p class="mb-4 text-zinc-400">
                The app is a single portable file. The tiny stand-in programs it creates for games are kept in your user data folder
                (<span class="font-mono text-zinc-300">%LOCALAPPDATA%\me.markterence.discordquestcompleter\games</span>),
                so nothing is ever created next to the exe.
            </p>
            <div class="flex flex-wrap gap-2">
                <button class="btn-ghost" @click="openFolder"><AppIcon name="folder" :size="16" /> Open folder</button>
                <button :class="confirmClear ? 'btn-danger' : 'btn-ghost'" @click="clearGames">
                    <AppIcon name="trash" :size="16" />
                    {{ confirmClear ? 'Click again to confirm' : 'Remove all dummy games' }}
                </button>
            </div>
            <p class="mt-3 text-xs text-zinc-600">Stop running games first, otherwise Windows will refuse to delete them.</p>
        </section>

        <section class="card mb-5 p-5">
            <h2 class="section-label mb-3">About</h2>
            <div class="flex items-center gap-4">
                <img src="/logo.png" class="size-14 object-contain" alt="" />
                <div class="flex-1">
                    <div class="font-semibold text-white">Discord Quest Completer</div>
                    <div class="text-zinc-500">Version {{ version || '—' }}</div>
                </div>
                <button class="btn-ghost btn-sm" @click="openUrl('https://github.com/markterence/discord-quest-completer')">
                    <AppIcon name="github" :size="14" /> Source <AppIcon name="external" :size="12" />
                </button>
            </div>
        </section>

        <section class="rounded-2xl border border-warn/25 bg-warn/[0.05] p-5">
            <div class="mb-2 flex items-center gap-2 text-warn"><AppIcon name="alert" :size="16" /><span class="font-semibold">Disclaimer</span></div>
            <p class="text-[13px] leading-relaxed text-zinc-400">
                This tool is for educational and personal use. It simulates running games, which may go against Discord's Terms of Service
                and can put your account at risk. Not affiliated with or endorsed by Discord. Use at your own risk.
            </p>
        </section>
    </div>
</template>
