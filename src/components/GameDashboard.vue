<template>
    <div class="az-dashboard">
        <div class="az-dashboard__score">
            Score: {{ score }}
        </div>

        <div
            v-if="paused"
            class="az-dashboard__paused"
        >
            Paused
        </div>

        <div
            v-else
            class="az-dashboard__level"
        >
            Level {{ level }}
        </div>

        <div class="az-dashboard__lives">
            <span
                v-for="order in livesOrder"
                :key="order"
                class="az-dashboard__heart"
                :class="{
                    'az-dashboard__heart--full': order <= lives,
                    'az-dashboard__heart--empty': order > lives
                }"
                v-html="heartSvg"
            />
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

interface Props {
    score: number
    level: number
    lives: number
    paused: boolean
}

defineProps<Props>()

const maxLives = 5

const livesOrder = computed(() =>
    Array.from({ length: maxLives }, (_, index) => maxLives - index)
)

const heartSvg = `
<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 20.408c-.492.308-.903.546-1.192.709-.153.086-.308.17-.463.252h-.002a.75.75 0 01-.686 0 16.709 16.709 0 01-.465-.252 31.147 31.147 0 01-4.803-3.34C3.8 15.572 1 12.331 1 8.513 1 5.052 3.829 2.5 6.736 2.5 9.03 2.5 10.881 3.726 12 5.605 13.12 3.726 14.97 2.5 17.264 2.5 20.17 2.5 23 5.052 23 8.514c0 3.818-2.801 7.06-5.389 9.262A31.146 31.146 0 0114 20.408z"/>
</svg>
`
</script>

<style lang="scss" scoped>
.az-dashboard {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 24px;
    padding: 0 8px;
    background: $color-grey-200;
    font-size: 13px;
    font-weight: 400;
    color: $color-grey-400;

    &__score {
        width: 120px;
    }

    &__level {
        text-align: center;
    }

    &__paused {
        font-weight: 700;
        text-align: center;
        text-transform: uppercase;
    }

    &__lives {
        display: flex;
        justify-content: flex-end;
        width: 120px;
        gap: 4px;
    }

    &__heart {
        display: inline-flex;
        width: 15px;
        height: 15px;

        &--full {
            :deep(svg) {
                fill: $color-rose-200;
            }
        }

        &--empty {
            :deep(svg) {
                fill: $color-milk-300;
            }
        }
    }
}
</style>