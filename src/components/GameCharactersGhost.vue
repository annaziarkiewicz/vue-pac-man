<template>
    <div
        class="az-ghost"
        :style="ghostStyle"
    >
        <svg
            class="az-ghost__svg"
            width="36"
            height="36"
            viewBox="8 8 24 24"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid meet"
        >
            <path
                d="
                M 8 20
                A 12 12 0 0 1 32 20
                L 32 30
                Q 28 34 24 30
                Q 20 34 16 30
                Q 12 34 8 30
                Z
                "
                :fill="ghostFill"
            />

            <circle cx="16" cy="16" r="3" fill="#E7E7E3" />
            <circle cx="24" cy="16" r="3" fill="#E7E7E3" />

            <circle
                :cx="16 + eyeOffset.x"
                :cy="16 + eyeOffset.y"
                r="1.4"
                fill="#5D5D55"
            />
            <circle
                :cx="24 + eyeOffset.x"
                :cy="16 + eyeOffset.y"
                r="1.4"
                fill="#5D5D55"
            />
        </svg>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { CSSProperties } from 'vue'

const props = defineProps<{
    x: number
    y: number
    direction: 'up' | 'down' | 'left' | 'right'
    color?: string
    frightened?: boolean
    blink?: boolean
    tileSize: number
}>()

const frightenedColor = '#72726E'
const frightenedBlinkColor = '#F3F3F0'
const ghostSize = 36

const offset = (size: number) => (props.tileSize - size) / 2

const ghostStyle = computed<CSSProperties>(() => ({
    position: 'absolute',
    width: `${ghostSize}px`,
    height: `${ghostSize}px`,
    left: `${props.x * props.tileSize + offset(ghostSize)}px`,
    top: `${props.y * props.tileSize + offset(ghostSize)}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
}))

const ghostFill = computed(() => {
    if (!props.frightened) return props.color
    if (props.blink) {
        return Math.random() > 0.5
            ? frightenedColor
            : frightenedBlinkColor
    }
    return frightenedColor
})

const eyeOffset = computed(() => {
    if (props.direction === 'left') return { x: -1.2, y: 0 }
    if (props.direction === 'right') return { x: 1.2, y: 0 }
    if (props.direction === 'up') return { x: 0, y: -1.2 }
    return { x: 0, y: 1.2 }
})
</script>

<style lang="scss" scoped>
.az-ghost {
    &__svg {
        transform-origin: center;
    }
}
</style>