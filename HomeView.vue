<template>
    <div class="mx-auto flex min-h-full max-w-6xl flex-col px-6 py-7 lg:px-8">
        <!-- Risk dialog -->
        <dialog ref="dialogRef" class="m-auto w-[min(440px,92vw)] rounded-2xl border border-white/[0.1] bg-ink-800 p-0 text-zinc-200 shadow-2xl">
            <div class="p-6">
                <template v-if="dialogKey === 'rpc_message_1'">
                    <div class="mb-3 flex items-center gap-3">
                        <div class="flex size-10 items-center justify-center rounded-xl bg-warn/10 text-warn"><AppIcon name="alert" :size="20" /></div>
                        <h3 class="text-base font-bold text-white">Rich Presence is experimental</h3>
                    </div>
                    <div class="space-y-2 text-[13px] leading-relaxed text-zinc-400">
                        <p>It works, but it tricks Discord by sending an RPC with the real game ID instead of letting Discord detect a running game.</p>
                        <p class="text-warn">This may flag your account as suspicious for self-botting.</p>
                    </div>
                </template>
                <template v-if="dialogKey === 'no_game_selected'">
                    <h3 class="mb-2 text-base font-bold text-white">No game selected</h3>
                    <p class="text-[13px] text-zinc-400">Pick a game from your list first.</p>
                </template>

                <div class="mt-6 flex justify-end gap-2">
                    <button class="btn-ghost" @click="hideDialog()">{{ dialogKey === 'rpc_message_1' ? 'Cancel' : 'OK' }}</button>
                    <button v-if="dialogKey === 'rpc_message_1'" class="btn-primary" @click="continueRPCRisk(selectedGame)">
                        Accept risk &amp; continue
                    </button>
                </div>
            </div>
        </dialog>

        <!-- Header -->
        <header class="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
                <h1 class="text-2xl font-bold tracking-tight text-white">Games</h1>
                <p class="mt-1 text-zinc-500">Add a quest game, hit Play, and let Discord think it is running.</p>
            </div>
            <button
                class="flex cursor-pointer items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] py-1.5 pl-3 pr-2 text-xs text-zinc-400 transition hover:border-white/[0.16] hover:text-zinc-200"
                title="Refetch game list"
                @click="fetchGameList()"
            >
                <span class="size-2 rounded-full" :class="isSyncing ? 'animate-pulse bg-warn' : 'bg-ok'" />
                {{ syncLabel }}
                <span class="flex size-6 items-center justify-center rounded-full bg-white/[0.06]">
                    <AppIcon name="refresh" :size="13" :class="isSyncing ? 'animate-spin' : ''" />
                </span>
            </button>
        </header>

        <!-- Search -->
        <div class="relative z-30 mb-6" ref="searchResultContainerRef">
            <div class="relative">
                <AppIcon name="search" :size="18" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                    ref="searchInputRef"
                    v-model="searchQuery"
                    type="text"
                    placeholder="Search Discord verified games…"
                    class="w-full rounded-2xl border border-white/[0.09] bg-ink-800/80 py-3.5 pl-12 pr-20 text-[14px] text-white placeholder-zinc-600 outline-none transition focus:border-accent/60 focus:ring-4 focus:ring-accent/10"
                    @focus="openSearchResults"
                    @blur="handleSearchBlur"
                />
                <span class="kbd pointer-events-none absolute right-4 top-1/2 -translate-y-1/2">Ctrl K</span>
            </div>

            <div
                v-if="searchResultsIsOpen"
                class="absolute mt-2 max-h-[22rem] w-full overflow-y-auto rounded-2xl border border-white/[0.1] bg-ink-800/95 p-1.5 shadow-2xl backdrop-blur-xl"
                @click="isOnSearchResults = true"
            >
                <template v-if="searchResults.length > 0">
                    <div v-for="game in searchResults" :key="game.item.id"
                        class="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-white/[0.05]">
                        <GameTile :name="game.item.name" :app-id="game.item.id" :icon-hash="game.item.icon_hash" :size="38" />
                        <div class="min-w-0 flex-1">
                            <div class="truncate font-semibold text-zinc-100">{{ game.item.name }}</div>
                            <div class="mt-0.5 flex flex-wrap items-center gap-1">
                                <span class="font-mono text-[11px] text-zinc-600">{{ game.item.id }}</span>
                                <span v-for="os in [...new Set(game.item.executables.map(e => e.os))]" :key="os" class="chip uppercase">{{ os }}</span>
                            </div>
                        </div>
                        <button v-if="!isInList(game.item)" class="btn-primary btn-sm" @click="addGameToList(game.item)">
                            <AppIcon name="plus" :size="14" /> Add
                        </button>
                        <span v-else class="flex items-center gap-1 px-2 text-xs text-ok"><AppIcon name="check" :size="14" /> Added</span>
                    </div>
                </template>
                <div v-else class="px-4 py-8 text-center text-[13px] text-zinc-500">
                    {{ debouncedSearchQuery ? 'No games found.' : 'Start typing a game name to search.' }}
                </div>
            </div>
        </div>

        <!-- Two panes -->
        <div class="grid flex-1 grid-cols-1 items-start gap-5 md:grid-cols-[minmax(240px,320px)_1fr]">
            <!-- Your games -->
            <section class="card p-3">
                <div class="mb-2 flex items-center justify-between px-2 pt-1">
                    <h2 class="section-label">Your games</h2>
                    <span class="chip">{{ gameList.length }}</span>
                </div>

                <div v-if="gameList.length === 0" class="px-4 py-10 text-center">
                    <div class="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-white/[0.04] text-zinc-500"><AppIcon name="games" :size="22" /></div>
                    <p class="text-[13px] text-zinc-500">No games yet.<br />Use the search above to add one.</p>
                </div>

                <div v-if="gameList.length > 0" class="mb-2 flex gap-2 px-1">
                    <button class="btn-primary btn-sm flex-1" :disabled="isBulkBusy || allRunning" @click="playAll">
                        <AppIcon name="play" :size="13" /> Play all
                    </button>
                    <button v-if="runningCount > 0" class="btn-danger btn-sm flex-1" :disabled="isBulkBusy" @click="stopAll">
                        <AppIcon name="stop" :size="13" /> Stop all
                    </button>
                </div>

                <ul v-if="gameList.length > 0" class="space-y-1">
                    <li v-for="game in gameList" :key="game.uid"
                        class="group flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 transition"
                        :class="selectedGame?.uid === game.uid
                            ? 'border-white/20 bg-white/[0.07]'
                            : 'border-transparent hover:bg-white/[0.04]'"
                        @click="selectGame(game)"
                    >
                        <GameTile :name="game.name" :app-id="game.id" :icon-hash="game.icon_hash" :size="40" />
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-1.5">
                                <span class="truncate font-semibold text-zinc-100">{{ game.name }}</span>
                                <IconVerified class="size-4 shrink-0 text-zinc-300" />
                            </div>
                            <div v-if="game.is_running" class="flex items-center gap-1.5 text-xs text-ok">
                                <span class="pulse-ok size-1.5 rounded-full bg-ok" /> Running
                            </div>
                            <div v-else class="font-mono text-[11px] text-zinc-600">{{ game.id }}</div>
                        </div>
                        <button v-if="!game.is_running" class="icon-btn size-7 opacity-0 group-hover:opacity-100"
                            title="Remove" @click.stop="removeGameFromList(game)">
                            <AppIcon name="x" :size="15" />
                        </button>
                    </li>
                </ul>
            </section>

            <!-- Details -->
            <section class="card p-5 md:sticky md:top-0" :key="forceRerenderKey">
                <div v-if="!selectedGame" class="px-4 py-16 text-center">
                    <div class="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-500"><AppIcon name="cpu" :size="24" /></div>
                    <p class="font-semibold text-zinc-300">Select a game</p>
                    <p class="mt-1 text-[13px] text-zinc-500">Choose a game on the left to see how it can be launched.</p>
                </div>

                <template v-else>
                    <div class="flex items-center gap-4">
                        <GameTile :name="selectedGame.name" :app-id="selectedGame.id" :icon-hash="selectedGame.icon_hash" :size="56" />
                        <div class="min-w-0">
                            <h2 class="truncate text-xl font-bold tracking-tight text-white">{{ selectedGame.name }}</h2>
                            <div class="mt-1 flex flex-wrap items-center gap-1.5">
                                <span class="chip font-mono">ID {{ selectedGame.id }}</span>
                                <span v-for="alias in (selectedGame.aliases ?? []).slice(0, 3)" :key="alias" class="chip">{{ alias }}</span>
                                <span v-if="(selectedGame.aliases?.length ?? 0) > 3" class="chip">+{{ selectedGame.aliases!.length - 3 }}</span>
                            </div>
                        </div>
                    </div>

                    <div class="my-5 h-px bg-white/[0.06]" />

                    <h3 class="section-label mb-1 flex items-center gap-2"><AppIcon name="cpu" :size="14" /> Simulate game process</h3>
                    <p class="mb-3 text-[13px] text-zinc-500">Creates a tiny stand-in program with the game's exact name so Discord detects it.</p>
                    <GameExecutables :game="selectedGame"
                        @play="playGame" @stop="stopPlaying" @install_and_play="installAndPlay" />

                    <div class="my-5 h-px bg-white/[0.06]" />

                    <h3 class="section-label mb-1 flex items-center gap-2"><AppIcon name="zap" :size="14" /> Rich Presence</h3>
                    <p class="mb-3 text-[13px] text-zinc-500">
                        Alternative: broadcast the game via Discord RPC without any process. <span class="text-warn">Experimental, higher risk.</span>
                    </p>
                    <button :class="isConnecting || isConnectedToRPC ? 'btn-danger' : 'btn-ghost'" @click="handleTestRPC(selectedGame)">
                        <AppIcon name="zap" :size="15" />
                        {{ isConnecting ? 'Connecting… (click to cancel)' : isConnectedToRPC ? 'Disconnect from Discord' : 'Connect via RPC' }}
                    </button>
                </template>
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, useTemplateRef, shallowRef, provide, watchEffect } from 'vue';
// import gameListData from '../assets/gamelist.json';
import { onClickOutside, refDebounced, onKeyStroke } from '@vueuse/core';
import { useFuse } from '@vueuse/integrations/useFuse'
import { invoke } from '@tauri-apps/api/core';
import { randomString } from '@/utils/random-string';
import { GameActionsProvider, GameExecutable, type Game } from '@/types/types';
import IconVerified from '@/components/IconVerified.vue';
import AppIcon from '@/components/AppIcon.vue';
import GameTile from '@/components/GameTile.vue';
import { pickExecutable, withPathInfo } from '@/utils/executables';
import { isEmpty } from 'lodash-es';
import GameExecutables from '@/components/GameExecutables.vue';
import { GameActionsKey } from '@/constants/constants';
import { path } from '@tauri-apps/api';
import { emit } from '@tauri-apps/api/event';
import { useFetchGameList } from '@/composables/fetch-gamelist';
import { UseFuseOptions } from '@vueuse/integrations';
import Fuse from 'fuse.js';
import { useGlobalState } from '@/composables/app-state';

type DialogKey =
    'none' | 
    'rpc_message_1'|
    'no_game_selected';;

// Game list from JSON file
// const gameDB = ref<Game[]>([]);

const {
    gameDB,
    isLoadingBundled,
    isLoadingDiscord,
    isLoadingGH,
    fetchGameList,
    isReadyGH,
    isReadyBundled,
    isReadyDiscord,
    allFetchDone,
} = useFetchGameList()
const { addLog, nowPlaying } = useGlobalState();
const isSyncing = computed(() => isLoadingGH.value || isLoadingDiscord.value || isLoadingBundled.value);
const syncLabel = computed(() => {
    if (isLoadingGH.value) return 'Syncing from GitHub mirror…';
    if (isLoadingDiscord.value) return 'Syncing from Discord…';
    if (isLoadingBundled.value) return 'Loading bundled list…';
    return `${gameDB.value.length.toLocaleString()} games available`;
});

const dialogRef = useTemplateRef<HTMLDialogElement>('dialogRef');
const searchResultContainerRef = useTemplateRef<HTMLElement>('searchResultContainerRef')
const dialogMessage = ref('');
const isDialogOpen = ref(false);
const dialogKey = ref<DialogKey>('none')
const isConnectedToRPC = ref(false);
const isConnecting = ref(false);

// Search functionality
const searchQuery = shallowRef('');
const debouncedSearchQuery = refDebounced(searchQuery, 300)

const searchResultsIsOpen = ref(false);
const isOnSearchResults = ref(false);

// Game status
const currentlyPlaying = ref<string | null>(null);


const searchInputRef = useTemplateRef<HTMLInputElement>('searchInputRef');
onKeyStroke('k', (e) => {
    if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        searchInputRef.value?.focus();
        openSearchResults();
    }
});

onClickOutside(searchResultContainerRef, () => {
    searchResultsIsOpen.value = false;
})

// const searchResults = computed(() => {
//     if (!debouncedSearchQuery.value) return [];
//     const query = debouncedSearchQuery.value.toLowerCase();
//     return gameDB.value.filter(game =>
//         game.name.toLowerCase().includes(query) ||
//         game.aliases?.some(alias => alias.toLowerCase().includes(query))
//     );
// });

const COPYRIGHT_SYMBOL = '\u00A9';
const TRADEMARK_SYMBOL = '\u2122';
const REGISTERED_SYMBOL = '\u00AE';
const ignoredSymbols = [COPYRIGHT_SYMBOL, TRADEMARK_SYMBOL, REGISTERED_SYMBOL];
const ignoredSymbolsRegex = new RegExp(`[${ignoredSymbols.join('')}]`, 'g');
const fuseOptions = computed<UseFuseOptions<Game>>(() => ({
    fuseOptions: {
        // Prioritize name and aliases for searching, then lastly executables
        keys: [
            { name: 'name', weight: 0.7 },
            { name: 'aliases', weight: 0.2 },
            { name: 'executables.name', weight: 0.1 },
        ],
        getFn: (obj: any, path: string[] | string) => {
            const value = Fuse.config.getFn(obj, path);
            return typeof value === "string"
            ? value.replace(ignoredSymbolsRegex, "")
            : value;
        },
        isCaseSensitive: false,
        threshold: 0.5,        
        // A score of 0indicates a perfect match, while a score of 1 indicates a complete mismatch
        includeScore: true,
        includeMatches: false
    },
    resultLimit: 12,
    matchAllWhenSearchEmpty: false,
}));

const { results: searchResults } = useFuse(debouncedSearchQuery, gameDB, fuseOptions)

// Selected games list
const gameList = ref<Game[]>([]);
// const selectedGame = ref<Game | null>(null);
const selectedGameId = ref<string | null | undefined>(null);

const selectedGame = computed(() => {
    if (!selectedGameId.value) return null;
    const found = gameList.value.find(g => g.uid === selectedGameId.value);
    console.log('selectedGame computed - selectedGameId:', selectedGameId.value, 'found:', found);
    return found || null;
});

function closeSearchResults() {
    searchResultsIsOpen.value = false;
}
function openSearchResults() {
    searchResultsIsOpen.value = true;
}

// Function to add a game to the selected list
function addGameToList(game: Game) {
    if (!gameList.value.some(g => g.id === game.id)) {
        gameList.value.push({
            uid: randomString(),
            ...game
        });
    }

    closeSearchResults();
}

const isInList = (game: Game) => gameList.value.some(g => g.id === game.id);

watchEffect(() => {
    const running = gameList.value.filter(g => g.is_running);
    nowPlaying.value = running.length === 0
        ? null
        : running.length === 1 ? running[0].name : `${running.length} games`;
});

const runningCount = computed(() => gameList.value.filter(g => g.is_running).length);
const allRunning = computed(() => gameList.value.length > 0 && runningCount.value === gameList.value.length);
const isBulkBusy = ref(false);

// Launch every game in the list (one after another)
async function playAll() {
    isBulkBusy.value = true;
    try {
        for (const game of [...gameList.value]) {
            if (game.is_running) continue;
            const executable = pickExecutable(game);
            if (!executable) {
                addLog('warning', `No launchable executable for ${game.name}, skipped`);
                continue;
            }
            const item = game.executables.find(e => e.name === executable.name);
            if (item?.is_installed) {
                await playGame({ game, executable });
            } else {
                await installAndPlay({ game, executable });
            }
        }
    } finally {
        isBulkBusy.value = false;
    }
}

// Stop every running game executable
async function stopAll() {
    isBulkBusy.value = true;
    try {
        for (const game of [...gameList.value]) {
            for (const exe of game.executables.filter(e => e.is_running)) {
                await stopPlaying({ game, executable: withPathInfo(exe) });
            }
        }
    } finally {
        isBulkBusy.value = false;
    }
}

const forceRerenderKey = ref(0); 
// Function to remove a game from the selected list
function removeGameFromList(game: Game) {
    const gameId = game.uid;
    gameList.value = gameList.value.filter(game => game.uid !== gameId);
    if (selectedGame.value?.uid === gameId) { 
        // selectedGame.value = null;
        selectedGameId.value = null;
        forceRerenderKey.value++; 
    }
}

function selectGame(game: Game) {
    // selectedGame.value = game;
    selectedGameId.value = game?.uid;
    searchResultsIsOpen.value = false;
}

function canCreateDummyGame(game: Game | null) {
    if (!game) {
        return false;
    }
    // we can only create a dummy game if the game is not installed or game is not running
    return !game.is_installed
}

function canPlayGame(game: Game | null) {
    if (!game) {
        return false;
    }
    // we can only play a game if the game is installed and not running
    return (game.is_installed && !game.is_running) ?? false;
}

function isExecutableRunning(executable: GameExecutable) {
    // Check if the executable is running
    return executable.is_running ?? false;
}
function isGameExecutableInstalled(executable: GameExecutable) {
    // Check if the executable is installed
    return executable.is_installed ?? false;
}

function isGameInstalled(game: Game | null) {
    if (!game) {
        return false;
    }
    // we can only play a game if the game is installed and not running
    return game.is_installed ?? false;
}


// Create a dummy game
async function createDummyGame(game: Game | null, executable: GameExecutable) {
    if (!game) {
        return;
    }
    const gameUid = game.uid;
    const gameToInstall = gameList.value.find(g => g.uid === gameUid);
    const executableItem = gameToInstall?.executables.find(exe => exe.name === executable.name);
    if (gameToInstall && executableItem) {
        const payload =  { 
            path: executable.path,
            executable_name: executable.filename,
            path_len: executable.segments,
            app_id: Number(gameToInstall.id),
            display_name: gameToInstall.name,
        }
        console.log(payload);
        try {
            const result = await invoke('create_fake_game', payload)
            console.log('Game created:', result);
            addLog('debug', String(result));
        } catch (error) {
            addLog('error', `Could not create dummy game: ${error}`);
            return false;
        }
        gameToInstall.is_installed = true;
        executableItem.is_installed = true;
        return true;
    }
}


async function installAndPlay({game, executable}: {game: Game, executable: GameExecutable}) {
    if (!game) {
        return;
    }
    const gameCreated = await createDummyGame(game, executable);
    if (gameCreated) {
        playGame({game, executable});
    } else {
        console.error('Failed to create game');
        addLog('error', 'Failed to create game');
    }
}
// Play game function
async function playGame({game, executable}: {game: Game, executable: GameExecutable}) {
    if (!game) {
        return;
    }
    const gameUid = game.uid;
    try {
        console.log(`Playing game: ${gameUid}`);
        addLog('info', `Playing game: ${game.name}`);
        addLog('info', `Executable: ${executable.name}`);
        currentlyPlaying.value = game.id;
        // find the game in the list
        const gameToPlay = gameList.value.find(g => g.uid === gameUid);
        const executableItem = gameToPlay?.executables.find(exe => exe.name === executable.name);
        if (gameToPlay && executableItem) {
            const payload =  { 
                name: game.name,
                path: executable.path,
                executable_name: executable.filename,
                path_len: executable.segments,
                app_id: Number(gameToPlay.id),
                exec_path: path.join(executable.path!, executable.filename!),
            } 
            await invoke('run_background_process', payload);
            gameToPlay.is_running = true;
            executableItem.is_running = true; 
        }
        // In a real app, this would invoke a Tauri command to launch the game
       
    } catch (error) {
        console.error('Failed to launch game:', error);
        currentlyPlaying.value = null;
        addLog('error', `Failed to launch ${game.name}: ${error}`);
    }
}

// Stop playing
async function stopPlaying({game, executable}: {game: Game, executable: GameExecutable}) {
    if (!game) {
        return;
    }
    console.log('Stopped playing game');
    const gameUid = game.uid;
    
    currentlyPlaying.value = null;

    const gameToPlay = gameList.value.find(g => g.uid === gameUid);
    const executableItem = gameToPlay?.executables.find(exe => exe.name === executable.name);
    if (gameToPlay && executableItem) {
        try {
            await invoke('stop_process', {
                exec_name: executable.filename!
            })
            addLog('info', `Stopped game process: ${game.name}`);
            addLog('info', `Stopped Executable: ${executable.name}`);
        } catch (error) {
            console.error('Failed to stop game process:', error);
            const errorMessage = (error instanceof Error) ? error.message : String(error);
            addLog('error', 'Failed to stop game process' + errorMessage);
            // Even if stopping fails, we still update the state
            gameToPlay.is_running = false;
            executableItem.is_running = false;
        } finally {
            gameToPlay.is_running = false;
            executableItem.is_running = false;
        }
    }
}

function getExecutables(game: Game) {
    return game.executables.map(exe => exe.name)
}

async function handleTestRPC(game: Game | null) {
    let state = isConnectedToRPC.value ? 'disconnect' : 'connect';

    console.log('Testing RPC for game:', game);
    if (!game && state === 'connect') {
        showDialog('no_game_selected');
        return;
    }
    if (state === 'disconnect' || isConnecting.value) {
        // await invoke('connect_to_discord_rpc_2', { app_id: "0", discord_state: "disconnect" })
        // invoke('connect_to_discord_rpc_3', {
        //     activity_json: JSON.stringify({
        //         app_id: selectedGame.value?.id
        //     }),
        //     action: 'disconnect',
        // })
        emit('event_disconnect');
        
        isConnectedToRPC.value = false;
        game!.is_running = false;
        currentlyPlaying.value = null;
        isConnecting.value = false;
        return;
    }
    showDialog('rpc_message_1');
}

async function continueRPCRisk(game: Game | null) {
    if (!game) {
        return;
    }
    const gameUid = game.uid;
    const gameToTest = gameList.value.find(g => g.uid === gameUid);
    if (gameToTest) {
        console.log('Testing RPC for game:', gameToTest);
        isConnecting.value = true;
        // invoke('connect_to_discord_rpc_2', { app_id: gameToTest.id, discord_state: "connect" })
        invoke('connect_to_discord_rpc_3', {
            activity_json: JSON.stringify({
                app_id: gameToTest.id,
            }),
            action: 'connect',
        })
        .then(() => {
            addLog('info', `RPC connected: ${gameToTest.name}`);
            isConnectedToRPC.value = true;
            gameToTest.is_running = true;
            currentlyPlaying.value = gameToTest.id;
            isConnecting.value = false;
        })

        hideDialog();
    }
}

function handleSearchBlur() {
    setTimeout(() => {
        if (!isOnSearchResults.value) {
            searchResultsIsOpen.value = false;
        }
    }, 200);
}

function showDialog(message: DialogKey) {
    isDialogOpen.value = true;
    dialogMessage.value = message;
    dialogKey.value = message;
    if(!isEmpty(message)) {
        dialogRef.value?.showModal();
    }
}

function hideDialog() {
    dialogRef.value?.close(); 
    dialogMessage.value = '';
    isDialogOpen.value = false;
}


provide<GameActionsProvider>(GameActionsKey, {
    canPlayGame,
    isGameInstalled,
    isExecutableRunning,
    isGameExecutableInstalled,
});
</script>
