import { ref, reactive, watchEffect } from 'vue'

export type Dir = 'up' | 'down' | 'left' | 'right'
export type GhostName = 'blinky' | 'pinky' | 'inky' | 'clyde'

const dirs: Record<Dir, { x: number; y: number }> = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
}

const opposite: Record<Dir, Dir> = {
    up: 'down',
    down: 'up',
    left: 'right',
    right: 'left',
}

const ghostColors: Record<GhostName, string> = {
    blinky: '#9AE0DE',
    pinky: '#E08DA6',
    inky: '#597992',
    clyde: '#62D6C6',
}

const normalDelay = 300
const frightenedDelay = 400
const blinkTime = 2000

export interface Ghost {
    id: number
    name: GhostName
    x: number
    y: number
    startX: number
    startY: number
    dir: Dir
    color: string
    lastMove: number
}

interface UseGhostsOptions {
    cols: number
    rows: number
    tileSize: number
    isWall: (x: number, y: number) => boolean
}

export const usePacmanGhosts = (
    ghostStarts: () => { x: number; y: number }[],
    pacman: { x: number; y: number; dir: { x: number; y: number } },
    options: UseGhostsOptions
) => {
    const ghosts = reactive<Ghost[]>([])

    const frightened = ref(false)
    const frightenedBlink = ref(false)

    let frightenedTimer: number | null = null
    let blinkTimer: number | null = null

    watchEffect(() => {
        const starts = ghostStarts()
        if (!starts.length) return

        ghosts.splice(0)

        starts.forEach((pos, index) => {
            const name = (['blinky', 'pinky', 'inky', 'clyde'][index] ?? 'blinky') as GhostName

            ghosts.push({
                id: index,
                name,
                x: pos.x,
                y: pos.y,
                startX: pos.x,
                startY: pos.y,
                dir: 'left',
                color: ghostColors[name],
                lastMove: 0,
            })
        })
    })

    const resetGhosts = () => {
        ghosts.forEach(ghost => {
            ghost.x = ghost.startX
            ghost.y = ghost.startY
            ghost.dir = 'left'
            ghost.lastMove = 0
        })
    }

    const canMove = (x: number, y: number) =>
        x >= 0 &&
        x < options.cols &&
        y >= 0 &&
        y < options.rows &&
        !options.isWall(x, y)

    const distance = (ax: number, ay: number, bx: number, by: number) =>
        Math.abs(ax - bx) + Math.abs(ay - by)

    const getTarget = (ghost: Ghost) => {
        if (frightened.value) {
            return {
                x: options.cols - pacman.x,
                y: options.rows - pacman.y,
            }
        }

        if (ghost.name === 'blinky') {
            return { x: pacman.x, y: pacman.y }
        }

        if (ghost.name === 'pinky') {
            return {
                x: pacman.x + pacman.dir.x * 4,
                y: pacman.y + pacman.dir.y * 4,
            }
        }

        if (ghost.name === 'inky') {
            return {
                x: pacman.x - pacman.dir.x * 2,
                y: pacman.y - pacman.dir.y * 2,
            }
        }

        return distance(ghost.x, ghost.y, pacman.x, pacman.y) < 6
            ? { x: 0, y: options.rows - 1 }
            : { x: pacman.x, y: pacman.y }
    }

    const occupied = (x: number, y: number, self: Ghost) =>
        ghosts.some(g => g !== self && g.x === x && g.y === y)

    const chooseDirection = (ghost: Ghost): Dir => {
        const target = getTarget(ghost)

        const possible = (Object.keys(dirs) as Dir[])
            .filter(dir => dir !== opposite[ghost.dir])
            .filter(dir => {
                const nx = ghost.x + dirs[dir].x
                const ny = ghost.y + dirs[dir].y
                return canMove(nx, ny) && !occupied(nx, ny, ghost)
            })

        if (possible.length) {
            let best = possible[0]
            let bestScore = Infinity

            possible.forEach(dir => {
                const nx = ghost.x + dirs[dir].x
                const ny = ghost.y + dirs[dir].y
                const score = distance(nx, ny, target.x, target.y)

                if (score < bestScore) {
                    bestScore = score
                    best = dir
                }
            })

            return best
        }

        const back = opposite[ghost.dir]
        const bx = ghost.x + dirs[back].x
        const by = ghost.y + dirs[back].y

        if (canMove(bx, by) && !occupied(bx, by, ghost)) {
            return back
        }

        return ghost.dir
    }

    const moveGhosts = () => {
        const now = performance.now()
        const delay = frightened.value ? frightenedDelay : normalDelay

        ghosts.forEach(ghost => {
            if (now - ghost.lastMove < delay) return

            const dir = chooseDirection(ghost)
            const nx = ghost.x + dirs[dir].x
            const ny = ghost.y + dirs[dir].y

            if (canMove(nx, ny) && !occupied(nx, ny, ghost)) {
                ghost.x = nx
                ghost.y = ny
                ghost.dir = dir
                ghost.lastMove = now
            }
        })
    }

    const startFrightened = (duration: number) => {
        frightened.value = true
        frightenedBlink.value = false

        if (frightenedTimer) clearTimeout(frightenedTimer)
        if (blinkTimer) clearTimeout(blinkTimer)

        blinkTimer = window.setTimeout(() => {
            frightenedBlink.value = true
        }, Math.max(0, duration - blinkTime))

        frightenedTimer = window.setTimeout(() => {
            frightened.value = false
            frightenedBlink.value = false
        }, duration)
    }

    return {
        ghosts,
        frightened,
        frightenedBlink,
        moveGhosts,
        resetGhosts,
        startFrightened,
    }
}