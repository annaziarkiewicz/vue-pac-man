export type GameTransition = 'start' | 'levelComplete' | 'levelTransition' | 'lifeLost' | null

export type GameScreen = 'game' | 'menu' | 'highScores' | 'howToPlay'

export type Direction = 'up' | 'down' | 'left' | 'right'

export type TilePosition = {
	x: number
	y: number
}

export type MapSpawn = TilePosition & {
	direction: Direction
}

export type CharacterState = TilePosition & {
	direction: Direction
}

export type GhostName = 'blinky' | 'pinky' | 'inky' | 'clyde'

export type GhostState = CharacterState & {
	id: number
	name: GhostName
	startPosition: TilePosition
}