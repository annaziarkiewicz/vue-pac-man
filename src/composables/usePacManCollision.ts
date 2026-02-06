import { ref } from 'vue'
import type { Ref } from 'vue'

import type { CharacterState, GhostState } from '@/types/pacMan'

type PacManCollisionOptions = {
    getPlayer: () => CharacterState
    ghosts: Ref<GhostState[]>
    isFrightened: () => boolean
    onGhostCaught: () => void
    onLifeLost: () => void
    onLost: () => void
}

export const usePacManCollision = (options: PacManCollisionOptions) => {
    const isCollisionLocked = ref(false)

    const resetGhost = (ghost: GhostState) => {
        ghost.direction = 'left'
        ghost.x = ghost.startPosition.x
        ghost.y = ghost.startPosition.y
    }

    const handleGhostCollision = (): boolean => {
        const player = options.getPlayer()

        const collidedGhost = options.ghosts.value.find(
            ghost => ghost.x === player.x && ghost.y === player.y
        )

        if (!collidedGhost) return false

        if (options.isFrightened()) {
            resetGhost(collidedGhost)
            options.onGhostCaught()

            return false
        }

        if (isCollisionLocked.value) return true

        isCollisionLocked.value = true

        options.onLifeLost()
        options.onLost()

        return true
    }

    const reset = () => {
        isCollisionLocked.value = false
    }

    return {
        handleGhostCollision,
        reset
    }
}