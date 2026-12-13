// Screenshot scenes: ?shot=cover|bite|catch|shop drops the game into a real
// mid-play moment so the maker's screenshots show the game as it plays.

import { SPECIES } from './species.js';
import { WATER_Y } from './logic.js';

function species(id) { return SPECIES.find((s) => s.id === id); }

function seedLog(state) {
  const rows = [
    ['gilded', 3.8, 118, 'Dusk'], ['kelppike', 3.1, 30, 'Afternoon'],
    ['emberfin', 1.4, 12, 'Afternoon'], ['moonperch', 1.9, 21, 'Dusk'],
    ['coral', 1.2, 11, 'Noon'], ['pebble', 0.8, 7, 'Morning'],
  ];
  state.log = rows.map(([id, kg, value, time]) => ({ species: species(id), kg, value, day: 2, time }));
  state.basket = state.log.slice(0, 4);
  state.totalCaught = 14;
  state.bestKg = 3.8;
  state.day = 2;
  state.coins = 86;
  state.streak = 3;
  state.quest = { species: species('kelppike'), count: 2, progress: 1, reward: 69, done: false };
  state.bestStreak = 3;
  state.gear = { rod: 1, line: 1, lure: 1, lantern: 0 };
}

export function applyShot(state, shot) {
  if (!shot) return;
  seedLog(state);
  state.time = 8.61;
  if (shot === 'cover') {
    // Dusk, a Gilded Koi on the line mid-leap, tension in the green.
    state.timeIndex = 4;
    state.spot = 'kelp';
    state.castsLeft = 4;
    state.phase = 'reeling';
    state.bobber.x = 900; state.bobber.y = WATER_Y;
    state.fish = { species: species('gilded'), kg: 4.2, phase: 2.2 };
    state.tension = 58;
    state.distance = 58;
    state.stamina = 74;
    state.surging = 0;
    state.toast = 'Hooked a Gilded Koi! Hold to reel, ease off on surges.';
    state.toastTimer = 99;
    for (let i = 0; i < 26; i++) state.splashes.push({ x: 690 + (i * 37) % 130, y: WATER_Y - (i * 23) % 44, vx: 0, vy: 0, life: 0.9 });
    state.ripples.push({ x: 752, y: WATER_Y + 5, r: 42, life: 0.9 }, { x: 752, y: WATER_Y + 5, r: 74, life: 0.6 });
  } else if (shot === 'bite') {
    state.timeIndex = 0;
    state.spot = 'shallows';
    state.castsLeft = 7;
    state.phase = 'bite';
    state.bobber.x = 760; state.bobber.y = WATER_Y + 12;
    state.fish = { species: species('emberfin'), kg: 1.6, phase: 1.1 };
    state.biteTimer = 0.7;
    for (let i = 0; i < 18; i++) state.splashes.push({ x: 726 + (i * 29) % 72, y: WATER_Y - (i * 17) % 36, vx: 0, vy: 0, life: 0.9 });
    state.ripples.push({ x: 760, y: WATER_Y + 5, r: 36, life: 0.9 }, { x: 760, y: WATER_Y + 5, r: 64, life: 0.6 });
  } else if (shot === 'catch') {
    state.timeIndex = 4;
    state.spot = 'deep';
    state.castsLeft = 3;
    state.phase = 'caught';
    state.lastCatch = { species: species('storm'), kg: 11.4, value: 85, bonus: 11, day: 2, time: 'Dusk' };
    state.log.unshift(state.lastCatch);
    state.basket.push(state.lastCatch);
    state.totalCaught = 15;
    state.bestKg = 11.4;
  } else if (shot === 'shop') {
    state.timeIndex = 5;
    state.castsLeft = 0;
    state.phase = 'shop';
    state.shopFromDayEnd = true;
    state.coins = 164;
  }
}
