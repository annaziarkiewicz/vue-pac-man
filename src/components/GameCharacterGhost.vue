<template>
    <div
        class="az-ghost"
        :class="[
            `az-ghost--${ghost.name}`,
            {
                'az-ghost--frightened': isFrightened,
                'az-ghost--blinking': isFrightened && isFrightenedBlink
            }
        ]"
        :style="ghostStyle"
    >
        <svg
            class="az-ghost__svg"
            viewBox="8 8 24 24"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid meet"
        >
            <path
                class="az-ghost__body"
                d="
                    M 8 20
                    A 12 12 0 0 1 32 20
                    L 32 30
                    Q 28 34 24 30
                    Q 20 34 16 30
                    Q 12 34 8 30
                    Z
                "
            />

            <circle class="az-ghost__eye" cx="16" cy="16" r="3" />
            <circle class="az-ghost__eye" cx="24" cy="16" r="3" />

            <circle
                class="az-ghost__pupil"
                :cx="16 + eyeOffset.x"
                :cy="16 + eyeOffset.y"
                r="1.4"
            />
            <circle
                class="az-ghost__pupil"
                :cx="24 + eyeOffset.x"
                :cy="16 + eyeOffset.y"
                r="1.4"
            />
        </svg>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { CSSProperties } from 'vue'

import type { Direction, GhostState, TilePosition } from '@/types/pacMan'

const props = defineProps<{
    ghost: GhostState
    isFrightened: boolean
    isFrightenedBlink: boolean
    tile: number
}>()

const ghostSize = 36

const eyeOffsets: Record<Direction, TilePosition> = {
    up: { x: 0, y: -1.2 },
    down: { x: 0, y: 1.2 },
    left: { x: -1.2, y: 0 },
    right: { x: 1.2, y: 0 }
}

const getGhostOffset = (size: number): number =>
    (props.tile - size) / 2

const ghostStyle = computed<CSSProperties>(() => ({
    left: `${props.ghost.x * props.tile + getGhostOffset(ghostSize)}px`,
    top: `${props.ghost.y * props.tile + getGhostOffset(ghostSize)}px`
}))

const eyeOffset = computed(() => eyeOffsets[props.ghost.direction])
</script>

<style lang="scss" scoped>
.az-ghost {
    position: absolute;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;

    &__svg {
        width: 100%;
        height: 100%;
        display: block;
    }

    &__body {
        fill: $color-mint-200;
    }

    &__eye {
        fill: $color-milk-200;
    }

    &__pupil {
        fill: $color-grey-400;
    }

    &--pinky {
        .az-ghost__body {
            fill: $color-rose-200;
        }
    }

    &--inky {
        .az-ghost__body {
            fill: $color-navy-200;
        }
    }

    &--clyde {
        .az-ghost__body {
            fill: #F4D1B6;
        }
    }

    &--frightened {
        .az-ghost__body {
            fill: $color-grey-300;
        }
    }

    &--blinking {
        .az-ghost__body {
            animation: az-ghost-blink 0.25s steps(1, end) infinite;
        }
    }
}

@keyframes az-ghost-blink {
    0%,
    49% {
        fill: $color-grey-300;
    }

    50%,
    100% {
        fill: $color-milk-100;
    }
}
</style>