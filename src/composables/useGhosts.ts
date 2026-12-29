import { useDelay } from 'vue-design-system'
import { onUnmounted, ref } from 'vue'

import type {
    CharacterState,
    Direction,
    GhostName,
    GhostState,
    TilePosition
} from '@/types/pacMan'

type GhostsOptions = {
    cols: number
    getPlayer: () => CharacterState
    isWall: (x: number, y: number) => boolean
    rows: number
}

const frightenedBlinkDelay = 2000
const frightenedMoveDelay = 400
const ghostNames: GhostName[] = ['blinky', 'pinky', 'inky', 'clyde']
const normalMoveDelay = 300

const directionOffsets: Record<Direction, TilePosition> = {
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
    up: { x: 0, y: -1 }
}

const oppositeDirections: Record<Direction, Direction> = {
    down: 'up',
    left: 'right',
    right: 'left',
    up: 'down'
}

export const useGhosts = (
    getGhostSpawns: () => TilePosition[],
    options: GhostsOptions
) => {
    const ghosts = ref<GhostState[]>([])
    const isFrightened = ref(false)
    const isFrightenedBlink = ref(false)

    const lastMoveTimes = new Map<number, number>()

    const blink = useDelay()
    const fright = useDelay()

    const clearFrightenedTimeouts = () => {
        blink.clearScheduledAction()
        fright.clearScheduledAction()
    }

    let pausedAt: number | null = null

    const setPaused = (paused: boolean) => {
        if (paused) pausedAt = performance.now()
        else if (pausedAt !== null) {
            const pauseDuration = performance.now() - pausedAt
            lastMoveTimes.forEach((time, id) => lastMoveTimes.set(id, time + pauseDuration))
            pausedAt = null
        }

        for (const timer of [blink, fright]) {
            if (paused) timer.pauseScheduledAction()
            else timer.resumeScheduledAction()
        }
    }

    const getDistance = (
        firstX: number,
        firstY: number,
        secondX: number,
        secondY: number
    ): number =>
        Math.abs(firstX - secondX) + Math.abs(firstY - secondY)

    const isInside = (x: number, y: number): boolean =>
        x >= 0 &&
        x < options.cols &&
        y >= 0 &&
        y < options.rows

    const canMoveTo = (x: number, y: number): boolean =>
        isInside(x, y) && !options.isWall(x, y)

    const isOccupiedByGhost = (
        x: number,
        y: number,
        currentGhost: GhostState
    ): boolean =>
        ghosts.value.some(
            ghost =>
                ghost.id !== currentGhost.id &&
                ghost.x === x &&
                ghost.y === y
        )

    const getTargetPosition = (ghost: GhostState): TilePosition => {
        const player = options.getPlayer()

        if (isFrightened.value) {
            return {
                x: options.cols - player.x,
                y: options.rows - player.y
            }
        }

        if (ghost.name === 'blinky') {
            return {
                x: player.x,
                y: player.y
            }
        }

        if (ghost.name === 'pinky') {
            return {
                x: player.x + directionOffsets[player.direction].x * 4,
                y: player.y + directionOffsets[player.direction].y * 4
            }
        }

        if (ghost.name === 'inky') {
            return {
                x: player.x - directionOffsets[player.direction].x * 2,
                y: player.y - directionOffsets[player.direction].y * 2
            }
        }

        const distanceToPlayer = getDistance(
            ghost.x,
            ghost.y,
            player.x,
            player.y
        )

        if (distanceToPlayer < 6) {
            return {
                x: 0,
                y: options.rows - 1
            }
        }

        return {
            x: player.x,
            y: player.y
        }
    }

    const getAvailableDirections = (ghost: GhostState): Direction[] =>
        (Object.keys(directionOffsets) as Direction[]).filter(direction => {
            if (direction === oppositeDirections[ghost.direction]) return false

            const nextX = ghost.x + directionOffsets[direction].x
            const nextY = ghost.y + directionOffsets[direction].y

            return (
                canMoveTo(nextX, nextY) &&
                !isOccupiedByGhost(nextX, nextY, ghost)
            )
        })

    const getFallbackDirection = (ghost: GhostState): Direction => {
        const direction = oppositeDirections[ghost.direction]
        const nextX = ghost.x + directionOffsets[direction].x
        const nextY = ghost.y + directionOffsets[direction].y

        if (
            canMoveTo(nextX, nextY) &&
            !isOccupiedByGhost(nextX, nextY, ghost)
        ) {
            return direction
        }

        return ghost.direction
    }

    const chooseDirection = (ghost: GhostState): Direction => {
        const availableDirections = getAvailableDirections(ghost)

        if (!availableDirections.length) {
            return getFallbackDirection(ghost)
        }

        const targetPosition = getTargetPosition(ghost)

        return availableDirections.reduce(
            (bestDirection, direction) => {
                const bestX = ghost.x + directionOffsets[bestDirection].x
                const bestY = ghost.y + directionOffsets[bestDirection].y
                const currentX = ghost.x + directionOffsets[direction].x
                const currentY = ghost.y + directionOffsets[direction].y

                const bestDistance = getDistance(
                    bestX,
                    bestY,
                    targetPosition.x,
                    targetPosition.y
                )

                const currentDistance = getDistance(
                    currentX,
                    currentY,
                    targetPosition.x,
                    targetPosition.y
                )

                return currentDistance < bestDistance
                    ? direction
                    : bestDirection
            },
            availableDirections[0]
        )
    }

    const init = () => {
        clearFrightenedTimeouts()
        lastMoveTimes.clear()

        ghosts.value = getGhostSpawns().map((position, index) => ({
            direction: 'left',
            id: index,
            name: ghostNames[index] ?? 'blinky',
            startPosition: {
                x: position.x,
                y: position.y
            },
            x: position.x,
            y: position.y
        }))

        isFrightened.value = false
        isFrightenedBlink.value = false
    }

    const resetGhost = (ghostId: number) => {
        const ghost = ghosts.value.find(
            currentGhost => currentGhost.id === ghostId
        )

        if (!ghost) return

        ghost.direction = 'left'
        ghost.x = ghost.startPosition.x
        ghost.y = ghost.startPosition.y
    }

    const move = () => {
        const currentTime = performance.now()
        const moveDelay = isFrightened.value
            ? frightenedMoveDelay
            : normalMoveDelay

        ghosts.value.forEach(ghost => {
            const lastMoveTime = lastMoveTimes.get(ghost.id) ?? 0

            if (currentTime - lastMoveTime < moveDelay) return

            const direction = chooseDirection(ghost)
            const nextX = ghost.x + directionOffsets[direction].x
            const nextY = ghost.y + directionOffsets[direction].y

            if (
                !canMoveTo(nextX, nextY) ||
                isOccupiedByGhost(nextX, nextY, ghost)
            ) {
                return
            }

            ghost.direction = direction
            ghost.x = nextX
            ghost.y = nextY

            lastMoveTimes.set(ghost.id, currentTime)
        })
    }

    const startFrightened = (duration: number) => {
        clearFrightenedTimeouts()

        isFrightened.value = true
        isFrightenedBlink.value = false

        blink.schedule(() => {
            isFrightenedBlink.value = true
        }, Math.max(0, duration - frightenedBlinkDelay))

        fright.schedule(() => {
            isFrightened.value = false
            isFrightenedBlink.value = false
        }, duration)
    }

    onUnmounted(() => {
        clearFrightenedTimeouts()
    })

    return {
        ghosts,
        init,
        isFrightened,
        isFrightenedBlink,
        move,
        resetGhost,
        setPaused,
        startFrightened
    }
}