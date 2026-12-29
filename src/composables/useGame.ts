import { computed, onScopeDispose, ref, watch, type Ref } from 'vue'
import { useDelay } from 'vue-design-system'
import { useGameLoop } from '@/composables/useGameLoop'

import { maps } from '@/maps'
import { useGhosts } from '@/composables/useGhosts'
import { useMap } from '@/composables/useMap'
import { useMovement } from '@/composables/useMovement'

import type { CharacterState, GameTransition } from '@/types/pacMan'

export const maxLives = 5
const frightenedDuration = 6000
const gameTickDelay = 260

const points = {
    dot: 10,
    ghost: 250,
    powerDot: 50
}

export const useGame = (screenActive: Readonly<Ref<boolean>>, onFinished: (score: number) => void) => {
    const levels = Object.values(maps)
    const map = useMap(levels[0])
    const level = ref(1)
    const lives = ref({ current: maxLives, max: maxLives })
    const score = ref(0)
    const paused = ref(false)
    const isActive = ref(false)
    const transition = ref<GameTransition>(null)
    const isPaused = computed(() => !isActive.value || !screenActive.value || paused.value)
    const canMove = computed(() =>
        !isPaused.value && (transition.value === null || transition.value === 'levelTransition')
    )
    const state = computed(() => ({ level: level.value, lives: lives.value, score: score.value, paused: isPaused.value }))
    const delay = useDelay(() => !isPaused.value)
    const loop = useGameLoop(() => updateGame(), gameTickDelay)

    const pacManMovement = useMovement({
        cols: map.cols.value,
        isWall: map.isWall,
        rows: map.rows.value,
        teleportRow: () => map.teleportRow.value
    })

    const player = computed<CharacterState>(() => ({
        direction: pacManMovement.direction.value,
        x: pacManMovement.pacMan.value.x,
        y: pacManMovement.pacMan.value.y
    }))

    const pacManGhosts = useGhosts(
        () => map.ghostSpawns.value,
        {
            cols: map.cols.value,
            getPlayer: () => player.value,
            isWall: map.isWall,
            rows: map.rows.value
        }
    )

    const caughtGhostIds = new Set<number>()

    const initBoard = () => {
        caughtGhostIds.clear()
        map.setMap(levels[(level.value - 1) % levels.length])
        pacManMovement.init(map.spawn.value)
        pacManGhosts.init()
    }

    const resetGame = () => {
        isActive.value = false
        loop.stop()
        delay.clearScheduledAction()
        transition.value = null
        paused.value = false
        score.value = 0
        lives.value.current = maxLives
        level.value = 1
        initBoard()
    }

    const beginTransition = (type: NonNullable<GameTransition>) => {
        transition.value = type
        delay.schedule(() => {
            if (type === 'levelComplete') {
                advanceLevel()
            } else {
                transition.value = null
            }
        }, 1000)
    }

    const advanceLevel = () => {
        level.value++
        initBoard()
        beginTransition('levelTransition')
    }

    const startGame = () => {
        resetGame()
        beginTransition('start')
        isActive.value = true
    }

    const loseLife = (ghostId: number) => {
        pacManGhosts.resetGhost(ghostId)
        lives.value.current--
        if (lives.value.current > 0) {
            beginTransition('lifeLost')
            return
        }

        isActive.value = false
        onFinished(score.value)
    }

    const handleGhostCollision = (): boolean => {
        const { x, y } = pacManMovement.pacMan.value

        for (const ghost of pacManGhosts.ghosts.value) {
            if (ghost.x !== x || ghost.y !== y) {
                caughtGhostIds.delete(ghost.id)
                continue
            }

            if (!pacManGhosts.isFrightened.value) {
                loseLife(ghost.id)
                return true
            }

            if (caughtGhostIds.has(ghost.id)) continue

            pacManGhosts.resetGhost(ghost.id)
            if (ghost.x === x && ghost.y === y) caughtGhostIds.add(ghost.id)
            score.value += points.ghost
        }

        return false
    }

    const checkLevelComplete = () => {
        if (map.dots.value.length > 0) return
        if (map.powerDots.value.length > 0) return

        beginTransition('levelComplete')
    }

    const eatCollectible = () => {
        const { x, y } = pacManMovement.pacMan.value

        if (!map.isInside(x, y)) return

        const dotIndex = map.dots.value.findIndex(
            dot => dot.x === x && dot.y === y
        )

        if (dotIndex !== -1) {
            map.dots.value.splice(dotIndex, 1)
            score.value += points.dot
        }

        const powerDotIndex = map.powerDots.value.findIndex(
            powerDot => powerDot.x === x && powerDot.y === y
        )

        if (powerDotIndex !== -1) {
            map.powerDots.value.splice(powerDotIndex, 1)
            pacManGhosts.startFrightened(frightenedDuration)
            score.value += points.powerDot
        }

        checkLevelComplete()
    }

    const updateGame = () => {
        if (!canMove.value) return

        pacManMovement.move()
        eatCollectible()

        if (!canMove.value) return
        if (handleGhostCollision()) return

        pacManGhosts.move()

        handleGhostCollision()
    }

    watch(isPaused, value => {
        if (value) delay.pauseScheduledAction()
        else delay.resumeScheduledAction()
    }, { flush: 'sync' })

    watch(canMove, value => {
        pacManGhosts.setPaused(!value)
        if (value) loop.start()
        else loop.pause()
    }, { flush: 'sync' })

    onScopeDispose(delay.clearScheduledAction)
    initBoard()

    return {
        canMove,
        isActive,
        paused,
        resetGame,
        setDirection: pacManMovement.setDirection,
        startGame,
        state,
        transition,
        cols: map.cols,
        dots: map.dots,
        ghosts: pacManGhosts.ghosts,
        isFrightened: pacManGhosts.isFrightened,
        isFrightenedBlink: pacManGhosts.isFrightenedBlink,
        player,
        powerDots: map.powerDots,
        rows: map.rows,
        teleportRow: map.teleportRow,
        walls: map.walls
    }
}