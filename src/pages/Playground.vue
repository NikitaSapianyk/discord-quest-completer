<template>
    <div class="mx-auto max-w-3xl px-8 py-8">
        <h1 class="text-2xl font-bold tracking-tight text-white">Playground</h1>
        <p class="mb-6 mt-1 text-zinc-500">Developer sandbox for testing Rich Presence.</p>
        <div class="card p-5">
            <p class="mb-4 text-zinc-400">Sends a sample "Watching" activity using a test application ID. Discord must be running.</p>
            <button :class="isConnected ? 'btn-danger' : 'btn-primary'" @click="discordTest">
                {{ isConnected ? 'Disconnect' : 'Send test activity' }}
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { invoke } from '@tauri-apps/api/core';
import { emit } from '@tauri-apps/api/event';

const ActivityKind = {
    Playing: 0,
    Listening: 2,
    Watching: 3,
    Competing: 5
} as const;

const isConnected = ref(false);


function discordTest() {

    const appIdCode = '1361728268088381706';

    if (isConnected.value) {
        console.log('Disconnecting from Discord');
        emit('event_disconnect');
        isConnected.value = false;
        return;
    }

    invoke('connect_to_discord_rpc_3', {
        activity_json: JSON.stringify({
            app_id: appIdCode,
            details: 'Jhabol',
            // details: 'xmonad -> dwm -> spectrwm -> i3 -> bspwm -> qtile -> hyrpland -> xfce -> gnome -> sway',
            state: "/jhabol",
            activity_kind: ActivityKind.Watching,
            timestamp: createAgoTimestamp('1h 30m')
        }),
        action: 'connect',
    });
    isConnected.value = true;
}

// function to create timestamp behind current time.
// example: input is `4h 30m` means timestamp should start from 4 hours and 30 minutes behind current time.
function createAgoTimestamp(input: string) {
    const time = input.split(' ');
    let hours = 0;
    let minutes = 0;

    for (let i = 0; i < time.length; i++) {
        if (time[i].includes('h')) {
            hours = parseInt(time[i]);
        } else if (time[i].includes('m')) {
            minutes = parseInt(time[i]);
        }
    }

    const date = new Date();
    date.setHours(date.getHours() - hours);
    date.setMinutes(date.getMinutes() - minutes);

    return Math.floor(date.getTime() / 1000);
}


onMounted(() => {

})

</script>

<style scoped></style>