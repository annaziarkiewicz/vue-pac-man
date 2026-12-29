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
import { moonstone } from '@/maps/moonstone'
import { citrine } from '@/maps/citrine'
import { onyx } from '@/maps/onyx'
import { tourmaline } from '@/maps/tourmaline'
import { morganite } from '@/maps/morganite'
import { aquamarine } from '@/maps/aquamarine'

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
	sapphire,
	moonstone,
	citrine,
	onyx,
	tourmaline,
	morganite,
	aquamarine
}

export type MapName = keyof typeof maps