<template>
    <Board
        :aria-label="screenActive ? `${gameName} board` : undefined"
        :cols="cols"
        grid
        :role="screenActive ? 'group' : undefined"
        :rows="rows"
        :style="{
            clipPath: 'inset(0)',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`
        }"
        :tile-size="tileSize"
        variant="dark"
    >
        <TileWall
            v-for="wall in walls"
            :key="`${wall.x}-${wall.y}`"
            :style="{ gridColumn: wall.x + 1, gridRow: wall.y + 1 }"
            :tile-size="tileSize"
        />

        <GameDot
            v-for="dot in game.dots.value"
            :key="`dot-${dot.x}-${dot.y}`"
            :tile="tileSize"
            :x="dot.x"
            :y="dot.y"
        />

        <GameDot
            v-for="powerDot in game.powerDots.value"
            :key="`power-dot-${powerDot.x}-${powerDot.y}`"
            :tile="tileSize"
            power
            :x="powerDot.x"
            :y="powerDot.y"
        />

        <div
            v-if="game.teleportRow.value !== null"
            class="az-teleport"
            :style="getTeleportStyle('left')"
        />

        <div
            v-if="game.teleportRow.value !== null"
            class="az-teleport"
            :style="getTeleportStyle('right')"
        />

        <GameCharacterPacMan
            :character="game.player.value"
            :cols="game.cols.value"
            :paused="!game.canMove.value"
            :tile="tileSize"
        />

        <GameCharacterGhost
            v-for="ghost in game.ghosts.value"
            :key="ghost.id"
            :ghost="ghost"
            :is-frightened="game.isFrightened.value"
            :is-frightened-blink="game.canMove.value && game.isFrightenedBlink.value"
            :tile="tileSize"
        />

        <Announcer :text="gameAnnouncement" />

        <OverlayLostLifeAnimation v-if="transition === 'lifeLost' && !state.paused" />

        <OverlayText v-if="overlayText" :text="overlayText" />

        <OverlayInput
            v-if="showInput"
            heading="What's your name?"
            placeholder="Type your name and hit enter"
            @close="closeInput"
            @submit="submitScore"
        />
    </Board>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, toRef } from 'vue'
import { Announcer, Board, OverlayInput, OverlayLostLifeAnimation, OverlayText, TileWall, useGameEnd, useScores } from 'vue-design-system'

import { useAnnouncements } from '@/composables/useAnnouncements'
import { useGame } from '@/composables/useGame'

import GameCharacterGhost from '@/components/GameCharacterGhost.vue'
import GameCharacterPacMan from '@/components/GameCharacterPacman.vue'
import GameDot from '@/components/GameDot.vue'

import type { Direction, GameScreen } from '@/types/pacMan'

const props = defineProps<{
    gameName: string
    screenActive: boolean
    storageKey: string
}>()

const emit = defineEmits<{
    navigate: [screen: GameScreen]
}>()

const {
    beginGameEnd,
    closeInput,
    isEnding,
    resetGameEnd,
    scoreSaved,
    showInput,
    showResultOverlay
} = useGameEnd(screen => {
    game.resetGame()
    emit('navigate', screen)
})
const { addScore, isHighScore } = useScores(props.storageKey)
const game = useGame(toRef(props, 'screenActive'), score => beginGameEnd(score > 0 && isHighScore(score)))
const { cols, isActive, paused, rows, state, transition, walls } = game
const { gameAnnouncement } = useAnnouncements(game, showInput, showResultOverlay)

const tileSize = 48
const getTeleportStyle = (side: 'left' | 'right') => ({
    top: `${(game.teleportRow.value ?? 0) * tileSize}px`,
    height: `${tileSize}px`,
    width: `${tileSize / 2}px`,
    [side]: `-${tileSize / 2}px`
})

const directions: Partial<Record<string, Direction>> = {
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up'
}

const resultOverlayText = computed(() => state.value.score ? `Score: ${state.value.score}` : 'GAME OVER')
const overlayText = computed(() => {
    if (showResultOverlay.value) return resultOverlayText.value
    if (isEnding.value || !props.screenActive) return ''
    if (state.value.paused) return 'PAUSED'
    return transition.value === 'levelTransition' ? `LEVEL ${state.value.level}` : ''
})

const startGame = () => {
    resetGameEnd()
    game.startGame()
}

const resumeGame = () => {
    paused.value = false
}

const togglePause = () => {
    if (isActive.value && props.screenActive) paused.value = !paused.value
}

const submitScore = (name: string) => {
    if (!showInput.value) return

    addScore({ name, score: state.value.score })
    scoreSaved()
}

const handleMovement = (event: KeyboardEvent) => {
    if (!props.screenActive || !game.canMove.value || event.defaultPrevented) return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

    const direction = directions[event.key]
    if (!direction) return

    event.preventDefault()
    game.setDirection(direction)
}

defineExpose({
    hasStartedGame: isActive,
    isEnding,
    resumeGame,
    showInput,
    startGame,
    state,
    togglePause
})

onMounted(() => window.addEventListener('keydown', handleMovement))
onUnmounted(() => window.removeEventListener('keydown', handleMovement))
</script>

<style lang="scss" scoped>
.az-teleport {
    position: absolute;
    background: var(--board-base);
}
</style>