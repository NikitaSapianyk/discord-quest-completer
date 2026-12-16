import { getCurrentOS } from '@/constants/constants';
import type { Game, GameExecutable } from '@/types/types';
import { path } from '@tauri-apps/api';

const ILLEGAL = ['>', '<', ':', '"', '|', '?', '*'];

function parts(name: string) {
    return name.split(/\\|\//);
}

/** Picks the executable we should launch for a game: current OS first, otherwise any valid one. */
export function pickExecutable(game: Game): GameExecutable | null {
    const valid = game.executables.filter(e => !ILLEGAL.some(c => e.name.includes(c)));
    if (valid.length === 0) return null;
    const os = getCurrentOS();
    return withPathInfo(valid.find(e => e.os === os) ?? valid[0]);
}

/** Adds the path / filename / segments fields the Rust commands expect. */
export function withPathInfo(exe: GameExecutable): GameExecutable {
    const sections = parts(exe.name);
    const filename = sections[sections.length - 1];
    const dir = sections.slice(0, -1).join(path.sep());
    return { ...exe, path: dir, filename, segments: sections.length };
}
