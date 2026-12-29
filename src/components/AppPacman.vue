<template>
    <Application ref="gameWrapperRef" layout="landscape" themes="dark" type="game">
        <Dashboard :inert="gameScreen !== 'game'">
            <template #start>Score: <b>{{ state?.score ?? 0 }}</b></template>
            <template #center>
                Level: <b>{{ state?.level ?? 1 }}</b>
            </template>

            <template #end>
                <DashboardLives :lives="state?.lives ?? initialLives" />
            </template>
        </Dashboard>

        <GameBoard
            ref="gameBoardRef"
            :game-name="gameName"
            :screen-active="gameScreen === 'game'"
            :storage-key="storageKey"
            @navigate="setGameScreen"
        />

        <Screen
            v-if="gameScreen !== 'game'"
            :button-back-to-game="gameScreen === 'menu' && hasStartedGame"
            :button-high-scores="gameScreen === 'menu'"
            :button-how-to-play="gameScreen === 'menu'"
            :button-play-game="gameScreen === 'menu' && !hasStartedGame"
            :game-name="gameName"
            @back-to-game="backToGame"
            @play-game="playGame"
            @show-high-scores="setGameScreen('highScores')"
            @show-how-to-play="setGameScreen('howToPlay')"
        >
            <template #illustrations>
                <ScreenIllustrations
                    :mint="{ url: mint, bottom: 128, right: 156, width: 150, height: 150 }"
                    :rose="{ url: rose, top: 154, right: 156, width: 150, height: 150 }"
                    :navy="{ url: navy, top: 292, right: 12, width: 150, height: 150 }"
                    :milk="{ url: milk, top: 294, left: 64, width: 150, height: 158 }"
                />
            </template>

            <ScreenHighScores
                v-if="gameScreen === 'highScores'"
                :storage-key="storageKey"
                @close="setGameScreen('menu')"
            />

            <ScreenHowToPlay v-if="gameScreen === 'howToPlay'" @close="setGameScreen('menu')" />
        </Screen>
    </Application>

    <Copyright :inert="showInput" />
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, watch } from 'vue'
import {
    Application,
    Copyright,
    Dashboard,
    DashboardLives,
    Screen,
    ScreenHighScores,
    ScreenIllustrations,
    useKeyboardShortcuts,
    useStorageKeys
} from 'vue-design-system'

import milk from '@/assets/screen-milk.png'
import mint from '@/assets/screen-mint.png'
import navy from '@/assets/screen-navy.png'
import rose from '@/assets/screen-rose.png'

import { maxLives } from '@/composables/useGame'

import GameBoard from '@/components/GameBoard.vue'
import ScreenHowToPlay from '@/components/ScreenHowToPlay.vue'

import type { GameScreen } from '@/types/pacMan'

const gameName = 'Pac-Man'
const { storageKey } = useStorageKeys(gameName)
const initialLives = { current: maxLives, max: maxLives }
const gameBoardRef = ref<InstanceType<typeof GameBoard> | null>(null)
const gameWrapperRef = ref<InstanceType<typeof Application> | null>(null)
const gameScreen = ref<GameScreen>('menu')

const state = computed(() => gameBoardRef.value?.state)
const hasStartedGame = computed(() => gameBoardRef.value?.hasStartedGame ?? false)
const showInput = computed(() => gameBoardRef.value?.showInput ?? false)

const setGameScreen = (screen: GameScreen) => {
    gameScreen.value = screen
}

const playGame = () => {
    setGameScreen('game')
    gameBoardRef.value?.startGame()
}

const backToGame = () => {
    if (!hasStartedGame.value) return

    setGameScreen('game')
    gameBoardRef.value?.resumeGame()
}

useKeyboardShortcuts({
    gameScreen,
    hasStartedGame,
    onMenu: () => setGameScreen('menu'),
    onPause: () => gameBoardRef.value?.togglePause(),
    onRestart: playGame,
    showInput: () => gameBoardRef.value?.isEnding ?? false
})

watch(gameScreen, async screen => {
    if (screen === 'game') return

    await nextTick()
    gameWrapperRef.value?.applicationRef?.querySelector<HTMLButtonElement>('.az-screen button')?.focus()
})
</script>