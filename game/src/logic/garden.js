// The garden: six raised beds of soil tiles. Each tile keeps its moisture and fertility from day
// to day; a plant grows one night's worth only if its soil was damp, and wilts after three dry nights.
import { CROPS, inSeason, stageOf } from './crops.js';
import { WEATHER } from './calendar.js';

export const TILE = 48;
export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BEDS = [
  { x: 112, y: 176 }, { x: 384, y: 176 }, { x: 656, y: 176 },
  { x: 112, y: 388 }, { x: 384, y: 388 }, { x: 656, y: 388 },
];
export const DAMP = 25;
const WILT_AFTER = 3;
const GROWTH_BY_FERTILITY = [0.75, 1, 1.15, 1.3];

export function makeGarden() {
  const tiles = [];
  BEDS.forEach((bed, b) => {
    for (let row = 0; row < BED_ROWS; row += 1) {
      for (let col = 0; col < BED_COLS; col += 1) {
        tiles.push({
          id: tiles.length, bed: b, col, row,
          x: bed.x + col * TILE, y: bed.y + row * TILE,
          tilled: false, moisture: 0, fertility: 1, plant: null,
        });
      }
    }
  });
  return { tiles };
}

export function tileAt(garden, px, py) {
  return garden.tiles.find((t) => px >= t.x && px < t.x + TILE && py >= t.y && py < t.y + TILE) ?? null;
}

export function tileCentre(tile) {
  return { x: tile.x + TILE / 2, y: tile.y + TILE / 2 };
}

/** The tiles a watering pour reaches: one, or a cross of five with the copper rose. */
export function pourTargets(garden, tile, rose) {
  if (!rose) return [tile];
  return garden.tiles.filter((t) => t.bed === tile.bed && Math.abs(t.col - tile.col) + Math.abs(t.row - tile.row) <= 1);
}

export function tillTile(tile) {
  if (tile.tilled && !tile.plant) return false;
  if (tile.plant && !tile.plant.wilted) return false;
  tile.plant = null;
  tile.tilled = true;
  return true;
}

export function waterTile(tile, amount = 60) {
  const before = tile.moisture;
  tile.moisture = Math.min(100, tile.moisture + amount);
  return tile.moisture > before;
}

export function sowTile(tile, cropId) {
  if (!tile.tilled || tile.plant) return false;
  tile.plant = { crop: cropId, progress: 0, dryNights: 0, thirstyNights: 0, harvests: 0, wilted: false };
  return true;
}

/** Picks a ripe plant: regrowing crops drop back to budding, the rest leave the soil bare. */
export function harvestTile(tile) {
  const plant = tile.plant;
  if (!plant || stageOf(plant) !== 4) return null;
  const crop = CROPS[plant.crop];
  const quality = Math.min(3, 1 + (tile.fertility >= 2 ? 1 : 0) + (plant.thirstyNights === 0 ? 1 : 0));
  tile.fertility = Math.max(0, Math.min(3, tile.fertility - crop.feed));
  plant.harvests += 1;
  if (crop.regrow > 0) {
    plant.progress = crop.days - crop.regrow;
    plant.thirstyNights = 0;
  } else {
    tile.plant = null;
  }
  return { crop: plant.crop, quality };
}

export function clearWilted(tile) {
  if (!tile.plant || !tile.plant.wilted) return false;
  tile.plant = null;
  return true;
}

export function compostTile(tile) {
  if (tile.fertility >= 3) return false;
  tile.fertility += 1;
  return true;
}

/**
 * One night in the garden: damp plants grow, dry ones count a thirsty night and wilt after
 * three, crops out of season wilt, then the day's weather dries the soil (or tomorrow's rain soaks it).
 */
export function passNight(garden, todayWeather, tomorrowWeather, tomorrowSeason) {
  const report = { grew: 0, thirsty: 0, wilted: 0, ripe: 0, rain: tomorrowWeather === 'rain' };
  for (const tile of garden.tiles) {
    const plant = tile.plant;
    if (plant && !plant.wilted) {
      const wasRipe = stageOf(plant) === 4;
      if (tile.moisture >= DAMP) {
        plant.progress += GROWTH_BY_FERTILITY[tile.fertility];
        plant.dryNights = 0;
        if (!wasRipe) report.grew += 1;
      } else {
        plant.dryNights += 1;
        plant.thirstyNights += 1;
        report.thirsty += 1;
        if (plant.dryNights >= WILT_AFTER) plant.wilted = true;
      }
      if (!inSeason(plant.crop, tomorrowSeason)) plant.wilted = true;
      if (plant.wilted) report.wilted += 1;
      else if (stageOf(plant) === 4 && !wasRipe) report.ripe += 1;
    }
    tile.moisture = Math.max(0, tile.moisture - WEATHER[todayWeather].evaporation);
    if (tomorrowWeather === 'rain') tile.moisture = 100;
  }
  return report;
}

export function moistureWord(moisture) {
  if (moisture >= 70) return 'Soaked';
  if (moisture >= 45) return 'Damp';
  if (moisture >= DAMP) return 'Moist';
  if (moisture > 0) return 'Drying';
  return 'Dry';
}
