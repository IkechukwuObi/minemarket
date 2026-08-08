// Real photographs of actual mining operations (CC-licensed, Wikimedia Commons —
// see public/img/credits-mines.json). The sample listings use invented names, so
// each is matched to a real operation of the same commodity + mine type:
//   Mponeng gold mine, Driefontein gold mine, Cullinan diamond mine,
//   Lonmin platinum (Marikana), Palabora copper, Sishen iron ore,
//   Xstrata ferrochrome (Lydenburg), open-cast coal, a terraced open pit, etc.

import { SCENE_PHOTOS } from "@/lib/mine-scenes"

/** Per-listing photo, keyed by the sample mine id (used by the local
 *  SAMPLE_MINES fallback, where `id` is a human slug). */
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

/** Per-listing photo, keyed by mine NAME. This is the map that actually
 *  matters in production: live Supabase rows have real UUID ids (never
 *  matching MINE_PHOTO_BY_ID), but were seeded from the same named listings
 *  as SAMPLE_MINES, so name is the stable join key across both. */
const MINE_PHOTO_BY_NAME: Record<string, string> = {
  "Northcape Gold Mine": "/img/mines/northcape-gold.jpg",
  "Magalies Gold Mine": "/img/mines/magalies-gold.jpg",
  "Lodestone Diamonds Mine": "/img/mines/lodestone-diamonds.jpg",
  "Eastfields Platinum Mine": "/img/mines/eastfields-platinum.jpg",
  "Highveld Manganese Mine": "/img/mines/highveld-manganese.jpg",
  "Beacon Chrome Mine": "/img/mines/beacon-chrome.jpg",
  "Silverstream Copper Mine": "/img/mines/silverstream-copper.jpg",
  "Ridgeline Iron Ore Mine": "/img/mines/ridgeline-iron-ore.jpg",
  "Citadel Coal Mine": "/img/mines/citadel-coal.jpg",
  "Ironstone Coal Mine": "/img/mines/ironstone-coal.jpg",
  "Riverbend Diamonds Mine": "/img/mines/riverbend-diamonds.jpg",
  "Cradle Manganese Mine": "/img/mines/cradle-manganese.jpg",
  "Sentinel Iron Ore Mine": "/img/mines/sentinel-iron-ore.jpg",
  "Bushveld Platinum Mine": "/img/mines/bushveld-platinum.jpg",
  "Phoenix Diamonds Mine": "/img/mines/phoenix-diamonds.jpg",
  "Meridian Copper Mine": "/img/mines/meridian-copper.jpg",
  "Aurora Iron Ore Mine": "/img/mines/aurora-iron-ore.jpg",
  "Kalahari Star Platinum Mine": "/img/mines/kalahari-star-platinum.jpg",
  "Goldenvale Copper Mine": "/img/mines/goldenvale-copper.jpg",
  "Summit Iron Ore Mine": "/img/mines/summit-iron-ore.jpg",
  "Vergelegen Gold Mine": "/img/mines/vergelegen-gold.jpg",
  "Karoo Platinum Mine": "/img/mines/karoo-platinum.jpg",
  "Kalahari Demo Mine": "/img/mines/kalahari-demo-manganese.jpg",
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

export function minePhotoByName(name: string | null | undefined): string | undefined {
  return name ? MINE_PHOTO_BY_NAME[name] : undefined
}

export function minePhotoByCommodity(key: string | null | undefined): string {
  if (!key) return MINE_PHOTO_BY_COMMODITY.gold
  return MINE_PHOTO_BY_COMMODITY[key] ?? MINE_PHOTO_BY_COMMODITY[key.replace(/s$/, "")] ?? SCENE_PHOTOS.pit
}
