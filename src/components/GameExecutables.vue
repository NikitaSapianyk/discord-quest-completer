<template>
    <div>
        <p v-if="isMac" class="mb-3 text-xs text-zinc-500">
            A small game window opens while playing. Discord on macOS usually only detects apps with a visible window.
        </p>

        <p v-if="usingCrossPlatformFallback" class="mb-3 rounded-lg border border-warn/25 bg-warn/[0.06] px-3 py-2 text-xs text-warn">
            No executable is registered for your OS. Using another platform's executable name as a fallback.
        </p>

        <p v-if="filteredExecutables.length === 0" class="rounded-lg border border-warn/25 bg-warn/[0.06] px-3 py-2 text-[13px] text-warn">
            Discord has no launchable executables registered for this game on your platform ({{ currentPlatform }}).
        </p>

        <ul class="space-y-2">
            <li v-for="executable in filteredExecutables" :key="executable.name"
                class="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5 pl-3 transition hover:border-white/[0.13]">
                <span class="chip shrink-0 uppercase">{{ executable.os }}</span>

                <div class="relative min-w-0 flex-1">
                    <div class="fade-right scrollbar-none flex flex-nowrap items-center gap-1 overflow-x-auto pr-6 font-mono text-[11px]">
                        <template v-for="(section, i) in splitExecutableName(executable)" :key="i">
                            <span v-if="i > 0" class="text-zinc-700">/</span>
                            <span class="whitespace-nowrap"
                                :class="i === splitExecutableName(executable).length - 1 ? 'font-semibold text-zinc-100' : 'text-zinc-500'">
                                {{ section }}
                            </span>
                        </template>
                    </div>
                </div>

                <button
                    class="btn-sm shrink-0"
                    :class="gameActions?.isExecutableRunning(executable) ? 'btn-danger' : 'btn-primary'"
                    @click="handleLaunch(executable)"
                >
                    <AppIcon :name="gameActions?.isExecutableRunning(executable) ? 'stop' : 'play'" :size="13" />
                    {{ gameActions?.isExecutableRunning(executable) ? 'Stop' : 'Play' }}
                </button>
            </li>
        </ul>
    </div>
</template>

<script setup lang="ts">
import { EXECUTABLE_OS, GameActionsKey, getCurrentOS, isMacOS } from '@/constants/constants';
import { GameActionsProvider, type Game, type GameExecutable } from '@/types/types';
import { path } from '@tauri-apps/api';
import { computed, inject } from 'vue';
import AppIcon from '@/components/AppIcon.vue';

const props = defineProps<{
    game: Game
}>();

const emit = defineEmits<{
    play: [{game: Game, executable: GameExecutable}]
    stop: [{game: Game, executable: GameExecutable}]
    install_and_play: [{game: Game, executable: GameExecutable}]
}>();

const gameActions = inject<GameActionsProvider>(GameActionsKey);

function isValidPath(name: string) {
    const illegalChars = ['>', '<', ':', '"', '|', '?', '*'];
    return !illegalChars.some(char => name.includes(char));
}

const validExecutables = computed(() =>
    props.game.executables.filter(executable => isValidPath(executable.name))
);

const currentPlatform = getCurrentOS();

const isMac = isMacOS();

const filteredExecutables = computed(() => {
    const platformMatches = validExecutables.value.filter(
        executable => executable.os === currentPlatform
    );

    if (platformMatches.length > 0) {
        return platformMatches;
    }

    return validExecutables.value;
});

const usingCrossPlatformFallback = computed(() => {
    if (validExecutables.value.length === 0) {
        return false;
    }

    return !validExecutables.value.some(executable => executable.os === currentPlatform);
    // return props.game.executables.filter(executable => {
    //     // Filter for current platform only
    //     return executable.os === currentPlatform && !isValidPath(executable.name);
    // });
});

function splitExecutableName(executable: GameExecutable) {
    const allSections = executable.name.split(/\\|\//);
    
    const last = executable.name.split(/\\|\//).pop();
    // remove file extension if there was none, just return the last section
    const name = last?.split('.').slice(0, -1).join('.') || last;
    return [
        ...allSections.slice(0, -1),
        name,
    ];
}

function getExecutablePath(executable: GameExecutable) {
    const allSections = executable.name.split(/\\|\//);
    const last = executable.name.split(/\\|\//).pop();
    // remove file extension if there was none, just return the last section
    const name = last?.split('.').slice(0, -1).join('.') || last;
    return [
        ...allSections.slice(0, -1)
    ].join(path.sep())
}

function getFilename(executable: GameExecutable) {
    const last = executable.name.split(/\\|\//).pop();
    // remove file extension if there was none, just return the last section
    return last;
}

function handleLaunch(executable: GameExecutable) {
    // Handle the launch logic here
    console.log('Launching game:', props.game);
    if(executable.is_running) {
        emit('stop', {
            game: props.game,
            executable: {
                path: getExecutablePath(executable),
                segments: splitExecutableName(executable).length,
                filename: getFilename(executable),
                ...executable
            },
        });
    } else {
        if (!gameActions?.isGameExecutableInstalled(executable)) {
            emit('install_and_play', {
                game: props.game,
                executable: {
                    path: getExecutablePath(executable),
                    segments: splitExecutableName(executable).length,
                    filename: getFilename(executable),
                    ...executable
                },
            });
        } else {
            emit('play', {
                game: props.game,
                executable: {
                    path: getExecutablePath(executable),
                    segments: splitExecutableName(executable).length,
                    filename: getFilename(executable),
                    ...executable
                },
            });
        }
     
    }
    
}

</script>

<style scoped>
.fade-right {
    -webkit-mask-image: linear-gradient(to right, black 85%, transparent 100%);
    mask-image: linear-gradient(to right, black 85%, transparent 100%);
}

.scrollbar-none {
    scrollbar-width: none;
    -ms-overflow-style: none;
}

.scrollbar-none::-webkit-scrollbar {
    display: none;
}
</style>
