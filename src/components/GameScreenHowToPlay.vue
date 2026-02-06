<template>
	<section class="az-how-to-play">
		<div class="az-how-to-play__heading">How to play</div>
		<button class="az-how-to-play__close" @click="emit('close')">✕</button>

		<div class="az-how-to-play__content">
			<div class="az-how-to-play__description">
				This is a classic arcade maze game where you guide Pac-Man through
				corridors, collect every dot and avoid ghosts. Eat a power dot to
				frighten the ghosts, then catch them for bonus points. Clear every
				dot and power dot to advance to the next level.
			</div>

			<div class="az-how-to-play__row">
				<div class="az-elements">
					<div class="az-elements__heading">Game elements:</div>

					<div class="az-elements__item">
						<div class="az-elements__item-tile">
							<GameTile
								:tile="tile"
								type="wall"
								:x="0"
								:y="0"
							/>
						</div>
						<div class="az-elements__item-name">wall</div>
					</div>

					<div class="az-elements__item">
						<div class="az-elements__item-tile">
							<GameTile
								:tile="tile"
								type="dot"
								:x="0"
								:y="0"
							/>
						</div>
						<div class="az-elements__item-name">dot</div>
					</div>

					<div class="az-elements__item">
						<div class="az-elements__item-tile">
							<GameTile
								:tile="tile"
								type="powerDot"
								:x="0"
								:y="0"
							/>
						</div>
						<div class="az-elements__item-name">power dot</div>
					</div>

					<div class="az-elements__item">
						<div class="az-elements__item-tile">
							<GameCharacterPacMan
								:character="pacMan"
								:cols="cols"
								:paused="false"
								:tile="tile"
							/>
						</div>
						<div class="az-elements__item-name">pac-man</div>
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

				<div class="az-controls">
					<div class="az-controls__heading">Game controls:</div>

					<div class="az-controls__item">
						<div class="az-controls__arrows">
							<div>
								<GameScreenKey key-type="arrow">▲</GameScreenKey>
							</div>

							<div>
								<GameScreenKey key-type="arrow">◀</GameScreenKey>
								<GameScreenKey key-type="arrow">▼</GameScreenKey>
								<GameScreenKey key-type="arrow">▶</GameScreenKey>
							</div>
						</div>

						<div class="az-controls__item-name">
							control Pac-Man movement
						</div>
					</div>
				</div>

				<div class="az-shortcodes">
					<div class="az-shortcodes__heading">Shortcuts:</div>

					<div class="az-shortcodes__item">
						<GameScreenKey key-type="letter">M</GameScreenKey>
						<div class="az-shortcodes__item-name">menu</div>
					</div>

					<div class="az-shortcodes__item">
						<GameScreenKey key-type="letter">P</GameScreenKey>
						<div class="az-shortcodes__item-name">pause</div>
					</div>

					<div class="az-shortcodes__item">
						<GameScreenKey key-type="letter">R</GameScreenKey>
						<div class="az-shortcodes__item-name">reset game</div>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>

<script lang="ts" setup>
import GameCharacterGhost from '@/components/GameCharacterGhost.vue'
import GameCharacterPacMan from '@/components/GameCharacterPacMan.vue'
import GameScreenKey from '@/components/GameScreenKey.vue'
import GameTile from '@/components/GameTile.vue'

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

const ghosts: GhostState[] = [
	{
		direction: 'left',
		id: 0,
		name: 'blinky',
		startPosition: {
			x: 0,
			y: 0
		},
		x: 0,
		y: 0
	},
	{
		direction: 'left',
		id: 1,
		name: 'pinky',
		startPosition: {
			x: 0,
			y: 0
		},
		x: 0,
		y: 0
	},
	{
		direction: 'left',
		id: 2,
		name: 'inky',
		startPosition: {
			x: 0,
			y: 0
		},
		x: 0,
		y: 0
	},
	{
		direction: 'left',
		id: 3,
		name: 'clyde',
		startPosition: {
			x: 0,
			y: 0
		},
		x: 0,
		y: 0
	}
]

const emit = defineEmits<{
	(e: 'close'): void
}>()
</script>

<style lang="scss" scoped>
.az-how-to-play {
	position: absolute;
	inset: 0;
	overflow-y: scroll;
	width: 100%;
	height: 100%;
	padding: 24px 48px;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: start;
	gap: 24px;
	background: $color-milk-200;

	&__heading {
		font-size: 48px;
		font-weight: 700;
		line-height: 1em;
		color: $color-navy-200;
		text-transform: uppercase;
	}

	&__close {
		position: absolute;
		top: 30px;
		right: 30px;
		width: 36px;
		height: 36px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		cursor: pointer;
		background: $color-navy-200;
		color: $color-milk-200;
		transition: 0.5s;

		&:hover {
			background: $color-navy-300;
		}
	}

	&__content {
		display: flex;
		flex-direction: column;
		gap: 48px;
		color: $color-grey-400;
	}

	&__description {
		font-size: 20px;
		line-height: 1.5em;
		text-align: justify;
	}

	&__row {
		display: flex;
		flex-direction: row;
		gap: 48px;

		[class$='heading'] {
			margin-bottom: 8px;
			font-size: 15px;
			font-weight: 500;
			line-height: 1.35em;
			text-transform: uppercase;
		}

		[class$='item'] {
			display: flex;
			flex-direction: row;
			align-items: center;
			gap: 12px;
		}

		[class$='name'] {
			font-size: 15px;
			line-height: 1.5em;
		}
	}

	.az-elements {
		width: calc(100% - 568px);
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-template-rows: auto repeat(4, 48px);
		grid-auto-flow: column;
		column-gap: 8px;
		row-gap: 8px;

		&__heading {
			grid-column: 1 / -1;
		}

		[class$='item-tile'] {
			position: relative;
			width: 48px;
			height: 48px;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		:deep(.az-tile__dot),
		:deep(.az-tile__power-dot) {
			background: $color-milk-100;
		}

		:deep(.az-pac-man:before),
		:deep(.az-pac-man:after) {
			background: $color-milk-100;
		}
	}

	.az-controls,
	.az-shortcodes {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.az-controls {
		width: 320px;

		[class$='item'] {
			flex-direction: column;
			align-items: flex-start;
		}

		&__arrows {
			width: 136px;
			height: 68px;
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 8px;

			> div {
				display: flex;
				gap: 8px;
			}
		}
	}

	.az-shortcodes {
		width: 200px;
	}
}
</style>