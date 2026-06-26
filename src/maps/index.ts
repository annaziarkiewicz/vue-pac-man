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

export const maps = {
	tanzanite,
	ruby,
	garnet,
	jadeite,
	topaz,
	peridot,
	chrysolite,
	zircon,
	emerald,
	sapphire
}

export type MapName = keyof typeof maps