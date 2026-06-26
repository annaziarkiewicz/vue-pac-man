<template>
    <section class="az-game">
        <GameDashboard
            :level="level"
            :lives="lives"
            :score="score"
        />

        <GameBoard
            :key="gameBoardKey"
            :action-delay="gameActionDelay"
            :is-frozen="isGameFrozen"
            :is-life-lost="gameState.overlay === 'lifeLost'"
            :lives="lives"
            :map-name="currentMap"
            :paused="gameState.paused || isGameFrozen"
            @level-complete="onLevelWon"
            @life="onLifeChanged"
            @life-lost="onLifeLost"
            @lost="onLost"
            @score="onScoreChanged"
        >
            <GameOverlayLostLifeAnimation
                v-if="gameState.overlay === 'lifeLost'"
            />

            <GameOverlayText
                v-if="gameState.overlay === 'levelTransition'"
                :text="`LEVEL ${level}`"
            />

            <GameOverlayText
                v-if="gameState.paused && gameState.overlay === null"
                text="PAUSED"
            />

            <GameOverlayInput
                v-if="gameState.overlay === 'input'"
                heading="What's your name?"
                placeholder="Type your name and hit enter"
                @close="onInputClose"
                @submit="onScoreSubmit"
            />
        </GameBoard>

        <GameScreen
            v-if="gameState.screen !== 'game'"
            :button-back-to-game="hasActiveGame"
            :button-high-scores="true"
            :button-how-to-play="true"
            :button-play-game="!hasActiveGame"
            :game-headline="gameHeadline"
            @back-to-game="backToGame"
            @play-game="playGame"
            @show-high-scores="showHighScores"
            @show-how-to-play="showHowToPlay"
        >
            <template #illustrations>
                <div class="az-illustration az-illustration--mint" />
                <div class="az-illustration az-illustration--rose" />
                <div class="az-illustration az-illustration--navy" />
                <div class="az-illustration az-illustration--milk" />
            </template>

            <GameScreenHighScores
                v-if="gameState.screen === 'highScores'"
                @close="closeHighScores"
            />

            <GameScreenHowToPlay
                v-if="gameState.screen === 'howToPlay'"
                @close="closeHowToPlay"
            />
        </GameScreen>
    </section>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref } from 'vue'

import GameBoard from '@/components/GameBoard.vue'
import GameDashboard from '@/components/GameDashboard.vue'
import GameOverlayInput from '@/components/GameOverlayInput.vue'
import GameOverlayLostLifeAnimation from '@/components/GameOverlayLostLifeAnimation.vue'
import GameOverlayText from '@/components/GameOverlayText.vue'
import GameScreen from '@/components/GameScreen.vue'
import GameScreenHighScores from '@/components/GameScreenHighScores.vue'
import GameScreenHowToPlay from '@/components/GameScreenHowToPlay.vue'
import { usePacManScores } from '@/composables/usePacManScores'
import { maps } from '@/maps'

import type { MapName } from '@/maps'
import type {
    GameOverlay,
    GameScreen as GameScreenType,
    Lives
} from '@/types/pacMan'

const gameHeadline = 'Pac-Man'
const gameActionDelay = 1000

const level = ref(1)
const score = ref(0)

const lives = ref<Lives>({
    current: 5,
    max: 5
})

const mapNames = Object.keys(maps) as MapName[]
const currentMap = ref<MapName>(mapNames[0])

const gameState = ref<{
    screen: GameScreenType
    overlay: GameOverlay
    paused: boolean
}>({
    screen: 'menu',
    overlay: null,
    paused: true
})

const hasActiveGame = ref(false)
const gameBoardKey = ref(0)
const isGameFrozen = ref(false)

const { addScore, isHighScore } = usePacManScores()

const runWithDelay = (action: () => void) => {
    isGameFrozen.value = true

    window.setTimeout(() => {
        action()
        isGameFrozen.value = false
    }, gameActionDelay)
}

const playGame = () => {
    level.value = 1
    score.value = 0
    lives.value.current = lives.value.max
    currentMap.value = mapNames[0]

    gameBoardKey.value++

    hasActiveGame.value = true

    gameState.value.screen = 'game'
    gameState.value.overlay = null
    gameState.value.paused = false

    runWithDelay(() => {})
}

const onLevelWon = () => {
    gameState.value.overlay = 'levelTransition'

    level.value++
    currentMap.value = mapNames[(level.value - 1) % mapNames.length]

    runWithDelay(() => {
        gameState.value.overlay = null
    })
}

const onLifeChanged = (newLives: Lives) => {
    lives.value = newLives
}

const onLifeLost = () => {
    if (lives.value.current <= 0) return

    gameState.value.overlay = 'lifeLost'

    window.setTimeout(() => {
        gameState.value.overlay = null
    }, gameActionDelay)
}

const onLost = () => {
    if (lives.value.current > 0) return

    runWithDelay(() => {
        const eligible = isHighScore(score.value)

        gameState.value.paused = true
        hasActiveGame.value = false

        if (eligible) {
            gameState.value.overlay = 'input'
            return
        }

        gameState.value.screen = 'menu'
    })
}

const onScoreChanged = (points: number) => {
    score.value += points
}

const onScoreSubmit = (name: string) => {
    addScore({
        name,
        score: score.value
    })

    gameState.value.overlay = null
    gameState.value.screen = 'highScores'
}

const onInputClose = () => {
    gameState.value.overlay = null
    gameState.value.screen = 'menu'
}

const showHighScores = () => {
    gameState.value.screen = 'highScores'
}

const closeHighScores = () => {
    gameState.value.screen = 'menu'
}

const showHowToPlay = () => {
    gameState.value.screen = 'howToPlay'
}

const closeHowToPlay = () => {
    gameState.value.screen = 'menu'
}

const backToGame = () => {
    if (!hasActiveGame.value) return

    gameState.value.screen = 'game'
    gameState.value.overlay = null
    gameState.value.paused = false
}

const openMenu = () => {
    if (!hasActiveGame.value) return

    gameState.value.screen = 'menu'
    gameState.value.overlay = null
    gameState.value.paused = true
}

const togglePause = () => {
    if (gameState.value.screen !== 'game') return
    if (gameState.value.overlay !== null) return

    gameState.value.paused = !gameState.value.paused
}

const handleKey = (event: KeyboardEvent) => {
    if (isGameFrozen.value) return
    if (gameState.value.overlay === 'input') return

    if (event.key === 'm' || event.key === 'M') openMenu()
    if (event.key === 'p' || event.key === 'P') togglePause()
    if (event.key === 'r' || event.key === 'R') playGame()
}

onMounted(() => {
    window.addEventListener('keydown', handleKey)
})

onUnmounted(() => {
    window.removeEventListener('keydown', handleKey)
})
</script>

<style lang="scss" scoped>
.az-game {
    position: relative;
    overflow: hidden;
}

.az-illustration {
    position: absolute;
    pointer-events: none;
    background-position: center;
    background-size: contain;
    background-repeat: no-repeat;

    &--mint {
        bottom: 60px;
        right: 160px;
        width: 150px;
        height: 150px;
        background-image: url('@/assets/screen-mint.png');
    }

    &--rose {
        top: 60px;
        right: 160px;
        width: 150px;
        height: 150px;
        background-image: url('@/assets/screen-rose.png');
    }

    &--navy {
        top: 234px;
        right: 12px;
        width: 150px;
        height: 150px;
        background-image: url('@/assets/screen-navy.png');
    }

    &--milk {
        top: 230px;
        left: 85px;
        width: 150px;
        height: 158px;
        background-image: url('@/assets/screen-milk.png');
    }
}
</style>