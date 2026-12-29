<template>
    <ScreenContainer
        heading="How to play"
        close-label="Close How to play"
        description="This is a classic arcade maze game where you guide Pac-Man through corridors, collect every dot and avoid ghosts. Eat a power dot to frighten the ghosts, then catch them for bonus points. Clear every dot and power dot to advance to the next level."
        variant="navy"
        @close="emit('close')"
    >
        <div class="az-instructions">
            <ScreenSection heading="Game elements:">
                <div class="az-elements">
                    <div class="az-elements__item">
                        <div class="az-elements__item-tile">
                            <TileWall :tile-size="tile" />
                        </div>
                        <div class="az-elements__item-name">wall</div>
                    </div>

                    <div class="az-elements__item">
                        <div class="az-elements__item-tile az-elements__item-tile--board">
                            <GameCharacterPacMan
                                :character="pacMan"
                                :cols="cols"
                                :paused="false"
                                :tile="tile"
                            />
                        </div>
                        <div class="az-elements__item-name">pac-man</div>
                    </div>

                    <div class="az-elements__item">
                        <div class="az-elements__item-tile az-elements__item-tile--board">
                            <GameDot :tile="tile" :x="0" :y="0" power />
                        </div>
                        <div class="az-elements__item-name">power dot</div>
                    </div>

                    <div class="az-elements__item">
                        <div class="az-elements__item-tile az-elements__item-tile--board">
                            <GameDot :tile="tile" :x="0" :y="0" />
                        </div>
                        <div class="az-elements__item-name">dot</div>
                    </div>

                    <div
                        v-for="ghost in ghosts"
                        :key="ghost.id"
                        class="az-elements__item"
                    >
                        <div class="az-elements__item-tile">
                            <GameCharacterGhost
                                :ghost="ghost"
                                :is-frightened="false"
                                :is-frightened-blink="false"
                                :tile="tile"
                            />
                        </div>
                        <div class="az-elements__item-name">{{ ghost.name }}</div>
                    </div>
                </div>
            </ScreenSection>
            <ScreenSection heading="Game controls:">
                <div class="az-controls__item">
                    <div class="az-controls__item-key">
                        <ScreenKey key-type="arrows" />
                    </div>
                    <div class="az-controls__item-name">control Pac-Man movement</div>
                </div>
            </ScreenSection>
            <ScreenShortcuts />

            <ScreenSection
                class="az-instructions__scoring"
                heading="Game scoring:"
                description="Each dot is worth 10 points and each power dot is worth 50 points. Catch a frightened ghost to earn 250 points."
            />
        </div>
    </ScreenContainer>
</template>

<script lang="ts" setup>
import { ScreenContainer, ScreenKey, ScreenSection, ScreenShortcuts, TileWall } from 'vue-design-system'
import GameDot from '@/components/GameDot.vue'
import GameCharacterGhost from '@/components/GameCharacterGhost.vue'
import GameCharacterPacMan from '@/components/GameCharacterPacman.vue'
import type {
    CharacterState,
    GhostState
} from '@/types/pacMan'

const cols = 19
const tile = 48

const pacMan: CharacterState = {
    direction: 'right',
    x: 0,
    y: 0
}

const ghosts: GhostState[] = (['blinky', 'pinky', 'inky', 'clyde'] as const).map((name, id) => ({
    direction: 'left',
    id,
    name,
    startPosition: { x: 0, y: 0 },
    x: 0,
    y: 0
}))

const emit = defineEmits<{ close: [] }>()
</script>

<style lang="scss" scoped>
.az-instructions {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr)) 190px;
    gap: 36px 24px;

    &__scoring {
        grid-column: 1 / -1;
    }
}

.az-elements__item,
.az-controls__item {
    display: flex;
    align-items: center;
    gap: 12px;
}

.az-controls__item-key {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    min-height: 40px;
}

.az-elements {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px 24px;

    &__item-tile {
        position: relative;
        width: 48px;
        height: 48px;

        &--board {
            @include themes(background, $art: $color-milk-600, $dark: $color-grey-500);
        }
    }
}
</style>