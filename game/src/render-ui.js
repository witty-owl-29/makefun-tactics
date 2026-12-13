// Lanternfall Tactics — HUD and screens: title + THE RULE banner, turn
// order strip, selected-unit card, combat forecast, skill/item buttons,
// campaign map grid, roster, shop/codex, help, result overlay, and the
// counted-content footer. Buttons register click regions each frame.
import { CLASSES, SKILLS, ITEMS, EVENTS, MODES, DIFFICULTIES, countAllContent } from './data-units.js';
import { MAPS, TERRAIN, objectiveText } from './data-maps.js';
import { selected, forecast, foes, heroes, tileAt, terrainAt, isLit, unitAt } from './engine-combat.js';
import { drawUnitFigure, rr } from './render-units.js';
import { BOARD } from './render-board.js';

export const W = 1280, H = 800;
function panel(ctx, x, y, w, h, fill = 'rgba(22,17,44,0.92)') {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.45)'; ctx.lineWidth = 1.8; rr(ctx, x, y, w, h, 12); ctx.stroke();
}
function text(ctx, s, x, y, size = 14, color = '#f2ead8', align = 'left', bold = false) {
  ctx.fillStyle = color; ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
export function button(ctx, ui, id, x, y, w, h, label, opts = {}) {
  const hot = ui.hover && ui.hover.x >= x && ui.hover.x <= x + w && ui.hover.y >= y && ui.hover.y <= y + h;
  ctx.fillStyle = opts.disabled ? 'rgba(60,56,84,0.9)' : opts.active ? '#b8842a' : hot ? '#4a3a7a' : '#33265e';
  rr(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = opts.active ? '#ffd76a' : 'rgba(200,190,255,0.55)'; ctx.lineWidth = opts.active ? 2.6 : 1.6;
  rr(ctx, x, y, w, h, 9); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 14, opts.disabled ? '#9a94b8' : '#fff6e0', 'center', true);
  if (!opts.disabled) ui.buttons.push({ id, x, y, w, h });
}

export function drawHeader(ctx, S, ui) {
  panel(ctx, 12, 8, 1256, 56, 'rgba(18,13,40,0.94)');
  text(ctx, '🏮 LANTERNFALL TACTICS', 28, 30, 25, '#ffd76a', 'left', true);
  text(ctx, 'THE RULE: fight in lantern light = +20 hit, +2 dmg — darkness steals your aim!', 28, 53, 14.5, '#ffe9a8', 'left', true);
  const right = S.screen === 'battle'
    ? `${S.map.name} · Round ${S.round} · ${S.phase === 'player' ? 'YOUR TURN' : S.phase.toUpperCase()}`
    : 'Turn-based grid tactics';
  text(ctx, right, 1252, 26, 16, '#ffffff', 'right', true);
  if (S.screen === 'battle') text(ctx, `Objective: ${objectiveText(S.map)}   ·   🪙 ${S.profile.coins}   ·   Heroes ${heroes(S).length} vs Foes ${foes(S).length}`, 1252, 50, 14, '#c9d4ff', 'right');
  else text(ctx, `🪙 ${S.profile.coins} coins · Wins ${S.profile.wins} · Kills ${S.profile.kills}`, 1252, 50, 14, '#c9d4ff', 'right');
  void ui;
}

export function drawTurnStrip(ctx, S) {
  panel(ctx, 12, 68, 712, 30, 'rgba(22,17,44,0.88)');
  text(ctx, 'TURN ORDER', 24, 83, 12, '#ffd76a', 'left', true);
  let x = 118;
  for (const u of S.turnOrder.filter(u => u.hp > 0).slice(0, 11)) {
    const done = u.side === 'hero' && u.acted;
    ctx.fillStyle = done ? 'rgba(70,66,96,0.9)' : u.side === 'hero' ? '#2e6a4a' : '#7a2e2e';
    rr(ctx, x, 73, 50, 20, 6); ctx.fill();
    ctx.fillStyle = u.cloak; ctx.beginPath(); ctx.arc(x + 11, 83, 6.5, 0, 7); ctx.fill();
    text(ctx, u.name.split(' ').pop().slice(0, 6), x + 31, 84, 9.5, '#ffffff', 'center', true);
    x += 54;
  }
}

export function drawFooterCounts(ctx) {
  const c = countAllContent();
  panel(ctx, 12, 742, 1256, 50, 'rgba(18,13,40,0.95)');
  const parts = [
    `${c.classes} CLASSES`, `${c.skills} SKILLS`, `${MAPS.length} MAPS`, `${c.enemies} ENEMY KINDS`,
    `${c.bosses} BOSSES`, `${c.items} ITEMS`, `${c.events} SPECIAL EVENTS`, `${c.modes} MODES`, `${c.difficulties} DIFFICULTIES`,
  ];
  text(ctx, parts.join('  ·  '), 640, 767, 16.5, '#ffd76a', 'center', true);
}

export function drawBattlePanel(ctx, S, ui) {
  const x = 740, w = 528;
  panel(ctx, x, 68, w, 664);
  const sel = selected(S);
  // tabs
  const tabs = [['tab-battle', '⚔ Battle'], ['tab-campaign', '🗺 Campaign'], ['tab-roster', '👥 Roster'], ['tab-shop', '🛒 Shop'], ['tab-help', '❓ Help']];
  tabs.forEach(([id, label], i) => button(ctx, ui, id, x + 12 + i * 102, 78, 96, 32, label, { size: 13, active: id === 'tab-battle' }));
  let y = 126;
  if (sel) {
    drawUnitFigure(ctx, sel, x + 52, y + 62, 1.05, { hpBar: false });
    text(ctx, `${sel.name}  Lv${sel.lv}`, x + 96, y + 12, 20, '#ffffff', 'left', true);
    text(ctx, sel.side === 'hero' ? (CLASSES.find(c => c.id === sel.classId)?.role || '') : sel.boss ? '★ BOSS — defeat it!' : 'Enemy — click to forecast, click again to attack', x + 96, y + 34, 13, '#c9d4ff');
    text(ctx, `HP ${sel.hp}/${sel.maxHp}   ATK ${sel.atk + sel.atkBuff}   DEF ${sel.def}   MOVE ${sel.move + sel.moveBuff}   RANGE ${sel.range}   HIT ${sel.hit}`, x + 96, y + 56, 14.5, '#ffe9a8', 'left', true);
    const lit = isLit(S, sel.x, sel.y);
    text(ctx, `${terrainAt(S, sel.x, sel.y).name}: ${terrainAt(S, sel.x, sel.y).desc} · ${lit ? '☀ IN LANTERN LIGHT (+20 hit)' : '🌑 IN DARKNESS (-15 hit)'}`, x + 16, y + 84, 13.5, lit ? '#ffe9a8' : '#9fb4ff', 'left', true);
    y += 100;
    if (sel.side === 'hero' && !sel.acted && S.phase === 'player') {
      text(ctx, 'SKILLS (click, then click a target)', x + 16, y, 13, '#ffd76a', 'left', true); y += 18;
      (SKILLS[sel.classId] || []).forEach((sk, i) => {
        const cd = sel.cds[i];
        button(ctx, ui, `skill-${i}`, x + 12 + i * 170, y, 162, 40,
          cd > 0 ? `${sk.name} (CD ${cd})` : `${sk.name}`, { size: 13.5, disabled: cd > 0, active: S.skillArmed === i });
        text(ctx, `${sk.kind}${sk.power ? ' ' + sk.power : ''} · rng ${sk.rng}`, x + 93 + i * 170, y + 50, 11, '#9fb4ff', 'center');
      });
      y += 66;
      text(ctx, 'ITEMS', x + 16, y, 13, '#ffd76a', 'left', true); y += 18;
      const owned = ITEMS.filter(i => (S.profile.inventory[i.id] || 0) > 0).slice(0, 4);
      if (!owned.length) text(ctx, 'No items — visit the Shop between battles.', x + 16, y + 14, 13, '#9fb4ff');
      owned.forEach((item, i) => {
        button(ctx, ui, `item-${item.id}`, x + 12 + i * 128, y, 120, 36, `${item.name.split(' ')[1] || item.name} ×${S.profile.inventory[item.id]}`, { size: 12.5, active: S.itemArmed === item.id });
      });
      y += 50;
      button(ctx, ui, 'wait', x + 12, y, 160, 38, '⏳ Wait (W)', { size: 14 });
      button(ctx, ui, 'undo', x + 184, y, 160, 38, '↩ Undo move', { size: 14, disabled: !sel.prevPos });
      button(ctx, ui, 'endturn', x + 356, y, 160, 38, '▶ END TURN (E)', { size: 14.5, active: true });
      y += 52;
    }
  } else {
    text(ctx, 'Click a hero to select — blue tiles = move, red = attack.', x + 16, y + 14, 15, '#ffe9a8', 'left', true);
    text(ctx, 'Click an enemy to see the damage forecast before you commit.', x + 16, y + 38, 13.5, '#c9d4ff');
    y += 64;
    button(ctx, ui, 'endturn', x + 12, y, 240, 40, '▶ END TURN (E)', { size: 15, active: true });
    button(ctx, ui, 'restart', x + 264, y, 240, 40, '↻ Restart battle', { size: 15 });
    y += 56;
  }
  // combat forecast card
  const target = S.units.find(u => u.uid === S.forecastId && u.hp > 0);
  if (sel && target && sel.side === 'hero' && target.side === 'enemy') {
    const f = forecast(S, sel, target);
    panel(ctx, x + 12, y, w - 24, 118, 'rgba(58,22,30,0.95)');
    text(ctx, `⚔ FORECAST: ${sel.name} → ${target.name}`, x + 28, y + 20, 16, '#ffd76a', 'left', true);
    text(ctx, `${f.dmg}`, x + 70, y + 62, 40, f.lethal ? '#ff5a4a' : '#ffffff', 'center', true);
    text(ctx, 'damage', x + 70, y + 88, 12, '#c9d4ff', 'center');
    text(ctx, `${f.hit}%`, x + 190, y + 62, 34, f.lit ? '#8affc1' : '#ff9a8a', 'center', true);
    text(ctx, f.lit ? 'hit (in light ☀)' : 'hit (darkness 🌑)', x + 190, y + 88, 12, '#c9d4ff', 'center');
    text(ctx, `${f.crit}% crit`, x + 310, y + 56, 19, '#ffd76a', 'center', true);
    text(ctx, f.canCounter ? `counter -${f.counterDmg} HP` : 'no counter', x + 310, y + 82, 13.5, '#ffb8a8', 'center', true);
    if (f.lethal) {
      ctx.fillStyle = '#c22e22'; rr(ctx, x + 396, y + 34, 104, 40, 9); ctx.fill();
      text(ctx, '☠ LETHAL!', x + 448, y + 55, 18, '#ffffff', 'center', true);
    } else {
      text(ctx, `foe HP ${target.hp} → ${Math.max(0, target.hp - f.dmg)}`, x + 440, y + 55, 14.5, '#ffffff', 'center', true);
    }
    text(ctx, 'Click the enemy again to attack!', x + 264, y + 106, 12.5, '#ffe9a8', 'center', true);
    y += 128;
  }
  // cursor terrain + log
  const cur = S.cursor, terr = terrainAt(S, cur.x, cur.y), occ = unitAt(S, cur.x, cur.y);
  text(ctx, `Tile: ${terr.name} — ${terr.desc}${occ ? ` · ${occ.name} HP ${occ.hp}` : ''} · ${isLit(S, cur.x, cur.y) ? '☀ lit' : '🌑 dark'}`, x + 16, y + 8, 13, '#c9d4ff');
  y += 26;
  panel(ctx, x + 12, y, w - 24, 88, 'rgba(14,11,34,0.9)');
  text(ctx, 'BATTLE LOG', x + 28, y + 15, 12.5, '#ffd76a', 'left', true);
  S.log.slice(0, 3).forEach((line, i) => {
    const words = line.length > 72 ? line.slice(0, 72) + '…' : line;
    text(ctx, '• ' + words, x + 28, y + 36 + i * 20, 12.5, i === 0 ? '#ffffff' : '#b8c2e8');
  });
  y += 96;
  if (y < 650) {
    panel(ctx, x + 12, y, w - 24, 724 - y, 'rgba(14,11,34,0.9)');
    text(ctx, 'SQUAD STATUS', x + 28, y + 16, 12.5, '#ffd76a', 'left', true);
    heroes(S).forEach((h, i) => {
      const col = i % 2, row = Math.floor(i / 2), hx = x + 28 + col * 252, hy = y + 36 + row * 23;
      ctx.fillStyle = h.cloak; ctx.beginPath(); ctx.arc(hx + 7, hy, 7, 0, 7); ctx.fill();
      text(ctx, `${h.name.split(' ').pop()} Lv${h.lv}`, hx + 20, hy, 12, h.acted ? '#8a94b8' : '#ffffff', 'left', true);
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, hx + 118, hy - 5, 92, 10, 5); ctx.fill();
      ctx.fillStyle = '#57d977'; rr(ctx, hx + 118, hy - 5, Math.max(4, 92 * h.hp / h.maxHp), 10, 5); ctx.fill();
      text(ctx, `${h.hp}/${h.maxHp}`, hx + 222, hy, 11.5, '#c9d4ff', 'center', true);
    });
  }
  // below-board action hint
  panel(ctx, 12, 626, 712, 106, 'rgba(22,17,44,0.92)');
  text(ctx, 'HOW TO PLAY: click hero → blue tile = move → red enemy = forecast → click again = attack.', 28, 648, 14.5, '#ffe9a8', 'left', true);
  text(ctx, 'Keys: arrows = cursor · Enter = select/confirm · 1/2/3 = skills · W = wait · E = end turn · Esc = cancel · M = sound', 28, 672, 13, '#c9d4ff');
  text(ctx, `Event this map (round 3): ${EVENTS.find(e => e.id === S.map.event)?.name} — ${EVENTS.find(e => e.id === S.map.event)?.desc}`, 28, 696, 13.5, '#ffb8e2', 'left', true);
  text(ctx, `Mode: ${S.mode} · Difficulty: ${S.diff.name} (${S.diff.desc}) · Light radius ${isLit(S, 0, 0) ? '' : ''}${S.lightBonus ? '+' + S.lightBonus + ' (festival)' : '2'}${S.storm ? ' · 🌑 GLOAM STORM: -15 hit' : ''}`, 28, 718, 13, '#9fb4ff');
  void BOARD; void tileAt;
}

export function drawCampaign(ctx, S, ui) {
  panel(ctx, 12, 106, 1256, 626);
  text(ctx, '🗺 CAMPAIGN — 18 maps. Click an unlocked map to fight it. ★ = cleared.', 36, 134, 21, '#ffd76a', 'left', true);
  MAPS.forEach((m, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 36 + col * 204, y = 156 + row * 128, locked = i >= S.profile.unlocked;
    const cleared = S.profile.cleared[i];
    ctx.fillStyle = locked ? 'rgba(48,44,72,0.95)' : cleared ? 'rgba(38,84,54,0.95)' : 'rgba(52,40,96,0.95)';
    rr(ctx, x, y, 192, 116, 11); ctx.fill();
    ctx.strokeStyle = i === S.mapIdx ? '#ffd76a' : 'rgba(200,190,255,0.4)'; ctx.lineWidth = i === S.mapIdx ? 3 : 1.6;
    rr(ctx, x, y, 192, 116, 11); ctx.stroke();
    text(ctx, locked ? `🔒 ${m.name}` : `${cleared ? '★ ' : ''}${m.name}`, x + 12, y + 20, 14.5, '#ffffff', 'left', true);
    text(ctx, objectiveText(m), x + 12, y + 44, 12.5, '#c9d4ff');
    text(ctx, `${m.foes.length} foes · event: ${EVENTS.find(e => e.id === m.event)?.name}`, x + 12, y + 66, 11.5, '#ffb8e2');
    // mini map preview
    m.rows.forEach((r, ry) => {
      for (let rx = 0; rx < r.length; rx++) {
        const ch = r[rx];
        ctx.fillStyle = ch === 'W' ? '#2a6a9a' : ch === 'F' ? '#2e6a3d' : ch === 'L' ? '#ffd76a' : ch === 'S' ? '#57d9a8' : ch === 'R' || ch === 'T' ? '#8a94a8' : 'rgba(255,255,255,0.16)';
        ctx.fillRect(x + 12 + rx * 9, y + 78 + ry * 4.2, 7.5, 3.4);
      }
    });
    if (!locked) ui.buttons.push({ id: `map-${i}`, x, y, w: 192, h: 116 });
  });
  const y = 552;
  text(ctx, 'MODE:', 36, y + 18, 15, '#ffd76a', 'left', true);
  MODES.forEach((m, i) => button(ctx, ui, `mode-${m.id}`, 110 + i * 300, y, 286, 38, `${m.name} — ${m.desc}`, { size: 12.5, active: S.mode === m.id }));
  text(ctx, 'DIFFICULTY:', 36, y + 66, 15, '#ffd76a', 'left', true);
  DIFFICULTIES.forEach((d, i) => button(ctx, ui, `diff-${d.id}`, 150 + i * 300, y + 48, 286, 38, `${d.name} — ${d.desc}`, { size: 12.5, active: S.difficulty === d.id }));
  button(ctx, ui, 'tab-battle', 36, y + 100, 220, 42, '⚔ Back to battle', { size: 15, active: true });
  button(ctx, ui, 'daily-start', 272, y + 100, 320, 42, '📅 Play Daily Seed map', { size: 15 });
  button(ctx, ui, 'skirmish-start', 608, y + 100, 320, 42, '🎲 Random Skirmish', { size: 15 });
}

export function drawRoster(ctx, S, ui) {
  panel(ctx, 12, 106, 1256, 626);
  text(ctx, '👥 ROSTER — 12 classes, 36 skills. Click to pick your squad of 6 (gold ring = in squad).', 36, 134, 21, '#ffd76a', 'left', true);
  CLASSES.forEach((c, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 36 + col * 308, y = 156 + row * 168;
    const inSquad = S.profile.squad.includes(c.id);
    const L = S.profile.levels[c.id] || { lv: 1, xp: 0 };
    ctx.fillStyle = inSquad ? 'rgba(74,58,24,0.96)' : 'rgba(40,32,76,0.95)';
    rr(ctx, x, y, 296, 156, 12); ctx.fill();
    ctx.strokeStyle = inSquad ? '#ffd76a' : 'rgba(200,190,255,0.4)'; ctx.lineWidth = inSquad ? 3 : 1.6;
    rr(ctx, x, y, 296, 156, 12); ctx.stroke();
    drawUnitFigure(ctx, { ...c, side: 'hero', hp: c.hp, maxHp: c.hp, shield: 0, stun: 0, acted: false, flash: 0 }, x + 44, y + 104, 1.15, { hpBar: false });
    text(ctx, `${c.name} Lv${L.lv}`, x + 86, y + 22, 16, '#ffffff', 'left', true);
    text(ctx, c.role, x + 86, y + 43, 12.5, '#c9d4ff');
    text(ctx, `HP ${c.hp} ATK ${c.atk} DEF ${c.def} MOV ${c.move} RNG ${c.range}`, x + 86, y + 64, 12.5, '#ffe9a8', 'left', true);
    (SKILLS[c.id] || []).forEach((sk, si) => text(ctx, `• ${sk.name} (${sk.kind})`, x + 86, y + 86 + si * 19, 12, '#b8ffd8'));
    text(ctx, `XP ${L.xp}/100`, x + 86, y + 146, 11.5, '#9fb4ff');
    ui.buttons.push({ id: `class-${c.id}`, x, y, w: 296, h: 156 });
  });
  button(ctx, ui, 'tab-battle', 36, 672, 260, 44, '⚔ Back to battle', { size: 15, active: true });
  text(ctx, `Squad: ${S.profile.squad.length}/6 — changes apply to the next battle you start.`, 320, 694, 14.5, '#ffe9a8', 'left', true);
}

export function drawShop(ctx, S, ui) {
  panel(ctx, 12, 106, 1256, 626);
  text(ctx, `🛒 SHOP & CODEX — 12 items · 🪙 ${S.profile.coins} coins. Permanent gear applies to the selected hero class in Roster order.`, 36, 134, 20, '#ffd76a', 'left', true);
  ITEMS.forEach((item, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 36 + col * 308, y = 156 + row * 118;
    const owned = S.profile.inventory[item.id] || 0;
    const afford = S.profile.coins >= item.price;
    ctx.fillStyle = 'rgba(40,32,76,0.95)'; rr(ctx, x, y, 296, 106, 12); ctx.fill();
    ctx.strokeStyle = afford ? 'rgba(255,215,106,0.55)' : 'rgba(140,140,170,0.4)'; ctx.lineWidth = 1.8;
    rr(ctx, x, y, 296, 106, 12); ctx.stroke();
    text(ctx, item.kind.startsWith('perm') ? '✦' : item.kind === 'heal' ? '🧪' : item.kind === 'aoe' ? '💣' : '🏮', x + 30, y + 34, 26, '#ffffff', 'center');
    text(ctx, item.name, x + 58, y + 24, 16, '#ffffff', 'left', true);
    text(ctx, item.desc, x + 58, y + 46, 13, '#c9d4ff');
    text(ctx, owned ? `Owned ×${owned}` : 'Not owned', x + 58, y + 68, 12.5, '#8affc1');
    button(ctx, ui, `buy-${item.id}`, x + 176, y + 58, 108, 36, `Buy 🪙${item.price}`, { size: 13.5, disabled: !afford });
  });
  const y = 522;
  text(ctx, 'SPECIAL EVENTS (fire on round 3, real effects):', 36, y, 15, '#ffd76a', 'left', true);
  EVENTS.forEach((ev, i) => {
    const x = 36 + (i % 3) * 410, yy = y + 16 + Math.floor(i / 3) * 52;
    panel(ctx, x, yy, 396, 44, 'rgba(58,26,52,0.92)');
    text(ctx, `⚡ ${ev.name}`, x + 14, yy + 15, 13.5, '#ffb8e2', 'left', true);
    text(ctx, ev.desc, x + 14, yy + 33, 11.5, '#f2d8ec');
  });
  button(ctx, ui, 'tab-battle', 36, 672, 260, 44, '⚔ Back to battle', { size: 15, active: true });
  text(ctx, 'Win battles and loot chests (C tiles) for coins. Items are used from the battle panel.', 320, 694, 14, '#c9d4ff');
}

export function drawHelp(ctx, S, ui) {
  panel(ctx, 12, 106, 1256, 626);
  text(ctx, '❓ HOW TO PLAY — Lanternfall Tactics', 36, 140, 24, '#ffd76a', 'left', true);
  const lines = [
    ['Goal', 'Win the map objective: rout foes, defeat the boss, seize the shrine (S), survive, or protect the keeper.'],
    ['THE RULE', 'Lantern light (gold tiles near lanterns/shrines): +20 hit, +2 damage. Darkness: -15 hit. Rogues crit in the dark.'],
    ['Move', 'Click a hero, then a blue tile. Forest slows you, rivers/rocks block, bridges cross, spikes hurt, chests pay coins.'],
    ['Attack', 'Click a red-ringed enemy to see the forecast (damage / hit% / crit / counter / LETHAL), click again to strike.'],
    ['Skills', '3 per class (36 total): damage, area, heal, shield, haste, stun, drain, rally, cleanse — with cooldowns. Keys 1/2/3.'],
    ['Terrain', 'Forest +2 DEF · Hill +1 range & +3 dmg · Fort +3 DEF · Shrine heals · Lantern = light. Positioning wins battles.'],
    ['Events', 'Round 3 fires the map event: Ambush, Arrow Rain, Lantern Festival, Gate Opens, Gloam Storm, or Boss Raid.'],
    ['Enemy AI', 'Foes hunt weak heroes, take lethal shots, use light and high ground. Legend difficulty focus-fires.'],
    ['Progress', 'XP levels heroes up; coins buy 12 items (potions to permanent gear); clearing maps unlocks the next of 18.'],
    ['Modes', 'Campaign (18 maps) · Skirmish (random map) · Daily Seed (same map for everyone today). 3 difficulties.'],
    ['Keys', 'Arrows cursor · Enter select/confirm · W wait · E end turn · Esc cancel · M sound on/off.'],
  ];
  lines.forEach(([k, v], i) => {
    const y = 178 + i * 42;
    text(ctx, k, 36, y, 16, '#ffd76a', 'left', true);
    text(ctx, v, 190, y, 15, '#f2ead8');
  });
  button(ctx, ui, 'tab-battle', 36, 660, 260, 46, '⚔ Back to battle', { size: 16, active: true });
  void S;
}

export function drawResult(ctx, S, ui) {
  if (!S.result) return;
  ctx.fillStyle = 'rgba(8,6,24,0.62)'; ctx.fillRect(0, 0, W, H);
  const won = S.result.won;
  panel(ctx, 340, 230, 600, 320, won ? 'rgba(24,58,38,0.97)' : 'rgba(58,24,30,0.97)');
  text(ctx, won ? '🏆 VICTORY!' : '🌑 DEFEAT', 640, 292, 46, won ? '#8affc1' : '#ff9a8a', 'center', true);
  text(ctx, S.result.reason, 640, 342, 19, '#ffffff', 'center', true);
  text(ctx, `${S.map.name} · finished in ${S.result.rounds} rounds · +${S.result.reward} coins`, 640, 378, 16, '#ffe9a8', 'center');
  text(ctx, `Heroes standing: ${heroes(S).length} · Foes left: ${foes(S).length} · Total wins: ${S.profile.wins}`, 640, 408, 15, '#c9d4ff', 'center');
  button(ctx, ui, 'next-map', 400, 448, 220, 50, won ? '▶ Next map' : '↻ Retry map', { size: 17, active: true });
  button(ctx, ui, 'tab-campaign', 660, 448, 220, 50, '🗺 Campaign', { size: 17 });
}
export { TERRAIN };
