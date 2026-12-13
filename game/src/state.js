// The whole game state in one object, plus the gear the shop sells.

export const GEAR = [
  { id: 'rod', name: 'Rod', icon: '✧', tiers: ['Bamboo Rod', 'Cedar Rod', 'Emberwood Rod', 'Tidecaller Rod'],
    prices: [0, 40, 110, 260], note: 'wider bite window, faster reel' },
  { id: 'line', name: 'Line', icon: '🧵', tiers: ['Twine Line', 'Braided Line', 'Silksteel Line', 'Moonthread Line'],
    prices: [0, 35, 95, 220], note: 'holds far more tension' },
  { id: 'lure', name: 'Lure', icon: '🪝', tiers: ['Bread Crust', 'Copper Spoon', 'Glow Shrimp', 'Ember Moth'],
    prices: [0, 30, 85, 200], note: 'rarer fish bite sooner' },
  { id: 'lantern', name: 'Lantern', icon: '🏮', tiers: ['Candle Jar', 'Oil Lantern', 'Firefly Globe', 'Star Lantern'],
    prices: [0, 25, 70, 170], note: 'night fish find you faster' },
];

export const CASTS_PER_DAY = 10;

export function createGame() {
  return {
    phase: 'ready', // ready charging flying waiting bite reeling caught shop
    day: 1,
    timeIndex: 4, // start at Dusk: the cove at its prettiest
    castsLeft: CASTS_PER_DAY,
    spot: 'shallows',
    coins: 0,
    gear: { rod: 0, line: 0, lure: 0, lantern: 0 },
    basket: [], // today's unsold catch
    log: [], // every catch this run, newest first
    totalCaught: 0,
    bestKg: 0,
    dayEarned: 0,
    power: 0,
    powerDir: 1,
    bobber: { x: 0, y: 0, tx: 0, t: 0, dip: 0 },
    fish: null, // the fish on the line / approaching the bobber
    waitTimer: 0,
    nibbleTimer: 0,
    biteTimer: 0,
    tension: 0,
    distance: 100,
    stamina: 100,
    surgeTimer: 0,
    surging: 0,
    slackTimer: 0,
    lastCatch: null,
    toast: '',
    toastTimer: 0,
    splashes: [],
    ripples: [],
    time: 0,
    muted: false,
    streak: 0,
    quest: null,
    bestStreak: 0,
    buttons: [],
    shopFromDayEnd: false,
  };
}

export function basketValue(state) {
  return state.basket.reduce((sum, c) => sum + c.value, 0);
}

export function say(state, text, seconds = 2.4) {
  state.toast = text;
  state.toastTimer = seconds;
}
