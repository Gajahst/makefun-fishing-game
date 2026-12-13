// Emberfin Cove — boot, input, and the frame loop. Hold to cast, tap on the
// bite, then read the tension to land the fish, log it, and sell the day.

import { createGame, say } from './state.js';
import { SPOTS } from './species.js';
import {
  buyGear, dismissCatch, newQuest, nextDay, pressAction, releaseCast, sellBasket, updateGame,
} from './logic.js';
import { H, W, drawScene } from './render.js';
import { drawUI } from './ui.js';
import { ensureAudio, setMuted } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const state = createGame();
newQuest(state);
const shotMode = new URLSearchParams(location.search).get('shot');
applyShot(state, shotMode);

let holding = false;
let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  view = { scale, ox: (canvas.width - W * scale) / 2, oy: (canvas.height - H * scale) / 2 };
}
addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function pressButton(id) {
  if (id.startsWith('spot:')) {
    if (['ready', 'charging'].includes(state.phase)) {
      state.spot = id.slice(5);
      const spot = SPOTS.find((s) => s.id === state.spot);
      say(state, `Fishing the ${spot.name} — ${spot.note}.`);
    }
  } else if (id === 'shop') {
    if (state.phase === 'ready') { state.phase = 'shop'; state.shopFromDayEnd = false; }
  } else if (id === 'close-shop') state.phase = 'ready';
  else if (id === 'sell') sellBasket(state);
  else if (id.startsWith('buy:')) buyGear(state, id.slice(4));
  else if (id === 'nextday') nextDay(state);
  else if (id === 'dismiss') dismissCatch(state);
}

function pressDown(point) {
  ensureAudio(state);
  const hit = [...state.buttons].reverse().find(
    (b) => point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h);
  if (hit) { pressButton(hit.id); return; }
  if (state.phase === 'caught') { dismissCatch(state); return; }
  if (state.phase === 'shop') return;
  holding = true;
  pressAction(state);
}

function pressUp() {
  if (state.phase === 'charging') releaseCast(state);
  holding = false;
}

canvas.addEventListener('pointerdown', (event) => { event.preventDefault(); pressDown(toGame(event)); });
addEventListener('pointerup', pressUp);
addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    ensureAudio(state);
    if (state.phase === 'caught') { dismissCatch(state); return; }
    if (state.phase === 'shop') return;
    holding = true;
    pressAction(state);
  } else if (['1', '2', '3'].includes(key)) {
    pressButton(`spot:${SPOTS[Number(key) - 1].id}`);
  } else if (key === 's') {
    if (state.phase === 'ready') pressButton('shop');
    else if (state.phase === 'shop' && !state.shopFromDayEnd) pressButton('close-shop');
  } else if (key === 'm') {
    state.muted = !state.muted;
    setMuted(state);
    say(state, state.muted ? 'Sound off.' : 'Sound on.');
  }
});
addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') pressUp();
});

let last = performance.now();
let announced = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) updateGame(state, dt, holding);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  drawScene(ctx, state);
  drawUI(ctx, state);
  const line = `${state.phase} day ${state.day} caught ${state.totalCaught}`;
  if (line !== announced) { announced = line; status.textContent = line; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
