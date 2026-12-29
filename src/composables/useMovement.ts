import { ref } from 'vue'

import type { Direction, MapSpawn, TilePosition } from '@/types/pacMan'

export const useMovement = (options: {
    cols: number
    isWall: (x: number, y: number) => boolean
    rows: number
    teleportRow: () => number | null
}) => {
    const pacMan = ref<TilePosition>({
        x: 0,
        y: 0
    })

    const direction = ref<Direction>('right')

    const init = (spawn: MapSpawn) => {
        pacMan.value = {
            x: spawn.x,
            y: spawn.y
        }

        direction.value = spawn.direction
    }

    const isTeleportRow = (y: number): boolean =>
        options.teleportRow() === y

    const canTeleport = (x: number, y: number): boolean => {
        if (!isTeleportRow(y)) return false

        return x === -1 || x === options.cols
    }

    const canMoveTo = (x: number, y: number): boolean => {
        const isInside =
            x >= 0 &&
            x < options.cols &&
            y >= 0 &&
            y < options.rows

        if (isInside) return !options.isWall(x, y)

        return canTeleport(x, y)
    }

    const applyTeleport = (): boolean => {
        if (!isTeleportRow(pacMan.value.y)) return false

        if (pacMan.value.x === -1 && direction.value === 'left') {
            pacMan.value.x = options.cols

            return true
        }

        if (pacMan.value.x === options.cols && direction.value === 'right') {
            pacMan.value.x = -1

            return true
        }

        return false
    }

    const getNextPosition = (newDirection: Direction): TilePosition => {
        const nextPosition = {
            ...pacMan.value
        }

        if (newDirection === 'up') nextPosition.y--
        if (newDirection === 'down') nextPosition.y++
        if (newDirection === 'left') nextPosition.x--
        if (newDirection === 'right') nextPosition.x++

        return nextPosition
    }

    const setDirection = (newDirection: Direction) => {
        const nextPosition = getNextPosition(newDirection)

        if (!canMoveTo(nextPosition.x, nextPosition.y)) return

        direction.value = newDirection
    }

    const move = () => {
        if (applyTeleport()) return

        const nextPosition = getNextPosition(direction.value)

        if (!canMoveTo(nextPosition.x, nextPosition.y)) return

        pacMan.value = nextPosition
    }

    return {
        direction,
        init,
        move,
        pacMan,
        setDirection
    }
}