<template>
    <div
        ref="gameBoardRef"
        class="az-board"
        tabindex="0"
        @keydown="onKeySafe"
    >
        <div
            v-for="(cell, index) in flatCells"
            :key="index"
            class="az-board__cell"
            :class="cell.type"
        >
            <div
                v-if="cell.dot && !eatenDots[index]"
                class="az-board__dot"
            />
            <div
                v-if="cell.special === 'power' && !eatenDots[index]"
                class="az-board__power-dot"
            />
        </div>

        <div
            v-for="teleport in meta.teleports"
            :key="teleport.id"
            class="az-board__teleport"
            :style="getTeleportStyle(teleport)"
        />

        <GameCharactersPacman
            :x="pacman.x"
            :y="pacman.y"
            :direction="pacmanDir"
            :paused="paused || gameOver"
            :tileSize="tileSize"
        />

        <GameCharactersGhost
            v-for="ghost in ghosts"
            :key="ghost.id"
            :x="ghost.x"
            :y="ghost.y"
            :direction="ghost.dir"
            :color="ghost.color"
            :frightened="frightened"
            :blink="frightenedBlink"
            :tileSize="tileSize"
        />

        <slot />
    </div>
</template>

<script lang="ts" setup>
import {
    reactive,
    computed,
    ref,
    watch,
    watchEffect,
    onMounted,
    onUnmounted,
    nextTick,
} from 'vue'

import GameCharactersPacman from '@/components/GameCharactersPacman.vue'
import GameCharactersGhost from '@/components/GameCharactersGhost.vue'
import { usePacmanMap } from '@/composables/usePacmanMap'
import { usePacmanGhosts } from '@/composables/usePacmanGhosts'
import { usePacmanMovement } from '@/composables/usePacmanMovement'
import { usePacmanTeleports } from '@/composables/usePacmanTeleports'
import { MAP_LIST } from '@/maps'

const props = defineProps<{
    paused: boolean
    level: number
    resetId: number
}>()

const emit = defineEmits<{
    (e: 'score', value: number): void
    (e: 'lostLife'): void
    (e: 'levelComplete'): void
    (e: 'togglePause'): void
}>()

const gameBoardRef = ref<HTMLDivElement | null>(null)

const focusBoard = async () => {
    await nextTick()
    gameBoardRef.value?.focus()
}

watch(() => props.paused, paused => {
    if (!paused) focusBoard()
})

watch(() => props.level, () => {
    focusBoard()
})

const mapIndex = ref(0)

const {
    grid,
    meta,
    isWall,
    isInside,
    cols,
    rows,
    setMap,
    tileSize,
} = usePacmanMap(MAP_LIST[mapIndex.value].name)

const gameOver = ref(false)
const eatenDots = ref<boolean[]>([])

const pacman = reactive({
    x: 0,
    y: 0,
    dir: { x: 1, y: 0 },
})

const resetPacman = () => {
    if (!meta.value.pacmanStart) return
    pacman.x = meta.value.pacmanStart.x
    pacman.y = meta.value.pacmanStart.y
    pacman.dir = { x: 1, y: 0 }
}

const {
    ghosts,
    frightened,
    frightenedBlink,
    moveGhosts,
    resetGhosts,
    startFrightened,
} = usePacmanGhosts(
    () => meta.value.ghostStarts,
    pacman,
    {
        cols,
        rows,
        tileSize,
        isWall,
    }
)

const { isTeleportRow } = usePacmanTeleports(
    pacman,
    () => meta.value.teleports[0]?.yTile
)

const {
    pacmanDir,
    step: movePacman,
    onKey,
} = usePacmanMovement(
    pacman,
    {
        isWall,
        isInside,
        getTeleportRow: () => meta.value.teleports[0]?.yTile,
        isPaused: () => props.paused || gameOver.value,
        isGameOver: () => gameOver.value,
        onTogglePause: () => emit('togglePause'),
    }
)

const onKeySafe = (e: KeyboardEvent) => {
    if (!isInside(pacman.x, pacman.y) && isTeleportRow.value) return
    onKey(e)
}

const flatCells = computed(() => grid.value.flat())

const getTeleportStyle = (teleport: any) => ({
    top: `${teleport.yTile * tileSize}px`,
    width: '24px',
    height: '48px',
    ...(teleport.side === 'left'
        ? { left: '-24px' }
        : { right: '-24px' }),
})

const checkLevelComplete = () => {
    const completed = eatenDots.value.every((eaten, index) =>
        eaten || (!flatCells.value[index].dot && !flatCells.value[index].special)
    )

    if (completed) {
        gameOver.value = true
        emit('levelComplete')
    }
}

const collisionLock = ref(false)

const checkGhostCollision = () => {
    if (gameOver.value) return

    ghosts.forEach(ghost => {
        if (ghost.x !== pacman.x || ghost.y !== pacman.y) return

        if (frightened.value) {
            ghost.x = ghost.startX
            ghost.y = ghost.startY
            emit('score', 250)
            return
        }

        if (collisionLock.value) return

        collisionLock.value = true
        emit('lostLife')
        ghost.x = ghost.startX
        ghost.y = ghost.startY

        window.setTimeout(() => {
            collisionLock.value = false
        }, 300)
    })
}

let loopId = 0

const update = () => {
    if (props.paused || gameOver.value) return

    movePacman()
    checkGhostCollision()

    if (!isInside(pacman.x, pacman.y) && isTeleportRow.value) {
        moveGhosts()
        checkGhostCollision()
        return
    }

    const index = pacman.y * cols + pacman.x
    const cell = grid.value[pacman.y][pacman.x]

    if ((cell.dot || cell.special) && !eatenDots.value[index]) {
        eatenDots.value[index] = true

        if (cell.special === 'power') {
            emit('score', 50)
            startFrightened(6000)
        } else {
            emit('score', 10)
        }

        checkLevelComplete()
    }

    moveGhosts()
    checkGhostCollision()
}

watchEffect(() => {
    mapIndex.value = (props.level - 1) % MAP_LIST.length
    setMap(MAP_LIST[mapIndex.value].name)
    eatenDots.value = new Array(cols * rows).fill(false)
    resetGhosts()
    resetPacman()
    gameOver.value = false
})

watch(() => props.resetId, () => {
    eatenDots.value = new Array(cols * rows).fill(false)
    resetGhosts()
    resetPacman()
    gameOver.value = false
})

onMounted(() => {
    focusBoard()
    loopId = window.setInterval(update, 260)
})

onUnmounted(() => {
    clearInterval(loopId)
})
</script>

<style lang="scss" scoped>
.az-board {
    position: relative;
    width: calc(19 * 48px + 2 * 24px);
    height: calc(11 * 48px + 2 * 24px);
    background-color: #B1B1AA;
    background-image:
        repeating-linear-gradient(
            45deg,
            #AFAFA8 25%,
            transparent 25%,
            transparent 75%,
            #AFAFA8 75%,
            #AFAFA8
        ),
        repeating-linear-gradient(
            45deg,
            #AFAFA8 25%,
            #B1B1AA 25%,
            #B1B1AA 75%,
            #AFAFA8 75%,
            #AFAFA8
        );
    background-position: 0 0, 24px 24px;
    background-size: 48px 48px;
    border: 24px solid $color-milk-200;
    outline: none;

    &__cell {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        vertical-align: top;

        &.wall {
            background: $color-milk-200;
            border: 24px solid;
            border-color:
                $color-milk-100
                #0000000D
                #00000026
                #0000000D;
            box-shadow: 0 0 1px 0 $color-milk-500;
        }
    }

    &__dot {
        width: 14px;
        height: 14px;
        background: $color-milk-200;
        border-radius: 50%;
    }

    &__power-dot {
        width: 20px;
        height: 20px;
        background: $color-milk-200;
        border-radius: 50%;
    }

    &__teleport {
        position: absolute;
        background: $color-milk-300;
    }
}
</style>