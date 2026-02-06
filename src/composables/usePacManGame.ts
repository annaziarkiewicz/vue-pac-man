import { computed, onMounted, onUnmounted, ref, watch, type Ref } from 'vue'

import { maps } from '@/maps'
import { usePacManGhosts } from '@/composables/usePacManGhosts'
import { usePacManMap } from '@/composables/usePacManMap'
import { usePacManMovement } from '@/composables/usePacManMovement'

import type { MapName } from '@/maps'
import type { CharacterState, Lives } from '@/types/pacMan'

type GameOptions = {
    isFrozen: Ref<boolean>
    lives: Ref<Lives>
    mapName: Ref<MapName>
    paused: Ref<boolean>
}

const frightenedDuration = 6000
const gameTickDelay = 260

const points = {
    dot: 10,
    ghost: 250,
    powerDot: 50
}

export const usePacManGame = (options: GameOptions) => {
    const isGameOver = ref(false)
    const isLevelComplete = ref(false)
    const isLifeLost = ref(false)
    const lifeChange = ref<Lives | null>(null)
    const score = ref(0)

    const map = usePacManMap(maps[options.mapName.value])

    const pacManMovement = usePacManMovement({
        cols: map.cols.value,
        isFrozen: () => options.isFrozen.value,
        isPaused: () => options.paused.value,
        isWall: map.isWall,
        rows: map.rows.value,
        teleportRow: () => map.teleportRow.value
    })

    const player = computed<CharacterState>(() => ({
        direction: pacManMovement.direction.value,
        x: pacManMovement.pacMan.value.x,
        y: pacManMovement.pacMan.value.y
    }))

    const pacManGhosts = usePacManGhosts(
        () => map.ghostSpawns.value,
        {
            cols: map.cols.value,
            getPlayer: () => player.value,
            isWall: map.isWall,
            rows: map.rows.value
        }
    )

    let gameInterval: number | null = null

    const resetLevelState = () => {
        isGameOver.value = false
        isLevelComplete.value = false
        isLifeLost.value = false
        lifeChange.value = null

        pacManMovement.init(map.spawn.value)
        pacManGhosts.init()
    }

    const resetGhost = (ghostId: number) => {
        pacManGhosts.resetGhost(ghostId)
    }

    const loseLife = (ghostId: number) => {
        if (isGameOver.value) return
        if (isLifeLost.value) return

        resetGhost(ghostId)

        const lives = {
            ...options.lives.value,
            current: options.lives.value.current - 1
        }

        lifeChange.value = lives

        if (lives.current <= 0) {
            isGameOver.value = true
            return
        }

        isLifeLost.value = true
    }

    const handleGhostCollision = (): boolean => {
        const collidedGhost = pacManGhosts.ghosts.value.find(
            ghost =>
                ghost.x === pacManMovement.pacMan.value.x &&
                ghost.y === pacManMovement.pacMan.value.y
        )

        if (!collidedGhost) return false

        if (pacManGhosts.isFrightened.value) {
            resetGhost(collidedGhost.id)
            score.value += points.ghost

            return false
        }

        if (isLifeLost.value) return false

        loseLife(collidedGhost.id)

        return true
    }

    const checkLevelComplete = () => {
        if (map.dots.value.length > 0) return
        if (map.powerDots.value.length > 0) return

        isLevelComplete.value = true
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
        if (options.isFrozen.value) return
        if (options.paused.value) return
        if (isGameOver.value) return
        if (isLevelComplete.value) return

        pacManMovement.move()
        eatCollectible()

        if (isLevelComplete.value) return
        if (handleGhostCollision()) return

        pacManGhosts.move()

        handleGhostCollision()
    }

    const resumeAfterLifeLost = () => {
        if (isGameOver.value) return
        if (!isLifeLost.value) return

        isLifeLost.value = false
        lifeChange.value = null
    }

    const startGameLoop = () => {
        if (gameInterval !== null) return

        gameInterval = window.setInterval(updateGame, gameTickDelay)
    }

    const stopAll = () => {
        if (gameInterval === null) return

        window.clearInterval(gameInterval)
        gameInterval = null
    }

    watch(options.mapName, mapName => {
        map.setMap(maps[mapName])
        resetLevelState()
    })

    resetLevelState()

    onMounted(() => {
        startGameLoop()
    })

    onUnmounted(() => {
        stopAll()
    })

    return {
        cols: map.cols,
        dots: map.dots,
        ghosts: pacManGhosts.ghosts,
        isFrightened: pacManGhosts.isFrightened,
        isFrightenedBlink: pacManGhosts.isFrightenedBlink,
        isGameOver,
        isLevelComplete,
        isLifeLost,
        lifeChange,
        player,
        powerDots: map.powerDots,
        resumeAfterLifeLost,
        rows: map.rows,
        score,
        stopAll,
        teleportRow: map.teleportRow,
        walls: map.walls
    }
}