<template>
    <div
        class="az-pacman"
        :class="[direction, { paused }]"
        :style="pacmanStyle"
    >
        <div class="az-pacman__eye" />
    </div>

    <div
        v-if="showTeleportClone"
        class="az-pacman az-pacman--clone"
        :class="[direction, { paused }]"
        :style="teleportCloneStyle"
    >
        <div class="az-pacman__eye" />
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { CSSProperties } from 'vue'
import { cols } from '@/composables/usePacmanMap'

const props = defineProps<{
    x: number
    y: number
    direction: 'up' | 'down' | 'left' | 'right'
    paused?: boolean
    tileSize: number
}>()

const pacmanSize = 36

const offset = (size: number) => (props.tileSize - size) / 2

const pacmanStyle = computed<CSSProperties>(() => ({
    position: 'absolute',
    width: `${pacmanSize}px`,
    height: `${pacmanSize}px`,
    left: `${props.x * props.tileSize + offset(pacmanSize)}px`,
    top: `${props.y * props.tileSize + offset(pacmanSize)}px`,
}))

const showTeleportClone = computed(() =>
    props.x === -1 || props.x === cols
)

const teleportCloneStyle = computed<CSSProperties>(() => {
    const cloneX =
        props.x === -1
            ? cols * props.tileSize
            : -props.tileSize

    return {
        position: 'absolute',
        width: `${pacmanSize}px`,
        height: `${pacmanSize}px`,
        left: `${cloneX + offset(pacmanSize)}px`,
        top: `${props.y * props.tileSize + offset(pacmanSize)}px`,
        pointerEvents: 'none',
    }
})
</script>

<style lang="scss" scoped>
.az-pacman {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: 50%;

    &:before,
    &:after {
        content: '';
        position: absolute;
        left: 0;
        width: 100%;
        height: 50%;
        background: $color-milk-200;
    }

    &:before {
        top: 0;
        border-radius: 50% 50% 0 0;
        transform-origin: center bottom;
        animation: az-chomp-top 0.25s infinite linear;
    }

    &:after {
        bottom: 0;
        border-radius: 0 0 50% 50%;
        transform-origin: center top;
        animation: az-chomp-bottom 0.25s infinite linear;
    }

    &.paused {
        &:before,
        &:after {
            animation-play-state: paused;
        }
    }

    &.right { transform: rotate(0deg); }
    &.down { transform: rotate(90deg); }
    &.left { transform: rotate(180deg); }
    &.up { transform: rotate(-90deg); }

    &__eye {
        position: absolute;
        z-index: 2;
        width: 6px;
        height: 6px;
        background: $color-milk-300;
        border-radius: 50%;
    }

    &.right &__eye,
    &.up &__eye,
    &.down &__eye {
        top: 6px;
        left: 10px;
    }

    &.left &__eye {
        bottom: 6px;
        left: 10px;
    }

    &--clone {
        position: absolute;
    }
}

@keyframes az-chomp-top {
    0% { transform: rotate(0deg); }
    50% { transform: rotate(-35deg); }
    100% { transform: rotate(0deg); }
}

@keyframes az-chomp-bottom {
    0% { transform: rotate(0deg); }
    50% { transform: rotate(35deg); }
    100% { transform: rotate(0deg); }
}
</style>