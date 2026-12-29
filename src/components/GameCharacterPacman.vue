<template>
    <div
        class="az-pac-man"
        :class="[
            `az-pac-man--${character.direction}`,
            {
                'az-pac-man--paused': paused
            }
        ]"
        :style="characterStyle"
    >
        <div class="az-pac-man__eye" />
    </div>

    <div
        v-if="showTeleportClone"
        class="az-pac-man az-pac-man--clone"
        :class="[
            `az-pac-man--${character.direction}`,
            {
                'az-pac-man--paused': paused
            }
        ]"
        :style="teleportCloneStyle"
    >
        <div class="az-pac-man__eye" />
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { CSSProperties } from 'vue'

import type { CharacterState } from '@/types/pacMan'

const props = defineProps<{
    character: CharacterState
    cols: number
    paused: boolean
    tile: number
}>()

const characterSize = 36

const getCharacterOffset = (size: number): number =>
    (props.tile - size) / 2

const getCharacterStyle = (x: number): CSSProperties => ({
    position: 'absolute',
    width: `${characterSize}px`,
    height: `${characterSize}px`,
    left: `${x * props.tile + getCharacterOffset(characterSize)}px`,
    top: `${props.character.y * props.tile + getCharacterOffset(characterSize)}px`
})

const characterStyle = computed<CSSProperties>(() =>
    getCharacterStyle(props.character.x)
)

const showTeleportClone = computed(
    () => props.character.x === -1 || props.character.x === props.cols
)

const teleportCloneStyle = computed<CSSProperties>(() => {
    const cloneX =
        props.character.x === -1
            ? props.cols
            : -1

    return {
        ...getCharacterStyle(cloneX),
        pointerEvents: 'none'
    }
})
</script>

<style lang="scss" scoped>
.az-pac-man {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: 50%;

    &:before,
    &:after {
        position: absolute;
        left: 0;
        width: 100%;
        height: 50%;
        content: '';
        @include themes(background, $art: $color-milk-200, $dark: $color-sand-100);
    }

    &:before {
        top: 0;
        border-radius: 50% 50% 0 0;
        transform-origin: center bottom;
        animation: az-pac-man-chomp-top 0.25s infinite linear;
    }

    &:after {
        bottom: 0;
        border-radius: 0 0 50% 50%;
        transform-origin: center top;
        animation: az-pac-man-chomp-bottom 0.25s infinite linear;
    }

    &--paused {
        &:before,
        &:after {
            animation-play-state: paused;
        }
    }

    &--right {
        transform: rotate(0deg);
    }

    &--down {
        transform: rotate(90deg);
    }

    &--left {
        transform: rotate(180deg);
    }

    &--up {
        transform: rotate(-90deg);
    }

    &__eye {
        position: absolute;
        z-index: 2;
        width: 6px;
        height: 6px;
        @include themes(background, $art: $color-milk-600, $dark: var(--board-base, #{$color-grey-500}));
        border-radius: 50%;
    }

    &--right &__eye,
    &--up &__eye,
    &--down &__eye {
        top: 6px;
        left: 10px;
    }

    &--left &__eye {
        bottom: 6px;
        left: 10px;
    }

    &--clone {
        position: absolute;
    }
}

@keyframes az-pac-man-chomp-top {
    0% {
        transform: rotate(0deg);
    }

    50% {
        transform: rotate(-35deg);
    }

    100% {
        transform: rotate(0deg);
    }
}

@keyframes az-pac-man-chomp-bottom {
    0% {
        transform: rotate(0deg);
    }

    50% {
        transform: rotate(35deg);
    }

    100% {
        transform: rotate(0deg);
    }
}
</style>