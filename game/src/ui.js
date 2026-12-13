// Everything the player reads: the day's tally, the catch log, spot tabs,
// power and tension meters, the catch card, and the harbour shop.

import { GEAR, basketValue } from './state.js';
import { RARITY_COLORS, SPOTS, TIMES } from './species.js';
import { W, H, drawFish, roundRect } from './render.js';

const PANEL = 'rgba(18,16,38,0.78)';
const GOLD = '#f5c04e';
const CREAM = '#fdf6e3';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(245,192,78,0.45)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, r); ctx.stroke();
}

function button(ctx, state, id, x, y, w, h, label, opts = {}) {
  const active = opts.active;
  ctx.fillStyle = active ? 'rgba(198,93,60,0.92)' : opts.disabled ? 'rgba(70,66,92,0.85)' : 'rgba(38,34,68,0.9)';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = active ? GOLD : 'rgba(245,192,78,0.4)';
  ctx.lineWidth = active ? 2.4 : 1.4;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = opts.disabled ? '#9a94b8' : CREAM;
  ctx.font = `${opts.bold ? '700 ' : '600 '}${opts.size || 16}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  if (!opts.disabled) state.buttons.push({ id, x, y, w, h });
}

function drawTopBar(ctx, state) {
  panel(ctx, 16, 14, 700, 58);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.font = '900 27px Georgia, serif';
  ctx.fillText('EMBERFIN COVE', 34, 44);
  ctx.fillStyle = CREAM;
  ctx.font = '600 17px Georgia, serif';
  ctx.fillText(`Day ${state.day} · ${TIMES[state.timeIndex]}`, 300, 44);
  ctx.fillText(`Casts left ${state.castsLeft}`, 500, 44);
  panel(ctx, 732, 14, 532, 58);
  ctx.font = '700 19px Georgia, serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`🪙 ${state.coins} coins`, 752, 44);
  ctx.fillStyle = CREAM;
  ctx.fillText(`🐟 Caught ${state.totalCaught}`, 932, 44);
  ctx.fillText(`🧺 Basket ${basketValue(state)}c`, 1092, 44);
  if (state.streak >= 2) {
    ctx.fillStyle = '#ff9a5c';
    ctx.font = '900 17px Georgia, serif';
    ctx.fillText(`🔥 streak x${state.streak}`, 618, 44);
  }
}

function drawSpotTabs(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const x = 16 + i * 196;
    button(ctx, state, `spot:${spot.id}`, x, 84, 186, 44, `${spot.key} · ${spot.name}`,
      { active: state.spot === spot.id, size: 15.5, bold: state.spot === spot.id });
  });
  button(ctx, state, 'shop', 604, 84, 112, 44, 'Shop', { size: 16, bold: true });
  ctx.fillStyle = 'rgba(253,246,227,0.92)';
  ctx.font = 'italic 600 15px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const spot = SPOTS.find((s) => s.id === state.spot);
  ctx.fillText(spot.note, 18, 148);
}

function drawQuest(ctx, state) {
  if (!state.quest) return;
  const q = state.quest;
  panel(ctx, 16, 168, 316, 66);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.font = '900 15px Georgia, serif';
  ctx.fillText(q.done ? '📌 Harbour order — done!' : "📌 Today's harbour order", 32, 190);
  drawFish(ctx, q.species, 58, 216, 14, 1, state.time * 2);
  ctx.fillStyle = CREAM;
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(`Catch ${q.count} ${q.species.name}  ·  ${q.progress}/${q.count}  ·  +${q.reward}c`, 92, 216);
}

function drawLog(ctx, state) {
  const x = 972, y = 84, w = 292, h = 318;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.font = '900 19px Georgia, serif';
  ctx.fillText('Catch Log', x + 18, y + 28);
  ctx.fillStyle = CREAM;
  ctx.font = '600 14.5px Georgia, serif';
  const found = new Set(state.log.map((e) => e.species.id)).size;
  ctx.fillText(`${found}/10 species · best ${state.bestKg ? state.bestKg.toFixed(1) + ' kg' : '—'}`, x + 128, y + 28);
  ctx.strokeStyle = 'rgba(245,192,78,0.35)';
  ctx.beginPath(); ctx.moveTo(x + 16, y + 48); ctx.lineTo(x + w - 16, y + 48); ctx.stroke();
  if (!state.log.length) {
    ctx.fillStyle = 'rgba(253,246,227,0.75)';
    ctx.font = 'italic 600 15.5px Georgia, serif';
    ctx.fillText('No fish yet today.', x + 18, y + 82);
    ctx.fillText('Hold SPACE to cast!', x + 18, y + 108);
    return;
  }
  state.log.slice(0, 7).forEach((entry, i) => {
    const ey = y + 76 + i * 37;
    drawFish(ctx, entry.species, x + 42, ey, 15, 1, state.time * 2 + i);
    ctx.fillStyle = RARITY_COLORS[entry.species.rarity];
    ctx.font = '700 15.5px Georgia, serif';
    ctx.fillText(entry.species.name, x + 84, ey - 8);
    ctx.fillStyle = 'rgba(253,246,227,0.85)';
    ctx.font = '600 13.5px Georgia, serif';
    ctx.fillText(`${entry.kg.toFixed(1)} kg · ${entry.time}`, x + 84, ey + 11);
    ctx.fillStyle = GOLD;
    ctx.font = '700 15.5px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${entry.value}c`, x + w - 16, ey);
    ctx.textAlign = 'left';
  });
}

function drawHint(ctx, state) {
  const hints = {
    ready: 'Hold SPACE (or mouse) to charge your cast — release to throw',
    charging: 'Release to cast! A longer throw reaches rarer fish',
    flying: '…',
    waiting: 'Wait for the bite… nibbles are not the bite!',
    bite: 'NOW! Tap SPACE to set the hook!',
    reeling: 'Hold to reel · ease off when it surges · keep tension in the green',
    caught: 'Click or press SPACE to keep fishing',
    shop: 'Sell the basket, upgrade your gear, then start the next day',
  };
  ctx.font = '700 19px Georgia, serif';
  const text = hints[state.phase] || '';
  const w = ctx.measureText(text).width + 44;
  panel(ctx, (W - w) / 2, H - 54, w, 40, 20);
  ctx.fillStyle = state.phase === 'bite' ? '#ffd76a' : CREAM;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, H - 33);
}

function drawPowerMeter(ctx, state) {
  if (state.phase !== 'charging') return;
  const x = 440, y = 596, w = 400, h = 26;
  panel(ctx, x - 14, y - 40, w + 28, 84);
  ctx.fillStyle = CREAM;
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('CAST POWER', x, y - 20);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.6, '#f5c04e'); grad.addColorStop(1, '#e85d3c');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, (w * state.power) / 100, h, 8); ctx.fill();
}

function drawTensionMeter(ctx, state) {
  if (state.phase !== 'reeling' || !state.fish) return;
  const x = 390, y = 560, w = 500, h = 30;
  panel(ctx, x - 16, y - 58, w + 32, 142);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = RARITY_COLORS[state.fish.species.rarity];
  ctx.font = '900 21px Georgia, serif';
  ctx.fillText(`${state.fish.species.name} · ${state.fish.kg.toFixed(1)} kg`, x, y - 36);
  ctx.fillStyle = state.surging > 0 ? '#ff8a7a' : 'rgba(253,246,227,0.8)';
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.surging > 0 ? '⚠ IT SURGES — EASE OFF!' : `line out ${Math.max(0, Math.round(state.distance))} m`, x + w, y - 36);
  ctx.textAlign = 'left';
  // Tension bar with the green safe zone and the snap line.
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = 'rgba(127,208,138,0.5)';
  ctx.fillRect(x + (w * 34) / 118, y, (w * 48) / 118, h);
  const snapAt = 100 + state.gear.line * 6;
  ctx.fillStyle = '#ff5a4e';
  ctx.fillRect(x + (w * snapAt) / 118 - 2, y - 4, 4, h + 8);
  ctx.font = '700 12.5px Georgia, serif';
  ctx.fillText('SNAP', x + (w * snapAt) / 118 - 16, y + h + 16);
  ctx.fillStyle = '#7fd08a';
  ctx.fillText('SAFE', x + (w * 52) / 118, y + h + 16);
  const t = Math.min(118, state.tension);
  ctx.fillStyle = t > 82 ? '#ff5a4e' : t >= 34 ? '#a8e063' : '#6ab8ff';
  roundRect(ctx, x, y, Math.max(10, (w * t) / 118), h, 8); ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = '900 13px Georgia, serif';
  ctx.fillText('TENSION', x, y - 12);
  // Fish stamina.
  const sy = y + h + 44;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x + 120, sy - 8, w - 120, 13, 6); ctx.fill();
  ctx.fillStyle = '#6ab8ff';
  roundRect(ctx, x + 120, sy - 8, Math.max(0, ((w - 120) * state.stamina) / 140), 13, 6); ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = '700 13.5px Georgia, serif';
  ctx.fillText('FISH TIRES', x, sy);
}

function drawCatchCard(ctx, state) {
  if (state.phase !== 'caught' || !state.lastCatch) return;
  const c = state.lastCatch;
  ctx.fillStyle = 'rgba(10,8,26,0.45)';
  ctx.fillRect(0, 0, W, H);
  const x = 390, y = 128, w = 500, h = 400;
  panel(ctx, x, y, w, h, 22);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText('✦ CAUGHT! ✦', W / 2, y + 44);
  // Sunburst behind the fish.
  ctx.save();
  ctx.translate(W / 2, y + 168);
  ctx.fillStyle = 'rgba(245,192,78,0.16)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, -22); ctx.lineTo(150, 22); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  drawFish(ctx, c.species, W / 2, y + 168, 74, 1, state.time * 5);
  ctx.fillStyle = RARITY_COLORS[c.species.rarity];
  ctx.font = '900 36px Georgia, serif';
  ctx.fillText(c.species.name, W / 2, y + 262);
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(`★ ${c.species.rarity} ★`, W / 2, y + 294);
  ctx.fillStyle = CREAM;
  ctx.font = '600 20px Georgia, serif';
  if (c.questReward) { ctx.fillStyle = GOLD; ctx.font = '900 19px Georgia, serif'; ctx.fillText(`📌 Harbour order complete: +${c.questReward} coins!`, W / 2, y + 356); ctx.fillStyle = CREAM; ctx.font = '600 20px Georgia, serif'; }
  ctx.fillText(`${c.kg.toFixed(1)} kg   ·   ${c.value} coins${c.bonus ? ` (+${c.bonus} streak)` : ''}   ·   catch #${state.totalCaught}`, W / 2, y + 330);
  button(ctx, state, 'dismiss', W / 2 - 130, y + h - 58, 260, 44, 'Keep fishing →', { bold: true, size: 18 });
}

function drawShop(ctx, state) {
  if (state.phase !== 'shop') return;
  ctx.fillStyle = 'rgba(10,8,26,0.55)';
  ctx.fillRect(0, 0, W, H);
  const x = 240, y = 84, w = 800, h = 552;
  panel(ctx, x, y, w, h, 22);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText(state.shopFromDayEnd ? `🌙 Day ${state.day} — the harbour shop` : 'The harbour shop', W / 2, y + 46);
  ctx.fillStyle = CREAM;
  ctx.font = '600 19px Georgia, serif';
  const basket = basketValue(state);
  ctx.fillText(
    `Today: ${state.basket.length} fish in the basket worth ${basket} coins · ${state.totalCaught} caught all run · best ${state.bestKg ? state.bestKg.toFixed(1) + ' kg' : '—'}`,
    W / 2, y + 86);
  ctx.fillStyle = GOLD;
  ctx.font = '900 23px Georgia, serif';
  ctx.fillText(`🪙 ${state.coins} coins`, W / 2, y + 122);
  button(ctx, state, 'sell', W / 2 - 190, y + 142, 380, 48,
    basket ? `Sell the catch · +${basket} coins` : 'Basket is empty',
    { bold: true, size: 19, disabled: !basket });
  GEAR.forEach((gear, i) => {
    const gy = y + 214 + i * 72;
    const tier = state.gear[gear.id];
    ctx.textAlign = 'left';
    ctx.fillStyle = CREAM;
    ctx.font = '700 20px Georgia, serif';
    ctx.fillText(`${gear.icon} ${gear.tiers[tier]}`, x + 44, gy + 4);
    ctx.fillStyle = 'rgba(253,246,227,0.75)';
    ctx.font = 'italic 600 15px Georgia, serif';
    ctx.fillText(gear.note, x + 44, gy + 30);
    // Tier pips.
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = p <= tier ? GOLD : 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(x + 430 + p * 26, gy + 14, 8, 0, Math.PI * 2); ctx.fill();
    }
    if (tier < 3) {
      const price = gear.prices[tier + 1];
      button(ctx, state, `buy:${gear.id}`, x + 556, gy - 6, 200, 46,
        `${gear.tiers[tier + 1]} · ${price}c`,
        { size: 14.5, bold: true, disabled: state.coins < price });
    } else {
      ctx.fillStyle = GOLD;
      ctx.font = '900 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ BEST ★', x + 656, gy + 16);
    }
  });
  if (state.shopFromDayEnd) {
    button(ctx, state, 'nextday', W / 2 - 170, y + h - 62, 340, 48, `Start Day ${state.day + 1} at dawn →`, { bold: true, size: 19 });
  } else {
    button(ctx, state, 'close-shop', W / 2 - 130, y + h - 62, 260, 48, 'Back to the dock', { bold: true, size: 18 });
  }
}

function drawToast(ctx, state) {
  if (state.toastTimer <= 0 || !state.toast) return;
  ctx.font = '700 20px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 48;
  panel(ctx, (W - w) / 2, 168, w, 44, 22);
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, W / 2, 191);
}

export function drawUI(ctx, state) {
  state.buttons = [];
  drawTopBar(ctx, state);
  if (state.phase !== 'shop') {
    drawSpotTabs(ctx, state);
    drawQuest(ctx, state);
    drawLog(ctx, state);
  }
  drawPowerMeter(ctx, state);
  drawTensionMeter(ctx, state);
  drawHint(ctx, state);
  drawToast(ctx, state);
  drawCatchCard(ctx, state);
  drawShop(ctx, state);
}
