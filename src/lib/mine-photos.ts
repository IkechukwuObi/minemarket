// Real photographs of actual mining operations (CC-licensed, Wikimedia Commons —
// see public/img/credits-mines.json). The sample listings use invented names, so
// each is matched to a real operation of the same commodity + mine type:
//   Mponeng gold mine, Driefontein gold mine, Cullinan diamond mine,
//   Lonmin platinum (Marikana), Palabora copper, Sishen iron ore,
//   Xstrata ferrochrome (Lydenburg), open-cast coal, a terraced open pit, etc.

import { SCENE_PHOTOS } from "@/lib/mine-scenes"

/** Per-listing photo, keyed by the sample mine id. */
const MINE_PHOTO_BY_ID: Record<string, string> = {
  "northcape-gold": "/img/mines/northcape-gold.jpg",
  "magalies-gold": "/img/mines/magalies-gold.jpg",
  "lodestone-diamonds": "/img/mines/lodestone-diamonds.jpg",
  "eastfields-platinum": "/img/mines/eastfields-platinum.jpg",
  "highveld-manganese": "/img/mines/highveld-manganese.jpg",
  "beacon-chrome": "/img/mines/beacon-chrome.jpg",
  "silverstream-copper": "/img/mines/silverstream-copper.jpg",
  "ridgeline-iron-ore": "/img/mines/ridgeline-iron-ore.jpg",
  "citadel-coal": "/img/mines/citadel-coal.jpg",
  "ironstone-coal": "/img/mines/ironstone-coal.jpg",
}

/** Representative real mine photo per commodity (used for the commodity grid and
 *  as a fallback for live listings without a per-mine photo). */
const MINE_PHOTO_BY_COMMODITY: Record<string, string> = {
  gold: "/img/mines/northcape-gold.jpg",
  platinum: "/img/mines/eastfields-platinum.jpg",
  chrome: "/img/mines/beacon-chrome.jpg",
  manganese: "/img/mines/highveld-manganese.jpg",
  coal: "/img/mines/citadel-coal.jpg",
  ironore: "/img/mines/ridgeline-iron-ore.jpg",
  diamonds: "/img/mines/lodestone-diamonds.jpg",
  copper: "/img/mines/silverstream-copper.jpg",
}

export function minePhotoById(id: string | null | undefined): string | undefined {
  return id ? MINE_PHOTO_BY_ID[id] : undefined
}

export function minePhotoByCommodity(key: string | null | undefined): string {
  if (!key) return MINE_PHOTO_BY_COMMODITY.gold
  return MINE_PHOTO_BY_COMMODITY[key] ?? MINE_PHOTO_BY_COMMODITY[key.replace(/s$/, "")] ?? SCENE_PHOTOS.pit
}
