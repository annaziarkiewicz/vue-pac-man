import { onScopeDispose } from 'vue'
import { useDelay } from 'vue-design-system'

export const useGameLoop = (tick: () => void, interval: number) => {
    const { schedule, clearScheduledAction, pauseScheduledAction, resumeScheduledAction } = useDelay()
    let running = false
    let pending = false

    const step = () => {
        pending = false
        tick()
        if (running) start()
    }

    const start = () => {
        running = true
        if (pending) {
            resumeScheduledAction()
            return
        }

        pending = true
        schedule(step, interval)
    }

    const pause = () => {
        running = false
        pauseScheduledAction()
    }

    const stop = () => {
        running = false
        pending = false
        clearScheduledAction()
    }

    onScopeDispose(stop)

    return { start, pause, stop }
}