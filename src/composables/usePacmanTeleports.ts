import { computed } from 'vue'
import { cols } from '@/composables/usePacmanMap'

export const usePacmanTeleports = (
    pacman: { x: number; y: number; dir: { x: number; y: number } },
    getTeleportRow: () => number | undefined
) => {
    const isTeleportRow = computed(() => {
        const row = getTeleportRow()
        return row !== undefined && pacman.y === row
    })

    const canTeleport = (x: number, y: number) => {
        const row = getTeleportRow()
        if (row === undefined) return false
        if (y !== row) return false
        return x === -1 || x === cols
    }

    const applyTeleport = () => {
        if (!isTeleportRow.value) return false

        if (pacman.x === -1 && pacman.dir.x === -1) {
            pacman.x = cols
            return true
        }

        if (pacman.x === cols && pacman.dir.x === 1) {
            pacman.x = -1
            return true
        }

        return false
    }

    return {
        isTeleportRow,
        canTeleport,
        applyTeleport,
    }
}