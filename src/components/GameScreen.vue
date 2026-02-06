<template>
    <div class="az-game-screen">
        <div
            class="az-game-screen__box"
            :class="{
                'az-game-screen__box--next': isWin,
                'az-game-screen__box--game-over': levelLost
            }"
        >
            <template v-if="!isWin && !levelLost">
                <div class="az-game-screen__heading">
                    Vue.js Pac-Man
                </div>

                <div class="az-game-screen__subtitle">
                    This is a classic arcade maze game where you guide a hungry pac-man through winding corridors, escaping ghosts to clear each level.
                </div>
            </template>

            <template v-else-if="isWin">
                <div class="az-game-screen__heading">
                    Level {{ level + 1 }}
                </div>

                <div class="az-game-screen__subtitle">
                    Ready for the next challenge?
                </div>
            </template>

            <template v-else>
                <div class="az-game-screen__heading">
                    Your score
                </div>

                <div class="az-game-screen__subtitle">
                    {{ score }}
                </div>
            </template>

            <div class="az-game-screen__action">
                <button
                    :class="buttonClass"
                    @click="handleClick"
                >
                    {{ buttonText }}
                </button>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

const props = defineProps<{
    score: number
    level: number
    levelLost: boolean
    isWin: boolean
    buttonText: string
}>()

const emit = defineEmits<{
    (e: 'startGame'): void
    (e: 'nextLevel'): void
}>()

const buttonClass = computed(() =>
    props.levelLost
        ? 'az-game-screen__button az-game-screen__button--rose'
        : 'az-game-screen__button az-game-screen__button--mint'
)

const handleClick = () => {
    if (props.levelLost) {
        emit('startGame')
        return
    }

    if (props.isWin) {
        emit('nextLevel')
        return
    }

    emit('startGame')
}
</script>

<style lang="scss" scoped>
.az-game-screen {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    background: #AFAFA880;

    &__box {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        width: 480px;
        height: 320px;
        padding: 0 84px;
        margin-top: 24px;
        background: $color-milk-200;
        box-shadow: 0 0 24px $color-grey-400;
        border-radius: 24px;

        &:before,
        &:after {
            content: '';
            position: absolute;
            pointer-events: none;
            background-repeat: no-repeat;
            background-size: contain;
        }

        &:before {
            bottom: 0;
            left: -180px;
            width: 241px;
            height: 240px;
            background-image: url('@/assets/mint.png');
        }

        &:after {
            bottom: 0;
            right: -180px;
            width: 241px;
            height: 240px;
            background-image: url('@/assets/rose.png');
        }

        &--game-over {
            &:before {
                left: -130px;
                width: 228px;
                background-image: url('@/assets/pac-man.png');
            }

            &:after {
                background-image: url('@/assets/navy.png');
            }
        }

        &--game-over,
        &--next {
            .az-game-screen__heading {
                text-transform: uppercase;
            }
        }
    }

    &__heading {
        font-size: 32px;
        font-weight: 700;
        line-height: 1;
        color: $color-milk-500;
        text-align: center;
    }

    &__subtitle {
        padding: 0 12px;
        font-size: 13px;
        font-weight: 200;
        line-height: 1.25rem;
        color: $color-grey-400;
        text-align: center;
    }

    &__action {
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: 100%;
    }

    &__button {
        width: 100%;
        padding: 16px;
        border-radius: 12px;
        font-size: 18px;
        font-weight: 500;
        text-transform: uppercase;
        transition: 0.5s;

        &--rose {
            background: $color-rose-200;

            &:hover {
                background: $color-rose-300;
            }
        }

        &--mint {
            background: $color-mint-300;

            &:hover {
                background: $color-mint-400;
            }
        }
    }
}
</style>