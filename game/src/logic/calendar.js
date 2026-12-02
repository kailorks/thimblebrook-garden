// The garden year: three 28-day seasons, a weekday for every date and a weather forecast drawn
// from the seed. Rain waters every bed; a heatwave dries soil fast.
import { makeRng } from './rng.js';

export const SEASONS = ['spring', 'summer', 'autumn'];
export const SEASON_NAMES = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn' };
export const DAYS_PER_SEASON = 28;
export const DAYS_PER_YEAR = DAYS_PER_SEASON * SEASONS.length;
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const WEATHER = {
  sun: { name: 'Sunny', evaporation: 34 },
  cloud: { name: 'Cloudy', evaporation: 18 },
  rain: { name: 'Rain', evaporation: 0 },
  heat: { name: 'Heatwave', evaporation: 52 },
};

const CHANCES = {
  spring: [['rain', 0.32], ['cloud', 0.3], ['sun', 0.38]],
  summer: [['heat', 0.24], ['sun', 0.46], ['cloud', 0.14], ['rain', 0.16]],
  autumn: [['rain', 0.3], ['cloud', 0.36], ['sun', 0.34]],
};

export function dateOf(day) {
  const seasonIndex = Math.floor(day / DAYS_PER_SEASON) % SEASONS.length;
  return {
    season: SEASONS[seasonIndex],
    seasonName: SEASON_NAMES[SEASONS[seasonIndex]],
    dayOfSeason: (day % DAYS_PER_SEASON) + 1,
    weekday: WEEKDAYS[day % 7],
    year: 1 + Math.floor(day / DAYS_PER_YEAR),
  };
}

export function seasonOf(day) {
  return dateOf(day).season;
}

/** One weather kind per day of the year; the first day of each season is fair. */
export function makeForecast(seed) {
  const rng = makeRng(seed * 7919 + 17);
  const days = [];
  for (let day = 0; day < DAYS_PER_YEAR; day += 1) {
    const season = seasonOf(day);
    if (day % DAYS_PER_SEASON === 0) {
      days.push('sun');
      continue;
    }
    let roll = rng.next();
    let kind = 'sun';
    for (const [name, chance] of CHANCES[season]) {
      if (roll < chance) {
        kind = name;
        break;
      }
      roll -= chance;
    }
    days.push(kind);
  }
  return days;
}

export function weatherOn(forecast, day) {
  return forecast[day % DAYS_PER_YEAR];
}

/** The clock as "9:40 AM". */
export function clockLabel(minutes) {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes % 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}
