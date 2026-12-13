// Painting Emberfin Cove: sky, mountains, lighthouse, layered water, the
// dock and fisher, and every fish drawn from its species colours.

import { WATER_Y, ROD_TIP, fishScreenX } from './logic.js';

export const W = 1280;
export const H = 720;

const SKIES = [
  { top: '#3a4a7a', mid: '#e88ca0', low: '#ffd9a0', sun: '#fff0c8', sunY: 330, water: '#2e5f7a', deep: '#17384e', hill: '#4a5578' }, // Dawn
  { top: '#4a90c4', mid: '#9fd0e8', low: '#e8f4f8', sun: '#fffbe8', sunY: 120, water: '#2f7d9b', deep: '#1a4d66', hill: '#5d7d8c' }, // Morning
  { top: '#3d8fd1', mid: '#a8dcf0', low: '#f0fbff', sun: '#ffffff', sunY: 82, water: '#2b8aa8', deep: '#175a75', hill: '#6b93a3' }, // Noon
  { top: '#5a7ab8', mid: '#f0b98a', low: '#ffe3b3', sun: '#ffe9b8', sunY: 250, water: '#33708c', deep: '#1c465e', hill: '#5c5f7d' }, // Afternoon
  { top: '#2e2a5e', mid: '#c65d7b', low: '#ffb347', sun: '#ffdf9e', sunY: 376, water: '#274b73', deep: '#122a44', hill: '#3d3464' }, // Dusk
  { top: '#0d1230', mid: '#1d2a52', low: '#33507a', sun: '#f4f7ff', sunY: 110, water: '#16324e', deep: '#0a1c30', hill: '#1c2748' }, // Night
];

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { roundRect };

function drawSky(ctx, state, sky) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, WATER_Y, [[0, sky.top], [0.55, sky.mid], [1, sky.low]]);
  ctx.fillRect(0, 0, W, WATER_Y);
  const night = state.timeIndex === 5;
  if (night || state.timeIndex === 4) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W, y = (i * 97) % 300;
      const tw = 0.5 + 0.5 * Math.sin(state.time * 2 + i);
      ctx.globalAlpha = (night ? 0.9 : 0.35) * tw;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun or moon with a soft halo.
  const sunX = state.timeIndex === 5 ? 1050 : 716;
  const halo = ctx.createRadialGradient(sunX, sky.sunY, 8, sunX, sky.sunY, 190);
  halo.addColorStop(0, night ? 'rgba(220,232,255,0.5)' : 'rgba(255,214,140,0.75)');
  halo.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sky.sunY - 200, 400, 400);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sky.sunY, night ? 30 : 44, 0, Math.PI * 2); ctx.fill();
  if (night) {
    ctx.fillStyle = 'rgba(160,175,210,0.5)';
    ctx.beginPath(); ctx.arc(sunX - 10, sky.sunY - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sunX + 12, sky.sunY + 10, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Drifting clouds.
  ctx.fillStyle = night ? 'rgba(40,52,96,0.8)' : 'rgba(255,244,230,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + state.time * (4 + i)) % (W + 260)) - 130;
    const cy = 56 + (i % 3) * 52;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawHills(ctx, state, sky) {
  ctx.fillStyle = sky.hill;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 120 - Math.sin(x * 0.004 + 2) * 55 - Math.sin(x * 0.011) * 22);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 46 - Math.sin(x * 0.006 + 5) * 34 - Math.sin(x * 0.017 + 1) * 12);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  // Pine silhouettes on the near shore.
  ctx.fillStyle = 'rgba(16,30,34,0.9)';
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + Math.sin(i * 7.3) * 14;
    const base = WATER_Y - 40 - Math.sin(x * 0.006 + 5) * 34;
    const h = 34 + (i % 4) * 9;
    ctx.beginPath();
    ctx.moveTo(x, base - h); ctx.lineTo(x - 11, base); ctx.lineTo(x + 11, base); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 2, base - 4, 4, 8);
  }
  // Birds heading home and a distant sailboat on the cove.
  ctx.strokeStyle = 'rgba(24,22,44,0.75)';
  ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = ((state.time * 22 + i * 190) % (W + 160)) - 80;
    const by = 150 + (i % 3) * 34 + Math.sin(state.time * 2 + i * 2) * 6;
    const flap = Math.sin(state.time * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
  const boatX = 586 + Math.sin(state.time * 0.24) * 26;
  const boatY = WATER_Y - 4 + Math.sin(state.time * 1.3) * 2;
  ctx.fillStyle = 'rgba(28,26,52,0.9)';
  ctx.beginPath();
  ctx.moveTo(boatX - 34, boatY); ctx.lineTo(boatX + 38, boatY); ctx.lineTo(boatX + 26, boatY + 11); ctx.lineTo(boatX - 22, boatY + 11);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(boatX - 1.5, boatY - 58, 3, 58);
  ctx.fillStyle = 'rgba(253,246,227,0.92)';
  ctx.beginPath(); ctx.moveTo(boatX + 3, boatY - 56); ctx.lineTo(boatX + 3, boatY - 6); ctx.lineTo(boatX + 30, boatY - 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(198,93,60,0.9)';
  ctx.beginPath(); ctx.moveTo(boatX - 4, boatY - 50); ctx.lineTo(boatX - 4, boatY - 6); ctx.lineTo(boatX - 24, boatY - 6); ctx.closePath(); ctx.fill();
  drawLighthouse(ctx, state);
}

function drawLighthouse(ctx, state) {
  const x = 892, base = WATER_Y - 6;
  ctx.fillStyle = '#2c2c3e';
  ctx.beginPath(); ctx.ellipse(x + 26, base + 4, 78, 16, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#c94f4f' : '#f2ead8';
    const wTop = 30 - i * 2.4, wBot = 32.4 - i * 2.4, y = base - i * 34;
    ctx.beginPath();
    ctx.moveTo(x + 26 - wBot / 2, y); ctx.lineTo(x + 26 + wBot / 2, y);
    ctx.lineTo(x + 26 + wTop / 2, y - 34); ctx.lineTo(x + 26 - wTop / 2, y - 34);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#23233a';
  ctx.fillRect(x + 8, base - 196, 36, 26);
  ctx.beginPath(); ctx.moveTo(x + 4, base - 196); ctx.lineTo(x + 26, base - 220); ctx.lineTo(x + 48, base - 196); ctx.closePath(); ctx.fill();
  const lit = state.timeIndex >= 4 || state.timeIndex === 0;
  ctx.fillStyle = lit ? '#ffe9a8' : '#8fa3b8';
  ctx.fillRect(x + 17, base - 191, 18, 16);
  if (lit) {
    const sweep = Math.sin(state.time * 0.45);
    const beam = ctx.createLinearGradient(x + 26, base - 183, x + 26 + sweep * 420, base - 120);
    beam.addColorStop(0, 'rgba(255,233,168,0.4)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + 26, base - 190);
    ctx.lineTo(x + 26 + sweep * 460, base - 210);
    ctx.lineTo(x + 26 + sweep * 460, base - 96);
    ctx.lineTo(x + 26, base - 176);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, state, sky) {
  ctx.fillStyle = gradient(ctx, 0, WATER_Y, 0, H, [[0, sky.water], [0.25, sky.deep], [1, '#081826']]);
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // Sun glitter path.
  const sunX = state.timeIndex === 5 ? 1050 : 716;
  for (let i = 0; i < 34; i++) {
    const y = WATER_Y + 8 + i * 5.6;
    const spread = 26 + i * 3.4;
    const wob = Math.sin(state.time * 2.4 + i * 1.7) * 16;
    ctx.fillStyle = state.timeIndex === 5 ? 'rgba(210,228,255,0.35)' : 'rgba(255,196,110,0.24)';
    const w = 10 + ((i * 37) % 26);
    ctx.fillRect(sunX - spread / 2 + wob + ((i * 53) % Math.max(10, spread)), y, w, 2.4);
  }
  // Rolling wave lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = WATER_Y + 16 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 26) {
      const yy = y + Math.sin(x * 0.02 + state.time * (1.4 + row * 0.16) + row * 2) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Kelp strands and rocks under the surface, by spot.
  if (state.spot === 'kelp') {
    ctx.strokeStyle = 'rgba(70,150,90,0.4)';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const x = 480 + i * 62;
      ctx.beginPath(); ctx.moveTo(x, H - 8);
      ctx.quadraticCurveTo(x + Math.sin(state.time + i) * 22, H - 110, x + Math.sin(state.time * 0.8 + i * 2) * 30, WATER_Y + 66);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(10,24,36,0.55)';
  for (const [x, w] of [[560, 130], [820, 180], [1060, 120]]) {
    ctx.beginPath(); ctx.ellipse(x, H - 14, w, 30, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  // Ambient fish shadows cruising below.
  for (let i = 0; i < 5; i++) {
    const speed = 14 + i * 5;
    const x = ((state.time * speed + i * 330) % (W + 240)) - 120;
    const y = WATER_Y + 92 + (i % 3) * 58 + Math.sin(state.time * 1.6 + i * 2) * 8;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(6,20,32,0.4)';
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-44, -10); ctx.lineTo(-44, 10); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

export function drawFish(ctx, species, x, y, size, flip = 1, wiggle = 0) {
  const len = size * species.body;
  const hgt = size * 0.74;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.rotate(Math.sin(wiggle) * 0.06);
  const c = species.colors;
  // Tail.
  ctx.fillStyle = c.fin;
  const tailWag = Math.sin(wiggle * 1.6) * hgt * 0.14;
  ctx.beginPath();
  ctx.moveTo(-len * 0.4, 0);
  ctx.lineTo(-len * 0.4 - len * species.tail, -hgt * 0.58 + tailWag);
  ctx.lineTo(-len * 0.4 - len * species.tail * 0.72, tailWag);
  ctx.lineTo(-len * 0.4 - len * species.tail, hgt * 0.58 + tailWag);
  ctx.closePath();
  ctx.fill();
  // Body.
  const bodyGrad = gradient(ctx, 0, -hgt / 2, 0, hgt / 2, [[0, c.back], [0.55, c.back], [1, c.belly]]);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.28, -hgt * 0.34);
  ctx.quadraticCurveTo(len * 0.52, -hgt * 0.08, len / 2, 0);
  ctx.quadraticCurveTo(len * 0.52, hgt * 0.14, len * 0.26, hgt * 0.38);
  ctx.quadraticCurveTo(-len * 0.12, hgt * 0.62, -len / 2, 0);
  ctx.fill();
  // Pattern.
  ctx.save();
  ctx.clip();
  ctx.fillStyle = c.mark;
  if (species.pattern === 'stripes' || species.pattern === 'bands') {
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.55;
      ctx.fillRect(-len * 0.36 + i * len * 0.16, -hgt / 2, len * 0.055, hgt);
    }
  } else if (species.pattern === 'spots') {
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.4 + ((i * 47) % Math.max(10, len * 0.75)), -hgt * 0.3 + ((i * 29) % Math.max(6, hgt * 0.5)), hgt * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'flame') {
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(-len * 0.28 + i * len * 0.19, -hgt * 0.12 + (i % 2) * hgt * 0.2, len * 0.09, hgt * 0.2, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'crescent') {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#ffeec2';
    ctx.beginPath(); ctx.arc(len * 0.05, -hgt * 0.05, hgt * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.back;
    ctx.beginPath(); ctx.arc(len * 0.05 + hgt * 0.13, -hgt * 0.1, hgt * 0.21, 0, Math.PI * 2); ctx.fill();
  } else if (species.pattern === 'glow') {
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = c.mark;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.4 + i * len * 0.13, hgt * 0.16, hgt * 0.075, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'shine') {
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-len / 2, -hgt * 0.1, len, hgt * 0.16);
  }
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.2, hgt * 0.035);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.34 + i * len * 0.13 + (row % 2) * len * 0.06, -hgt * 0.24 + row * hgt * 0.24, hgt * 0.13, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  // Dorsal + pectoral fins.
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -hgt * 0.44);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.85, len * 0.16, -hgt * 0.36);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.3, -len * 0.12, -hgt * 0.44);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(len * 0.12, hgt * 0.26, len * 0.11, hgt * 0.16, 0.7 + Math.sin(wiggle * 1.6) * 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Spear bill for the marlin.
  if (species.pattern === 'spear') {
    ctx.fillStyle = c.mark;
    ctx.beginPath();
    ctx.moveTo(len * 0.46, -hgt * 0.05); ctx.lineTo(len * 0.78, 0); ctx.lineTo(len * 0.46, hgt * 0.07);
    ctx.closePath(); ctx.fill();
  }
  // Glowing lure stalk for deep fish.
  if (species.pattern === 'glow') {
    ctx.strokeStyle = c.back; ctx.lineWidth = Math.max(2, hgt * 0.05);
    ctx.beginPath();
    ctx.moveTo(len * 0.3, -hgt * 0.34);
    ctx.quadraticCurveTo(len * 0.52, -hgt * 0.8, len * 0.62, -hgt * 0.5);
    ctx.stroke();
    const glow = ctx.createRadialGradient(len * 0.62, -hgt * 0.48, 1, len * 0.62, -hgt * 0.48, hgt * 0.5);
    glow.addColorStop(0, c.mark); glow.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(len * 0.62, -hgt * 0.48, hgt * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  // Eye and gill.
  ctx.fillStyle = '#10141f';
  ctx.beginPath(); ctx.arc(len * 0.34, -hgt * 0.1, Math.max(2.6, hgt * 0.095), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.34 + hgt * 0.03, -hgt * 0.13, Math.max(1, hgt * 0.03), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = Math.max(1.5, hgt * 0.04);
  ctx.beginPath(); ctx.arc(len * 0.24, 0, hgt * 0.3, -1.1, 1.1); ctx.stroke();
  ctx.restore();
}

function drawDockAndFisher(ctx, state) {
  const deckY = 470;
  // Posts and planks.
  ctx.fillStyle = '#4a3423';
  for (const x of [70, 190, 320]) ctx.fillRect(x, deckY, 16, 150);
  ctx.fillStyle = '#6e4c2e';
  ctx.fillRect(28, deckY - 14, 372, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let x = 52; x < 396; x += 34) ctx.fillRect(x, deckY - 14, 3, 16);
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(28, deckY - 14, 372, 4);
  // Bucket with the day's catch peeking out, crate, coiled rope.
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath(); ctx.moveTo(96, deckY - 52); ctx.lineTo(146, deckY - 52); ctx.lineTo(140, deckY - 14); ctx.lineTo(102, deckY - 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96603a'; ctx.fillRect(94, deckY - 56, 54, 8);
  if (state.basket.length) {
    const top = state.basket[state.basket.length - 1];
    drawFish(ctx, top.species, 121, deckY - 62, 17, 1, state.time * 3);
  }
  ctx.fillStyle = '#5d4028'; ctx.fillRect(160, deckY - 44, 52, 30);
  ctx.strokeStyle = '#3f2b18'; ctx.lineWidth = 3; ctx.strokeRect(160, deckY - 44, 52, 30);
  ctx.beginPath(); ctx.moveTo(160, deckY - 44); ctx.lineTo(212, deckY - 14); ctx.moveTo(212, deckY - 44); ctx.lineTo(160, deckY - 14); ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(248, deckY - 18, 26, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(248, deckY - 22, 19, 6, 0, 0, Math.PI * 2); ctx.stroke();

  // The fisher: hat, coat, boots, leaning into the rod.
  const fx = 316, fy = deckY - 14;
  const lean = state.phase === 'reeling' ? -7 : state.phase === 'charging' ? 4 : 0;
  const bob = Math.sin(state.time * 1.8) * 1.6;
  ctx.save();
  ctx.translate(fx, fy + bob);
  ctx.rotate(lean * Math.PI / 180);
  ctx.fillStyle = '#2e2a3a'; // legs
  ctx.fillRect(-13, -62, 11, 56); ctx.fillRect(4, -62, 11, 56);
  ctx.fillStyle = '#1d1a28'; // boots
  ctx.fillRect(-16, -10, 18, 10); ctx.fillRect(2, -10, 18, 10);
  ctx.fillStyle = '#b3543e'; // coat
  ctx.beginPath();
  ctx.moveTo(-19, -62); ctx.quadraticCurveTo(-23, -118, -12, -132);
  ctx.lineTo(16, -132); ctx.quadraticCurveTo(25, -112, 20, -62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8f3f2d'; ctx.fillRect(-19, -78, 40, 8); // belt
  ctx.fillStyle = '#f0c8a0'; // head
  ctx.beginPath(); ctx.arc(3, -148, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c26a'; // straw hat
  ctx.beginPath(); ctx.ellipse(3, -158, 27, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(3, -163, 15, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b3543e'; ctx.fillRect(-12, -162, 30, 5);
  ctx.fillStyle = '#23233a'; // eye and smile
  ctx.beginPath(); ctx.arc(11, -149, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(9, -142, 5, 0.3, 1.9); ctx.stroke();
  ctx.fillStyle = '#e8b34e'; // scarf
  ctx.fillRect(-8, -136, 26, 9);
  ctx.beginPath(); ctx.moveTo(-6, -128); ctx.lineTo(4, -128); ctx.lineTo(-2, -104); ctx.closePath(); ctx.fill();
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#a34a36'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -122); ctx.lineTo(34, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -116); ctx.lineTo(24, -84); ctx.stroke();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(35, -95, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(25, -83, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Lantern on a post beside the fisher, brighter with better gear.
  const lx = 268, ly = deckY - 96;
  ctx.fillStyle = '#4a3423'; ctx.fillRect(lx - 3, ly, 6, 82);
  ctx.fillRect(lx - 3, ly - 4, 30, 5);
  const glowR = 44 + state.gear.lantern * 26 + (state.timeIndex === 5 ? 30 : 0);
  const glow = ctx.createRadialGradient(lx + 24, ly + 16, 2, lx + 24, ly + 16, glowR);
  glow.addColorStop(0, 'rgba(255,205,110,0.55)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx + 24, ly + 16, glowR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2c3e'; ctx.fillRect(lx + 15, ly + 2, 18, 26);
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(lx + 18, ly + 6, 12, 18);

  drawRodAndLine(ctx, state);
}

function rodTip(state) {
  const bend = state.phase === 'reeling' ? Math.min(46, state.tension * 0.42)
    : state.phase === 'charging' ? -state.power * 0.22 : 6;
  return { x: ROD_TIP.x + 138 - bend * 0.7, y: ROD_TIP.y - 44 + bend };
}

function drawRodAndLine(ctx, state) {
  const grip = { x: 348, y: 372 };
  const tip = rodTip(state);
  const rodColors = ['#a9825a', '#8a5a34', '#c65d3c', '#e8b34e'];
  ctx.strokeStyle = rodColors[state.gear.rod];
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 16, grip.y + 14);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2, (grip.y + tip.y) / 2 - 26, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#2c2c3e';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 8, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 8, 3.5, 0, Math.PI * 2); ctx.fill();

  const inWater = ['waiting', 'bite', 'reeling'].includes(state.phase);
  const flying = state.phase === 'flying';
  if (!inWater && !flying) return;
  let endX = state.bobber.x, endY = state.bobber.y;
  if (state.phase === 'reeling') { endX = fishScreenX(state); endY = WATER_Y - 8; }
  const slack = state.phase === 'waiting' ? 46 : state.phase === 'bite' ? 8 : Math.max(2, 26 - state.tension * 0.24);
  ctx.strokeStyle = state.phase === 'reeling' && state.tension > 84 ? 'rgba(255,120,110,0.95)' : 'rgba(255,255,255,0.85)';
  ctx.lineWidth = state.phase === 'reeling' ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + endX) / 2, Math.max(tip.y, endY) + slack, endX, endY);
  ctx.stroke();
}

function drawBobberAndFish(ctx, state) {
  if (['flying', 'waiting', 'bite'].includes(state.phase)) {
    const { x, y } = state.bobber;
    ctx.fillStyle = '#e8e3d8';
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d94f4f';
    ctx.beginPath(); ctx.arc(x, y, 8, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y - 17); ctx.stroke();
    if (state.phase === 'bite') {
      ctx.font = '900 54px Georgia, serif';
      ctx.textAlign = 'center';
      const pulse = 1 + Math.sin(state.time * 18) * 0.12;
      ctx.save(); ctx.translate(x, y - 52); ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ffd76a';
      ctx.strokeStyle = '#7e2413'; ctx.lineWidth = 7;
      ctx.strokeText('!', 0, 0); ctx.fillText('!', 0, 0);
      ctx.restore();
    }
  }
  if (state.phase === 'reeling' && state.fish) {
    const fx = fishScreenX(state);
    const leap = Math.max(0, Math.sin(state.time * 3.1)) * (state.surging > 0 ? 66 : 30);
    const fy = WATER_Y + 26 - leap;
    const size = 34 + Math.min(46, state.fish.kg * 5);
    drawFish(ctx, state.fish.species, fx, fy, size, -1, state.fish.phase);
    if (leap > 12 && Math.random() < 0.5) {
      state.splashes.push({ x: fx + (Math.random() - 0.5) * 60, y: WATER_Y, vx: (Math.random() - 0.5) * 90, vy: -70 - Math.random() * 90, life: 0.5 });
    }
  }
  if (state.phase === 'bite' && state.fish) {
    drawFish(ctx, state.fish.species, state.bobber.x + 30, WATER_Y + 44, 30 + Math.min(30, state.fish.kg * 4), -1, state.fish.phase);
  }
}

function drawParticles(ctx, state) {
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.4 * r.life})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(235,248,255,0.9)';
  for (const p of state.splashes) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.8));
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, state) {
  const sky = SKIES[state.timeIndex];
  drawSky(ctx, state, sky);
  drawHills(ctx, state, sky);
  drawWater(ctx, state, sky);
  drawDockAndFisher(ctx, state);
  drawBobberAndFish(ctx, state);
  drawParticles(ctx, state);
  // Shimmering reflections under the lighthouse and the dock lantern.
  for (let i = 0; i < 16; i++) {
    const y = WATER_Y + 12 + i * 13;
    const wob = Math.sin(state.time * 2.6 + i * 1.9) * 9;
    ctx.fillStyle = i % 2 ? 'rgba(242,234,216,0.16)' : 'rgba(201,79,79,0.18)';
    ctx.fillRect(892 + 8 + wob, y, 20 - i * 0.7, 4);
    ctx.fillStyle = 'rgba(255,205,110,0.2)';
    ctx.fillRect(286 + wob * 0.6, y, 13 - i * 0.45, 3.4);
  }
  // Foreground reeds framing the cove.
  ctx.strokeStyle = 'rgba(14,34,30,0.92)';
  ctx.lineCap = 'round';
  for (const baseX of [6, 34, 62, 1218, 1246, 1272]) {
    for (let i = 0; i < 4; i++) {
      const x = baseX + i * 7 - 10;
      const sway = Math.sin(state.time * 1.4 + x * 0.05) * 7;
      ctx.lineWidth = 4.5 - i * 0.6;
      ctx.beginPath();
      ctx.moveTo(x, H + 4);
      ctx.quadraticCurveTo(x + sway * 0.4, H - 74, x + sway, H - 128 - i * 17);
      ctx.stroke();
      ctx.fillStyle = 'rgba(74,52,34,0.95)';
      ctx.beginPath();
      ctx.ellipse(x + sway, H - 134 - i * 17, 4, 13, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const vignette = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vignette.addColorStop(0, 'rgba(10,8,30,0)');
  vignette.addColorStop(1, 'rgba(10,8,30,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
  if (state.timeIndex === 5) {
    ctx.fillStyle = 'rgba(8,12,34,0.16)';
    ctx.fillRect(0, 0, W, H);
  }
}
