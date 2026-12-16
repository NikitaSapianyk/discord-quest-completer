import { createGlobalState } from '@vueuse/core'
import { ShallowRef, shallowRef } from 'vue'

export const Pages = {
    HOME: 'home',
    ACTIVITY: 'activity',
    PLAYGROUND: 'playground',
    SETTINGS: 'settings',
} as const
export type Pages = typeof Pages[keyof typeof Pages]

export type LogType = 'info' | 'error' | 'warning' | 'debug'

export interface AppLogObject {
    type: LogType;
    message: string;
    timestamp: Date;
}

export interface ToastObject {
    id: number;
    type: LogType;
    message: string;
}

export interface UseGlobalStateReturn {
    page: ShallowRef<Pages>,
    setPage: (newPage: Pages) => void,
    logs: ShallowRef<AppLogObject[]>,
    addLog: {
        (type: LogType, newLog: string): void;
        (newLog: string): void;
    };
    clearLogs: () => void,
    /** Name of the game that is currently being "played" (shown in the sidebar). */
    nowPlaying: ShallowRef<string | null>,
    /** Last toast notification, auto-dismissed by the layout. */
    toast: ShallowRef<ToastObject | null>,
    showToast: (type: LogType, message: string) => void,
    dismissToast: () => void,
}

export const useGlobalState = createGlobalState(
  () => {
    const page = shallowRef<Pages>(Pages.HOME)
    const logs = shallowRef<AppLogObject[]>([])
    const nowPlaying = shallowRef<string | null>(null)
    const toast = shallowRef<ToastObject | null>(null)
    let toastSeq = 0

    function setPage(newPage: Pages) {
      page.value = newPage
    }

    function showToast(type: LogType, message: string) {
      toast.value = { id: ++toastSeq, type, message }
    }

    function dismissToast() {
      toast.value = null
    }

    function addLog(type: string, newLog?: string) {
      if (!newLog) {
        newLog = type
        type = 'info'
      }
      // new array instance so shallowRef consumers update
      logs.value = [
        ...logs.value,
        { type: type as LogType, message: `${newLog}`, timestamp: new Date() },
      ]
      if (type === 'error') {
        showToast('error', `${newLog}`)
      }
    }

    function clearLogs() {
      logs.value = []
    }

    return {
        page,
        setPage,
        logs,
        addLog,
        clearLogs,
        nowPlaying,
        toast,
        showToast,
        dismissToast,
    } as UseGlobalStateReturn
  }
)
