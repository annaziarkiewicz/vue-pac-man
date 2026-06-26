<template>
    <div
        class="az-tile"
        :style="style"
    >
        <div
            v-if="type === 'wall'"
            class="az-tile__wall"
        />

        <div
            v-if="type === 'dot'"
            class="az-tile__dot"
        />

        <div
            v-if="type === 'powerDot'"
            class="az-tile__power-dot"
        />
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

type TileType = 'wall' | 'dot' | 'powerDot'

const props = defineProps<{
    tile: number
    type: TileType
    x: number
    y: number
}>()

const style = computed(() => ({
    left: `${props.x * props.tile}px`,
    top: `${props.y * props.tile}px`
}))
</script>

<style lang="scss" scoped>
.az-tile {
    position: absolute;
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;

    &:has(.az-tile__wall) {
        border: 0.5px solid $color-milk-300;
    }

    &__wall {
        width: 47px;
        height: 47px;
        background: $color-milk-200;
        border: 23.5px solid;
        border-color:
            $color-milk-100
            rgba(0, 0, 0, 0.05)
            rgba(0, 0, 0, 0.15)
            rgba(0, 0, 0, 0.05);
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
}
</style>