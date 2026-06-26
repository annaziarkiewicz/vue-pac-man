<template>
    <div
        ref="gameBoardRef"
        class="az-board"
        tabindex="0"
    >
        <GameTile
            v-for="wall in game.walls.value"
            :key="`wall-${wall.x}-${wall.y}`"
            :tile="tile"
            type="wall"
            :x="wall.x"
            :y="wall.y"
        />

        <GameTile
            v-for="dot in game.dots.value"
            :key="`dot-${dot.x}-${dot.y}`"
            :tile="tile"
            type="dot"
            :x="dot.x"
            :y="dot.y"
        />

        <GameTile
            v-for="powerDot in game.powerDots.value"
            :key="`power-dot-${powerDot.x}-${powerDot.y}`"
            :tile="tile"
            type="powerDot"
            :x="powerDot.x"
            :y="powerDot.y"
        />

        <div
            v-if="game.teleportRow.value !== null"
            class="az-board__teleport"
            :style="getTeleportStyle('left')"
        />

        <div
            v-if="game.teleportRow.value !== null"
            class="az-board__teleport"
            :style="getTeleportStyle('right')"
        />

        <GameCharacterPacMan
            :character="game.player.value"
            :cols="game.cols.value"
            :paused="props.paused"
            :tile="tile"
        />

        <GameCharacterGhost
            v-for="ghost in game.ghosts.value"
            :key="ghost.id"
            :ghost="ghost"
            :is-frightened="game.isFrightened.value"
            :is-frightened-blink="game.isFrightenedBlink.value"
            :tile="tile"
        />

        <slot />
    </div>
</template>

<script lang="ts" setup>
import { nextTick, onMounted, onUnmounted, ref, toRef, watch } from 'vue'
import type { CSSProperties } from 'vue'

import GameCharacterGhost from '@/components/GameCharacterGhost.vue'
import GameCharacterPacMan from '@/components/GameCharacterPacMan.vue'
import GameTile from '@/components/GameTile.vue'

import { usePacManGame } from '@/composables/usePacManGame'

import type { MapName } from '@/maps'
import type { Lives } from '@/types/pacMan'

type TeleportSide = 'left' | 'right'

const props = defineProps<{
    actionDelay: number
    isFrozen: boolean
    isLifeLost: boolean
    lives: Lives
    mapName: MapName
    paused: boolean
}>()

const emit = defineEmits<{
    (event: 'level-complete'): void
    (event: 'life', value: Lives): void
    (event: 'life-lost'): void
    (event: 'lost'): void
    (event: 'score', value: number): void
}>()

const teleportSize = 24
const tile = 48

const gameBoardRef = ref<HTMLDivElement | null>(null)

const game = usePacManGame({
    isFrozen: toRef(props, 'isFrozen'),
    lives: toRef(props, 'lives'),
    mapName: toRef(props, 'mapName'),
    paused: toRef(props, 'paused')
})

let levelCompleteTimeout: ReturnType<typeof window.setTimeout> | null = null
let previousScore = 0

const clearLevelCompleteTimeout = () => {
    if (levelCompleteTimeout === null) return

    window.clearTimeout(levelCompleteTimeout)
    levelCompleteTimeout = null
}

const focusBoard = async () => {
    await nextTick()

    gameBoardRef.value?.focus()
}

const getTeleportStyle = (side: TeleportSide): CSSProperties => ({
    height: `${tile}px`,
    top: `${game.teleportRow.value! * tile}px`,
    width: `${teleportSize}px`,
    ...(side === 'left'
        ? { left: `-${teleportSize}px` }
        : { right: `-${teleportSize}px` })
})

const scheduleLevelComplete = () => {
    clearLevelCompleteTimeout()

    levelCompleteTimeout = window.setTimeout(() => {
        levelCompleteTimeout = null

        if (!game.isLevelComplete.value) return

        emit('level-complete')
    }, props.actionDelay)
}

watch(
    game.score,
    score => {
        const points = score - previousScore

        previousScore = score

        if (points <= 0) return

        emit('score', points)
    },
    { immediate: true }
)

watch(game.isLevelComplete, isLevelComplete => {
    if (!isLevelComplete) {
        clearLevelCompleteTimeout()
        return
    }

    scheduleLevelComplete()
})

watch(game.lifeChange, lives => {
    if (lives === null) return

    emit('life', lives)

    if (lives.current <= 0) {
        emit('lost')
        return
    }

    emit('life-lost')
})

watch(
    () => props.isLifeLost,
    isLifeLost => {
        if (isLifeLost) return

        game.resumeAfterLifeLost()
        focusBoard()
    }
)

watch(
    () => props.mapName,
    () => {
        focusBoard()
    }
)

watch(
    () => props.paused,
    paused => {
        if (!paused) focusBoard()
    }
)

onMounted(() => {
    focusBoard()
})

onUnmounted(() => {
    clearLevelCompleteTimeout()
})
</script>

<style lang="scss" scoped>
.az-board {
    position: relative;
    width: 960px;
    height: 576px;
    background-color: $color-milk-300;
    background-image:
        repeating-linear-gradient(45deg, $color-milk-300 25%, transparent 25%, transparent 75%, $color-milk-300 75%, $color-milk-300),
        repeating-linear-gradient(45deg, $color-milk-300 25%, #B3B3AC 25%, #B3B3AC 75%, $color-milk-300 75%, $color-milk-300);
    background-position: 0 0, 48px 48px;
    background-size: 96px 96px;
    border: 24px solid $color-milk-200;
    outline: none;

    &__teleport {
        position: absolute;
        background: #B3B3AC;
    }
}
</style>