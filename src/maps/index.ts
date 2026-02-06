import { tanzanite } from '@/maps/tanzanite'
import { ruby } from '@/maps/ruby'
import { garnet } from '@/maps/garnet'
import { jadeite } from '@/maps/jadeite'
import { topaz } from '@/maps/topaz'
import { peridot } from '@/maps/peridot'
import { chrysolite } from '@/maps/chrysolite'
import { zircon } from '@/maps/zircon'
import { emerald } from '@/maps/emerald'
import { sapphire } from '@/maps/sapphire'

export type MapName =
    | 'tanzanite'
    | 'ruby'
    | 'garnet'
    | 'jadeite'
    | 'topaz'
    | 'peridot'
    | 'chrysolite'
    | 'zircon'
    | 'emerald'
    | 'sapphire'

export interface NamedMap {
    name: MapName
    data: string[]
}

export const MAPS: Record<MapName, string[]> = {
    tanzanite,
    ruby,
    garnet,
    jadeite,
    topaz,
    peridot,
    chrysolite,
    zircon,
    emerald,
    sapphire,
}

export const MAP_LIST: NamedMap[] = [
    { name: 'tanzanite', data: tanzanite },
    { name: 'ruby', data: ruby },
    { name: 'garnet', data: garnet },
    { name: 'jadeite', data: jadeite },
    { name: 'topaz', data: topaz },
    { name: 'peridot', data: peridot },
    { name: 'chrysolite', data: chrysolite },
    { name: 'zircon', data: zircon },
    { name: 'emerald', data: emerald },
    { name: 'sapphire', data: sapphire },
]