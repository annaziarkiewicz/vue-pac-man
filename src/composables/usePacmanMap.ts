import { computed, ref } from 'vue'
import type { MapName } from '@/maps'
import { MAPS as maps } from '@/maps'

export type CellType = 'wall' | 'path'

export interface Cell {
    type: CellType
    dot: boolean
    special?: 'power'
}

export interface Teleport {
    id: number
    side: 'left' | 'right'
    yTile: number
}

export interface MapMeta {
    pacmanStart?: { x: number; y: number }
    ghostStarts: { x: number; y: number }[]
    teleportBase?: { x: number; y: number }
    teleports: Teleport[]
}

export const cols = 19
export const rows = 11
export const tileSize = 48

const validateMap = (mapRows: string[]) =>
    mapRows.length === rows &&
    mapRows.every(row => row.length === cols) &&
    mapRows.join('').split('').filter(c => c === 'P').length === 1 &&
    mapRows.join('').split('').filter(c => c === 'T').length === 1

export const usePacmanMap = (initialMap: MapName) => {
    const mapName = ref<MapName>(initialMap)
    const rawMap = computed(() => maps[mapName.value])

    const meta = ref<MapMeta>({
        ghostStarts: [],
        teleports: [],
    })

    const grid = computed<Cell[][]>(() => {
        const mapRows = rawMap.value
        validateMap(mapRows)

        const nextMeta: MapMeta = {
            ghostStarts: [],
            teleports: [],
        }

        const parsed = mapRows.map((row, y) =>
            row.split('').map((char, x): Cell => {
                if (char === '#') return { type: 'wall', dot: false }
                if (char === '.') return { type: 'path', dot: true }
                if (char === 'O') return { type: 'path', dot: false, special: 'power' }

                if (char === 'P') {
                    nextMeta.pacmanStart = { x, y }
                    return { type: 'path', dot: false }
                }

                if (char === 'G') {
                    nextMeta.ghostStarts.push({ x, y })
                    return { type: 'path', dot: false }
                }

                if (char === 'T') {
                    nextMeta.teleportBase = { x, y }
                    return { type: 'path', dot: false }
                }

                return { type: 'path', dot: false }
            })
        )

        if (nextMeta.teleportBase) {
            nextMeta.teleports = [
                { id: 0, side: 'left', yTile: nextMeta.teleportBase.y },
                { id: 1, side: 'right', yTile: nextMeta.teleportBase.y },
            ]
        }

        meta.value = nextMeta
        return parsed
    })

    const setMap = (name: MapName) => {
        mapName.value = name
    }

    const isInside = (x: number, y: number) =>
        x >= 0 && x < cols && y >= 0 && y < rows

    const isWall = (x: number, y: number) => {
        if (!isInside(x, y)) return true
        return grid.value[y][x].type === 'wall'
    }

    return {
        mapName,
        grid,
        meta,
        setMap,
        isInside,
        isWall,
        cols,
        rows,
        tileSize,
    }
}