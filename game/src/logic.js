// The catch loop: charge a cast, wait for the bite, hook it, then reel the
// fish in by reading the tension — hold to pull, ease off when it surges.

import { CASTS_PER_DAY, GEAR, basketValue, say } from './state.js';
import { SPECIES, TIMES, fishValue, pickSpecies, rollWeight } from './species.js';
import { sfx } from './audio.js';

export const WATER_Y = 452;
export const ROD_TIP = { x: 318, y: 268 };

// The harbour board posts one order a day: a species, a count, a reward.
export function newQuest(state) {
  const pool = SPECIES.filter((s) => s.rarity !== 'Legendary');
  const species = pool[Math.floor(Math.random() * pool.length)];
  const count = species.rarity === 'Rare' ? 1 : 2 + Math.floor(Math.random() * 2);
  state.quest = { species, count, progress: 0, reward: 25 + count * species.value, done: false };
}

export function startCharge(state) {
  if (state.phase !== 'ready') return;
  state.phase = 'charging';
  state.power = 0;
  state.powerDir = 1;
}

export function releaseCast(state) {
  if (state.phase !== 'charging') return;
  const reach = 0.25 + (state.power / 100) * 0.75;
  state.bobber.tx = 470 + reach * 640;
  state.bobber.t = 0;
  state.bobber.dip = 0;
  state.castReach = reach;
  state.phase = 'flying';
  sfx.cast();
}

function landBobber(state) {
  state.bobber.x = state.bobber.tx;
  state.bobber.y = WATER_Y;
  state.phase = 'waiting';
  const lureSpeed = 1 - state.gear.lure * 0.13;
  const nightSlow = state.timeIndex === 5 ? Math.max(0.55, 1.25 - state.gear.lantern * 0.22) : 1;
  const spotSlow = state.spot === 'deep' ? 1.35 : state.spot === 'kelp' ? 1.1 : 0.9;
  state.waitTimer = (1.6 + Math.random() * 2.6) * lureSpeed * nightSlow * spotSlow;
  state.nibbleTimer = 0.7 + Math.random() * 0.9;
  state.fish = null;
  splash(state, state.bobber.x, WATER_Y, 10);
  sfx.plop();
}

export function splash(state, x, y, count = 14, power = 1) {
  for (let i = 0; i < count; i++) {
    state.splashes.push({
      x, y, vx: (Math.random() - 0.5) * 130 * power,
      vy: -(60 + Math.random() * 150) * power, life: 0.55 + Math.random() * 0.4,
    });
  }
  state.ripples.push({ x, y: y + 4, r: 6, life: 1 });
}

function beginBite(state) {
  const species = pickSpecies(state, state.castReach ?? 0.5);
  const kg = rollWeight(species);
  state.fish = { species, kg, x: state.bobber.x + 46, y: WATER_Y + 58, dir: -1, phase: Math.random() * 9 };
  state.phase = 'bite';
  state.biteTimer = 0.85 + state.gear.rod * 0.22;
  state.bobber.dip = 1;
  splash(state, state.bobber.x, WATER_Y, 16, 1.1);
  sfx.bite();
}

export function pressAction(state) {
  // One button does the moment's job: charge, hook, or start reeling.
  if (state.phase === 'ready') startCharge(state);
  else if (state.phase === 'bite') hookFish(state);
  else if (state.phase === 'waiting') {
    state.streak = 0;
    say(state, 'Too soon — you scared it off!');
    sfx.escape();
    endCast(state);
  }
}

function hookFish(state) {
  const biteWindow = 0.85 + state.gear.rod * 0.22;
  const perfect = state.biteTimer > biteWindow - 0.34;
  state.perfectHook = perfect;
  state.phase = 'reeling';
  state.tension = 42;
  state.distance = 100;
  state.stamina = (42 + state.fish.species.fight * 36 + state.fish.kg * 3) * (perfect ? 0.72 : 1);
  state.surgeTimer = 1.1 + Math.random() * 1.2;
  state.surging = 0;
  state.slackTimer = 0;
  splash(state, state.bobber.x, WATER_Y, 22, 1.4);
  sfx.hook();
  say(state, perfect
    ? `Perfect hook on a ${state.fish.species.name}! It is already tired.`
    : `Hooked a ${state.fish.species.name}! Hold to reel, ease off on surges.`, 2.8);
}

function endCast(state) {
  state.fish = null;
  state.bobber.dip = 0;
  state.castsLeft -= 1;
  state.timeIndex = (state.timeIndex + 1) % TIMES.length;
  if (state.castsLeft <= 0) {
    state.phase = 'shop';
    state.shopFromDayEnd = true;
    say(state, `Day ${state.day} is done. Sell the catch and gear up!`, 4);
  } else {
    state.phase = 'ready';
  }
}

function landFish(state) {
  const { species, kg } = state.fish;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const bonus = Math.min(20, (state.streak - 1) * 3) + (state.perfectHook ? 5 : 0);
  const value = fishValue(species, kg) + bonus;
  const entry = { species, kg, value, bonus, day: state.day, time: TIMES[state.timeIndex] };
  state.basket.push(entry);
  state.log.unshift(entry);
  state.totalCaught += 1;
  state.bestKg = Math.max(state.bestKg, kg);
  state.lastCatch = entry;
  if (state.quest && !state.quest.done && species.id === state.quest.species.id) {
    state.quest.progress += 1;
    if (state.quest.progress >= state.quest.count) {
      state.quest.done = true;
      state.coins += state.quest.reward;
      entry.questReward = state.quest.reward;
    }
  }
  state.phase = 'caught';
  splash(state, 430, WATER_Y - 6, 30, 1.7);
  sfx.caught();
}

export function dismissCatch(state) {
  if (state.phase !== 'caught') return;
  state.lastCatch = null;
  endCast(state);
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (!value) { sfx.deny(); return; }
  state.coins += value;
  state.dayEarned += value;
  state.basket = [];
  sfx.coin();
  say(state, `Sold the day's catch for ${value} coins.`, 3);
}

export function buyGear(state, gearId) {
  const gear = GEAR.find((g) => g.id === gearId);
  const tier = state.gear[gearId];
  if (tier >= 3) { sfx.deny(); return; }
  const price = gear.prices[tier + 1];
  if (state.coins < price) { sfx.deny(); say(state, `Not enough coins for the ${gear.tiers[tier + 1]}.`); return; }
  state.coins -= price;
  state.gear[gearId] = tier + 1;
  sfx.buy();
  say(state, `${gear.tiers[tier + 1]} equipped!`, 3);
}

export function nextDay(state) {
  state.day += 1;
  state.castsLeft = CASTS_PER_DAY;
  state.dayEarned = 0;
  state.timeIndex = 0; // dawn
  state.phase = 'ready';
  state.shopFromDayEnd = false;
  newQuest(state);
  say(state, `Day ${state.day} dawns over Emberfin Cove.`, 3.4);
}

export function updateGame(state, dt, holding) {
  state.time += dt;
  if (state.toastTimer > 0) state.toastTimer -= dt;
  for (const p of state.splashes) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
  state.splashes = state.splashes.filter((p) => p.life > 0);
  for (const r of state.ripples) { r.r += 46 * dt; r.life -= dt * 0.8; }
  state.ripples = state.ripples.filter((r) => r.life > 0);
  if (state.fish) state.fish.phase += dt * 6;

  switch (state.phase) {
    case 'charging': {
      state.power += state.powerDir * dt * 95;
      if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
      if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
      break;
    }
    case 'flying': {
      state.bobber.t += dt / 0.85;
      const t = Math.min(1, state.bobber.t);
      state.bobber.x = ROD_TIP.x + (state.bobber.tx - ROD_TIP.x) * t;
      state.bobber.y = ROD_TIP.y + (WATER_Y - ROD_TIP.y) * t - Math.sin(t * Math.PI) * 150;
      if (t >= 1) landBobber(state);
      break;
    }
    case 'waiting': {
      state.bobber.y = WATER_Y + Math.sin(state.time * 2.2) * 2.5 + state.bobber.dip * 7;
      state.bobber.dip = Math.max(0, state.bobber.dip - dt * 3);
      state.waitTimer -= dt;
      state.nibbleTimer -= dt;
      if (state.nibbleTimer <= 0 && state.waitTimer > 0.35) {
        state.nibbleTimer = 0.8 + Math.random() * 1.1;
        state.bobber.dip = 0.55;
        state.ripples.push({ x: state.bobber.x, y: WATER_Y + 4, r: 5, life: 0.8 });
        sfx.nibble();
      }
      if (state.waitTimer <= 0) beginBite(state);
      break;
    }
    case 'bite': {
      state.bobber.y = WATER_Y + 12 + Math.sin(state.time * 26) * 3;
      state.biteTimer -= dt;
      if (state.biteTimer <= 0) {
        state.streak = 0;
        say(state, 'It slipped the hook…');
        sfx.escape();
        endCast(state);
      }
      break;
    }
    case 'reeling': {
      const fight = state.fish.species.fight;
      state.surgeTimer -= dt;
      if (state.surgeTimer <= 0) {
        state.surging = 0.65 + Math.random() * 0.5;
        state.surgeTimer = 1.5 + Math.random() * 1.6 - Math.min(0.5, fight * 0.2);
        splash(state, fishScreenX(state), WATER_Y, 12, 1.2);
        sfx.splash();
      }
      if (state.surging > 0) state.surging -= dt;
      const surgePush = state.surging > 0 ? 34 * fight : 0;
      if (holding) {
        state.tension += (24 + surgePush) * dt;
        const reelSpeed = (17 + state.gear.rod * 3) * (state.tension > 82 ? 0.45 : 1);
        state.distance -= reelSpeed * dt * (state.surging > 0 ? 0.35 : 1);
        if (Math.random() < dt * 14) sfx.reel();
      } else {
        state.tension -= 40 * dt;
        state.distance += (1.4 * fight + (state.surging > 0 ? 4 * fight : 0)) * dt;
      }
      state.tension = Math.max(0, Math.min(118, state.tension));
      state.distance = Math.min(108, state.distance);
      const inGreen = state.tension >= 34 && state.tension <= 82;
      if (inGreen && holding) state.stamina -= dt * (9 + state.gear.rod * 1.6);
      if (state.tension < 10) {
        state.slackTimer += dt;
        if (state.slackTimer > 2.2) {
          state.streak = 0;
          say(state, 'Too much slack — it shook free!');
          sfx.escape();
          endCast(state);
          break;
        }
      } else state.slackTimer = 0;
      const snapAt = 100 + state.gear.line * 6;
      if (state.tension >= snapAt) {
        state.streak = 0;
        say(state, 'The line snapped! A stronger line would hold.');
        sfx.snap();
        endCast(state);
        break;
      }
      if (state.distance <= 0 || state.stamina <= 0) landFish(state);
      break;
    }
    default: break;
  }
}

// Where the hooked fish shows on screen: far right when the line is long,
// hauled up beside the dock as the distance closes.
export function fishScreenX(state) {
  const t = 1 - Math.max(0, Math.min(100, state.distance)) / 100;
  return state.bobber.x - (state.bobber.x - 452) * t;
}
