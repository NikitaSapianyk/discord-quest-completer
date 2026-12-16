<script setup lang="ts">
import { computed } from 'vue';

type Node = { tag: string; attrs: Record<string, string | number> };

const props = withDefaults(defineProps<{ name: string; size?: number; stroke?: number }>(), {
    size: 18,
    stroke: 2,
});

const p = (d: string): Node => ({ tag: 'path', attrs: { d } });

// Simple 24x24 outline icon set (stroke based, inherits currentColor)
const ICONS: Record<string, Node[]> = {
    games: [
        p('M6 11h4'), p('M8 9v4'), p('M15 12h.01'), p('M18 10h.01'),
        p('M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z'),
    ],
    activity: [{ tag: 'polyline', attrs: { points: '4 17 10 11 4 5' } }, p('M12 19h8')],
    flask: [
        p('M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2'),
        p('M8.5 2h7'), p('M7 16h10'),
    ],
    settings: [
        p('M21 4h-7'), p('M10 4H3'), p('M21 12h-9'), p('M8 12H3'), p('M21 20h-5'), p('M12 20H3'),
        p('M14 2v4'), p('M8 10v4'), p('M16 18v4'),
    ],
    search: [{ tag: 'circle', attrs: { cx: 11, cy: 11, r: 8 } }, p('m21 21-4.3-4.3')],
    plus: [p('M5 12h14'), p('M12 5v14')],
    x: [p('M18 6 6 18'), p('m6 6 12 12')],
    play: [{ tag: 'polygon', attrs: { points: '7 4 20 12 7 20 7 4' } }],
    stop: [{ tag: 'rect', attrs: { x: 6, y: 6, width: 12, height: 12, rx: 2 } }],
    refresh: [
        p('M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8'), p('M21 3v5h-5'),
        p('M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16'), p('M8 16H3v5'),
    ],
    folder: [
        p('m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2'),
    ],
    trash: [
        p('M3 6h18'), p('M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6'), p('M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2'),
        p('M10 11v6'), p('M14 11v6'),
    ],
    alert: [
        p('m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3'),
        p('M12 9v4'), p('M12 17h.01'),
    ],
    check: [p('M20 6 9 17l-5-5')],
    zap: [
        p('M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z'),
    ],
    cpu: [
        { tag: 'rect', attrs: { x: 4, y: 4, width: 16, height: 16, rx: 2 } },
        { tag: 'rect', attrs: { x: 9, y: 9, width: 6, height: 6, rx: 1 } },
        p('M15 2v2'), p('M15 20v2'), p('M2 15h2'), p('M2 9h2'), p('M20 15h2'), p('M20 9h2'), p('M9 2v2'), p('M9 20v2'),
    ],
    github: [
        p('M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4'),
        p('M9 18c-4.51 2-5-2-7-2'),
    ],
    external: [p('M15 3h6v6'), p('M10 14 21 3'), p('M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6')],
    info: [{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 10 } }, p('M12 16v-4'), p('M12 8h.01')],
};

const nodes = computed(() => ICONS[props.name] ?? []);
</script>

<template>
    <svg
        xmlns="http://www.w3.org/2000/svg"
        :width="size"
        :height="size"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        :stroke-width="stroke"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        class="shrink-0"
    >
        <component :is="n.tag" v-for="(n, i) in nodes" :key="i" v-bind="n.attrs" />
    </svg>
</template>
