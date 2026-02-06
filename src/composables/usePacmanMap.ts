import { computed, ref } from 'vue'

import type { Direction, MapSpawn, TilePosition } from '@/types/pacMan'

export const usePacManMap = (initialMap: string[]) => {
    const mapData = ref(initialMap)

    const rows = computed(() => mapData.value.length)
    const cols = computed(() => mapData.value[0]?.length ?? 0)

    const spawn = ref<MapSpawn>({
        x: 0,
        y: 0,
        direction: 'right'
    })

    const dots = ref<TilePosition[]>([])
    const ghostSpawns = ref<TilePosition[]>([])
    const lookup = ref(new Set<string>())
    const powerDots = ref<TilePosition[]>([])
    const teleportRow = ref<number | null>(null)
    const walls = ref<TilePosition[]>([])

    const getDirectionFromBoardEdge = (x: number, y: number): Direction => {
        if (x === 0) return 'right'
        if (x === cols.value - 1) return 'left'
        if (y === 0) return 'down'
        if (y === rows.value - 1) return 'up'

        return 'right'
    }

    const parseMap = () => {
        dots.value = []
        ghostSpawns.value = []
        lookup.value = new Set()
        powerDots.value = []
        teleportRow.value = null
        walls.value = []

        mapData.value.forEach((row, y) => {
            row.split('').forEach((cell, x) => {
                if (cell === '#') {
                    walls.value.push({ x, y })
                    lookup.value.add(`${x}-${y}`)
                }

                if (cell === '.') {
                    dots.value.push({ x, y })
                }

                if (cell === 'O') {
                    powerDots.value.push({ x, y })
                }

                if (cell === 'P') {
                    spawn.value = {
                        x,
                        y,
                        direction: getDirectionFromBoardEdge(x, y)
                    }
                }

                if (cell === 'G') {
                    ghostSpawns.value.push({ x, y })
                }

                if (cell === 'T') {
                    teleportRow.value = y
                }
            })
        })
    }

    const setMap = (newMap: string[]) => {
        mapData.value = newMap
        parseMap()
    }

    const isWall = (x: number, y: number): boolean =>
        lookup.value.has(`${x}-${y}`)

    const isInside = (x: number, y: number): boolean =>
        x >= 0 && x < cols.value && y >= 0 && y < rows.value

    parseMap()

    return {
        cols,
        dots,
        ghostSpawns,
        isInside,
        isWall,
        mapData,
        powerDots,
        rows,
        setMap,
        spawn,
        teleportRow,
        walls
    }
}