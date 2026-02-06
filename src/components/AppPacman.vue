<template>
    <section class="az-game">
        <GameDashboard
            :score="score.value"
            :lives="lives.value"
            :paused="paused"
            :level="level"
        />

        <GameBoard
            :paused="paused || showScreen"
            :level="level"
            :reset-id="resetId"
            @score="onScore"
            @lostLife="onLostLife"
            @levelComplete="onLevelComplete"
            @togglePause="onTogglePause"
        >
            <GameLostLifeAnimation v-if="showLostLife" />
        </GameBoard>

        <GameScreen
            v-if="showScreen"
            :level="level"
            :level-lost="isGameOver"
            :is-win="isWin"
            :button-text="screenButtonText"
            :score="score.value"
            @startGame="startGame"
            @nextLevel="nextLevel"
        />
    </section>
</template>

<script lang="ts" setup>
import { reactive, ref, computed } from 'vue'

import GameBoard from '@/components/GameBoard.vue'
import GameDashboard from '@/components/GameDashboard.vue'
import GameLostLifeAnimation from '@/components/GameLostLifeAnimation.vue'
import GameScreen from '@/components/GameScreen.vue'

const score = reactive({ value: 0 })
const lives = reactive({ value: 5 })

const level = ref(1)
const paused = ref(true)
const resetId = ref(0)

const showScreen = ref(true)
const showLostLife = ref(false)

const isGameOver = ref(false)
const isWin = ref(false)

let lostLifeTimeout: number | null = null

const screenButtonText = computed(() => {
    if (isGameOver.value) return 'Start over'
    if (isWin.value) return 'Next level'
    return 'Start game'
})

const resetGameState = () => {
    score.value = 0
    lives.value = 5
    level.value = 1
    paused.value = false
    showScreen.value = false
    isGameOver.value = false
    isWin.value = false
    resetId.value++
}

const onScore = (delta: number) => {
    score.value += delta
}

const onLostLife = () => {
    lives.value--
    showLostLife.value = true

    if (lostLifeTimeout) {
        clearTimeout(lostLifeTimeout)
    }

    lostLifeTimeout = window.setTimeout(() => {
        showLostLife.value = false
    }, 1000)

    if (lives.value <= 0) {
        paused.value = true
        showScreen.value = true
        isGameOver.value = true
        isWin.value = false
    }
}

const onLevelComplete = () => {
    paused.value = true
    isWin.value = true

    window.setTimeout(() => {
        showScreen.value = true
    }, 500)
}

const onTogglePause = () => {
    if (showScreen.value) return
    paused.value = !paused.value
}

const startGame = () => {
    resetGameState()
}

const nextLevel = () => {
    level.value++
    resetId.value++
    paused.value = false
    showScreen.value = false
    isWin.value = false
}
</script>

<style lang="scss" scoped>
.az-game {
    position: relative;
    overflow: hidden;
}
</style>