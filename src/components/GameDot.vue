<template>
    <div
        class="az-dot"
        :class="{ 'az-dot--power': power }"
        :style="{ left: `${(x + 0.5) * tile}px`, top: `${(y + 0.5) * tile}px` }"
    />
</template>

<script lang="ts" setup>
defineProps<{
    tile: number
    power?: boolean
    x: number
    y: number
}>()
</script>

<style lang="scss" scoped>
.az-dot {
    position: absolute;
    transform: translate(-50%, -50%);
    width: 14px;
    height: 14px;
    @include themes(background, $art: $color-milk-200, $dark: $color-milk-600);
    border-radius: 50%;

    &--power {
        width: 20px;
        height: 20px;
    }
}
</style>