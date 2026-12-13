// The fish of Emberfin Cove: every species the cove holds, where and when it
// bites, how hard it fights, and the colours it is drawn with.

export const SPOTS = [
  { id: 'shallows', name: 'Sunny Shallows', key: '1', note: 'easy fish, quick bites' },
  { id: 'kelp', name: 'Kelp Reef', key: '2', note: 'striped hunters hide here' },
  { id: 'deep', name: 'The Deep Drop', key: '3', note: 'slow bites, heavy fish' },
];

export const TIMES = ['Dawn', 'Morning', 'Noon', 'Afternoon', 'Dusk', 'Night'];

// body: length/height ratio, tail: tail fin size, pattern: how it is marked.
export const SPECIES = [
  { id: 'pebble', name: 'Pebble Trout', rarity: 'Common', spots: ['shallows'], times: [0, 1, 2, 3, 4],
    weight: [0.3, 1.2], value: 6, fight: 0.55, body: 2.6, tail: 0.32, pattern: 'spots',
    colors: { back: '#7d8f6a', belly: '#e8e3c8', fin: '#a8b184', mark: '#4c5a3e' } },
  { id: 'emberfin', name: 'Emberfin', rarity: 'Common', spots: ['shallows', 'kelp'], times: [0, 3, 4, 5],
    weight: [0.4, 1.8], value: 9, fight: 0.7, body: 2.4, tail: 0.42, pattern: 'flame',
    colors: { back: '#c64b2a', belly: '#ffb347', fin: '#ff7a3c', mark: '#7e2413' } },
  { id: 'coral', name: 'Coral Bream', rarity: 'Common', spots: ['shallows', 'kelp'], times: [1, 2, 3],
    weight: [0.5, 2.0], value: 10, fight: 0.65, body: 1.9, tail: 0.36, pattern: 'bands',
    colors: { back: '#d96a8a', belly: '#ffd9c9', fin: '#f2a0b5', mark: '#a63d5c' } },
  { id: 'moonperch', name: 'Moonperch', rarity: 'Uncommon', spots: ['shallows', 'deep'], times: [4, 5, 0],
    weight: [0.6, 2.4], value: 16, fight: 0.85, body: 2.2, tail: 0.38, pattern: 'crescent',
    colors: { back: '#5a6fa8', belly: '#e6ecff', fin: '#93a7d9', mark: '#33406e' } },
  { id: 'kelppike', name: 'Kelp Pike', rarity: 'Uncommon', spots: ['kelp'], times: [0, 1, 3, 4],
    weight: [1.2, 4.5], value: 22, fight: 1.15, body: 3.6, tail: 0.3, pattern: 'stripes',
    colors: { back: '#3e6b3a', belly: '#cfd8a8', fin: '#5d8a52', mark: '#24401f' } },
  { id: 'glass', name: 'Glass Minnow', rarity: 'Uncommon', spots: ['shallows', 'kelp', 'deep'], times: [1, 2],
    weight: [0.1, 0.4], value: 14, fight: 0.4, body: 3.0, tail: 0.34, pattern: 'shine',
    colors: { back: '#9fd8e8', belly: '#f4feff', fin: '#c9f0f7', mark: '#5fa8bd' } },
  { id: 'lantern', name: 'Lantern Eel', rarity: 'Rare', spots: ['deep', 'kelp'], times: [5, 4],
    weight: [0.8, 3.2], value: 38, fight: 1.05, body: 4.6, tail: 0.22, pattern: 'glow',
    colors: { back: '#2c2a4a', belly: '#6a6396', fin: '#45406e', mark: '#ffd76a' } },
  { id: 'storm', name: 'Storm Marlin', rarity: 'Rare', spots: ['deep'], times: [2, 3, 4],
    weight: [6, 18], value: 55, fight: 1.6, body: 3.4, tail: 0.36, pattern: 'spear',
    colors: { back: '#274b73', belly: '#d7e6f2', fin: '#3f74a8', mark: '#16283d' } },
  { id: 'gilded', name: 'Gilded Koi', rarity: 'Legendary', spots: ['shallows', 'kelp', 'deep'], times: [0, 4],
    weight: [1.5, 5.5], value: 120, fight: 1.35, body: 2.5, tail: 0.44, pattern: 'flame',
    colors: { back: '#c47f16', belly: '#ffd76a', fin: '#eda93c', mark: '#8a5208' } },
  { id: 'abyss', name: 'Abyss Lanternfish', rarity: 'Legendary', spots: ['deep'], times: [5],
    weight: [2, 7], value: 150, fight: 1.5, body: 2.1, tail: 0.4, pattern: 'glow',
    colors: { back: '#1d2440', belly: '#4a5a8a', fin: '#2e3a63', mark: '#7ef0d4' } },
];

export const RARITY_COLORS = {
  Common: '#cfd8dc', Uncommon: '#7fd08a', Rare: '#6ab8ff', Legendary: '#ffc94e',
};

// Pick the fish that takes the bait: spot and time filter the pool, a longer
// cast and a better lure tilt it toward the heavy, valuable end.
export function pickSpecies(state, castDistance) {
  const pool = SPECIES.filter((s) => s.spots.includes(state.spot) && s.times.includes(state.timeIndex));
  const usable = pool.length ? pool : SPECIES.filter((s) => s.spots.includes(state.spot));
  const luck = 0.55 + castDistance * 0.7 + state.gear.lure * 0.35;
  const weighted = usable.map((s) => {
    const base = { Common: 100, Uncommon: 42, Rare: 15, Legendary: 3.2 }[s.rarity];
    const tilt = s.rarity === 'Common' ? 1 : Math.pow(luck, s.rarity === 'Legendary' ? 2 : 1.2);
    return { s, w: base * tilt };
  });
  let roll = Math.random() * weighted.reduce((a, b) => a + b.w, 0);
  for (const { s, w } of weighted) { roll -= w; if (roll <= 0) return s; }
  return weighted[weighted.length - 1].s;
}

export function rollWeight(species) {
  const [lo, hi] = species.weight;
  const t = Math.pow(Math.random(), 1.6); // most fish are modest, a few are trophies
  return lo + (hi - lo) * t;
}

export function fishValue(species, kg) {
  const [lo, hi] = species.weight;
  const sizeBonus = 0.7 + 0.9 * ((kg - lo) / Math.max(0.01, hi - lo));
  return Math.max(1, Math.round(species.value * sizeBonus));
}
