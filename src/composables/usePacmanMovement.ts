import { computed } from 'vue'
import { usePacmanTeleports } from '@/composables/usePacmanTeleports'

export const usePacmanMovement = (
    pacman: {
        x: number
        y: number
        dir: { x: number; y: number }
    },
    {
        isWall,
        isInside,
        getTeleportRow,
        isPaused,
        isGameOver,
        onTogglePause,
    }: {
        isWall: (x: number, y: number) => boolean
        isInside: (x: number, y: number) => boolean
        getTeleportRow: () => number | undefined
        isPaused: () => boolean
        isGameOver: () => boolean
        onTogglePause: () => void
    }
) => {
    const { canTeleport, applyTeleport } = usePacmanTeleports(
        pacman,
        getTeleportRow
    )

    const pacmanDir = computed<'up' | 'down' | 'left' | 'right'>(() => {
        if (pacman.dir.x === 1) return 'right'
        if (pacman.dir.x === -1) return 'left'
        if (pacman.dir.y === -1) return 'up'
        return 'down'
    })

    const canMove = (x: number, y: number) => {
        if (isInside(x, y)) return !isWall(x, y)
        return canTeleport(x, y)
    }

    const step = () => {
        if (isPaused() || isGameOver()) return
        if (applyTeleport()) return

        const nextX = pacman.x + pacman.dir.x
        const nextY = pacman.y + pacman.dir.y

        if (canMove(nextX, nextY)) {
            pacman.x = nextX
            pacman.y = nextY
        }
    }

    const onKey = (event: KeyboardEvent) => {
        if (event.code === 'Space' || event.key.startsWith('Arrow')) {
            event.preventDefault()
        }

        if (event.code === 'Space') {
            onTogglePause()
            return
        }

        if (isPaused() || isGameOver()) return

        if (event.key === 'ArrowUp') pacman.dir = { x: 0, y: -1 }
        if (event.key === 'ArrowDown') pacman.dir = { x: 0, y: 1 }
        if (event.key === 'ArrowLeft') pacman.dir = { x: -1, y: 0 }
        if (event.key === 'ArrowRight') pacman.dir = { x: 1, y: 0 }
    }

    return {
        pacmanDir,
        step,
        onKey,
    }
}