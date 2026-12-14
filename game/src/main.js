// Lanternfall Tactics — entry point: canvas loop, mouse + keyboard input,
// screen routing, saved profile, screenshot states (?shot=1..4) and the
// window.__game hooks the headless playtest drives.
import {
  createBattle, newProfile, heroLevel, selectUnit, moveUnit, attack, useSkill, useItem,
  waitUnit, undoMove, endTurn, fireEvent, unitAt, selected, heroes, foes, snapshot, reachable,
  forecast, computeIntents,
} from './engine-combat.js';
import { CLASSES, ITEMS, SKILLS, countAllContent } from './data-units.js';
import { MAPS } from './data-maps.js';
import { drawBackdrop, drawBoard, BOARD } from './render-board.js';
import { drawHeader, drawTurnStrip, drawFooterCounts, drawBattlePanel, drawCampaign, drawRoster, drawShop, drawHelp, drawResult } from './render-ui.js';
import { sfx, toggleSound } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 800;
const statusEl = document.getElementById('status');
const ui = { buttons: [], hover: null };

function loadProfile() {
  try {
    const raw = localStorage.getItem('lanternfall-profile');
    if (raw) return { ...newProfile(), ...JSON.parse(raw) };
  } catch { /* fresh profile */ }
  return newProfile();
}
function saveProfile() {
  try { localStorage.setItem('lanternfall-profile', JSON.stringify(S.profile)); } catch { /* private mode */ }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let S = createBattle(loadProfile(), { mapIdx: 0, seed: 4242 });
if (shot) setupShot(Number(shot));

function startBattle(mapIdx, mode = S.mode, difficulty = S.difficulty, seed, rushWave = 0) {
  const profile = S.profile;
  S = createBattle(profile, { mapIdx, mode, difficulty, rushWave, seed: seed ?? (9000 + mapIdx * 131 + profile.wins * 17) });
  saveProfile();
  announce(`${S.map.name}. Your turn.`);
}
function announce(msg) { if (statusEl) statusEl.textContent = msg; }

// Screenshot states are real game states reached through the same code
// paths a player uses (select, move, forecast, event), frozen for the shot.
function setupShot(n) {
  const profile = newProfile();
  profile.coins = 640; profile.unlocked = 24;
  profile.cleared = { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true };
  profile.inventory = { potion: 3, elixir: 1, tonic: 2, bomb: 2, ward: 1, flare: 1 };
  profile.squad = ['warden', 'tidecaller', 'stormherald', 'lancer', 'cleric', 'rime'];
  for (const c of CLASSES) { const L = heroLevel(profile, c.id); L.lv = 3; L.xp = 40; }
  if (n === 1) {
    // Tideglass Harbor mid-battle: LINK setup on the revenant, intent
    // arrows up, status chips showing, tide-surge strip under the board
    S = createBattle(profile, { mapIdx: 20, seed: 4242 });
    S.round = 3;
    const [warden, tide, storm, lancer, cleric, rime] = heroes(S);
    const place = (u, x, y) => { u.x = x; u.y = y; };
    place(warden, 6, 3); place(tide, 3, 2); place(storm, 2, 4);
    place(lancer, 7, 4); place(cleric, 1, 5); place(rime, 3, 6);
    warden.shield = 10; lancer.poison = 2; storm.hp = storm.maxHp - 6;
    const foe = foes(S)[0];
    foe.x = 7; foe.y = 3; foe.hp = 12; foe.burn = 2;
    selectUnit(S, warden);
    S.forecastId = foe.uid; S.cursor = { x: foe.x, y: foe.y };
    fireEvent(S, 'tidesurge');
    S.floaters = [];
    S.forecastId = foe.uid;
  } else if (n === 2) {
    S = createBattle(profile, { mapIdx: 20, seed: 4242 });
    S.screen = 'campaign';
  } else if (n === 3) {
    // Caldera Rim boss fight: eruption strip, LINK ally beside the wyrm
    S = createBattle(profile, { mapIdx: 19, seed: 777 });
    S.round = 3;
    const [warden, tide, storm, lancer, cleric, rime] = heroes(S);
    const place = (u, x, y) => { u.x = x; u.y = y; };
    place(warden, 2, 4); place(tide, 8, 5); place(storm, 1, 3);
    place(lancer, 7, 3); place(cleric, 1, 5); place(rime, 2, 6);
    lancer.burn = 2;
    tide.shield = 8;
    const boss = foes(S).find(u => u.boss);
    if (boss) boss.hp = 46;
    selectUnit(S, tide); tide.moved = true;
    S.forecastId = boss ? boss.uid : null;
    S.cursor = boss ? { x: boss.x, y: boss.y } : { x: 8, y: 3 };
    fireEvent(S, 'eruption');
    S.floaters = [];
    S.forecastId = boss ? boss.uid : null;
  } else if (n === 4) {
    S = createBattle(profile, { mapIdx: 20, seed: 4242 });
    S.screen = 'roster';
  }
}

function frame(t) {
  ui.buttons = [];
  drawBackdrop(ctx, S.map.theme, t);
  drawHeader(ctx, S, ui);
  if (S.screen === 'battle') {
    drawTurnStrip(ctx, S);
    drawBoard(ctx, S, t);
    drawBattlePanel(ctx, S, ui);
    if (S.result) drawResult(ctx, S, ui);
  } else if (S.screen === 'campaign') drawCampaign(ctx, S, ui);
  else if (S.screen === 'roster') drawRoster(ctx, S, ui);
  else if (S.screen === 'shop') drawShop(ctx, S, ui);
  else if (S.screen === 'help') drawHelp(ctx, S, ui);
  drawFooterCounts(ctx);
  // decay transient effects
  for (const f of S.floaters) f.t += 1;
  S.floaters = S.floaters.filter(f => f.t < 95);
  for (const u of S.units) if (u.flash > 0) u.flash = Math.max(0, u.flash - 0.06);
  if (S.eventBanner && !shot) { S.eventBanner.t += 1; if (S.eventBanner.t > 330) S.eventBanner = null; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__READY = true;

function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * 1280 / r.width, y: (ev.clientY - r.top) * 800 / r.height };
}
canvas.addEventListener('pointermove', ev => { ui.hover = canvasPos(ev); });
canvas.addEventListener('pointerdown', ev => {
  const p = canvasPos(ev);
  const btn = [...ui.buttons].reverse().find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) { handleButton(btn.id); return; }
  if (S.screen !== 'battle' || S.result) return;
  const tx = Math.floor((p.x - BOARD.x) / BOARD.tile), ty = Math.floor((p.y - BOARD.y) / BOARD.tile);
  if (tx >= 0 && ty >= 0 && tx < 11 && ty < 8) clickTile(tx, ty);
});

function clickTile(x, y) {
  S.cursor = { x, y };
  if (S.phase !== 'player') return;
  const sel = selected(S);
  const occ = unitAt(S, x, y);
  // armed skill / item targeting
  if (sel && sel.side === 'hero' && S.skillArmed >= 0) {
    if (useSkill(S, sel, S.skillArmed, occ || { x, y })) { S.skillArmed = -1; afterAction(sel); return; }
    S.skillArmed = -1;
  }
  if (sel && sel.side === 'hero' && S.itemArmed) {
    if (useItem(S, sel, S.itemArmed, occ || { x, y })) { S.itemArmed = null; afterAction(sel); return; }
    S.itemArmed = null;
  }
  if (occ && occ.side === 'hero') { selectUnit(S, occ); return; }
  if (occ && occ.side === 'enemy' && sel && sel.side === 'hero' && !sel.acted) {
    const d = Math.abs(occ.x - sel.x) + Math.abs(occ.y - sel.y);
    const inRange = d >= 1 && d <= sel.range + (['H', 'P'].includes(S.map.rows[sel.y][sel.x]) ? 1 : 0);
    if (inRange && S.forecastId === occ.uid) {
      attack(S, sel, occ); S.forecastId = null; afterAction(sel); return;
    }
    S.forecastId = occ.uid;
    announce(inRange ? `Forecast vs ${occ.name}. Click again to attack.` : `${occ.name} is out of range — move closer.`);
    return;
  }
  if (occ) { selectUnit(S, occ); return; }
  if (sel && sel.side === 'hero' && !sel.moved && !sel.acted) {
    if (moveUnit(S, sel, x, y)) { S.forecastId = null; announce(`${sel.name} moved.`); saveProfile(); }
  }
}
function afterAction(unit) {
  saveProfile();
  if (unit.acted && heroes(S).every(h => h.acted) && S.phase === 'player') {
    announce('All heroes acted — enemy turn.');
    setTimeout(() => { if (S.phase === 'player') { endTurn(S); saveProfile(); } }, 650);
  } else if (unit.acted) {
    const next = heroes(S).find(h => !h.acted);
    if (next) selectUnit(S, next);
  }
}

function handleButton(id) {
  sfx.select();
  if (id === 'tab-battle') S.screen = 'battle';
  else if (id === 'tab-campaign') S.screen = 'campaign';
  else if (id === 'tab-roster') S.screen = 'roster';
  else if (id === 'tab-shop') S.screen = 'shop';
  else if (id === 'tab-help') S.screen = 'help';
  else if (id === 'endturn' && S.phase === 'player' && !S.result) { endTurn(S); saveProfile(); }
  else if (id === 'restart') startBattle(S.mapIdx);
  else if (id === 'next-map') {
    if (S.mode === 'bossrush' && S.result?.won) startBattle(S.mapIdx, 'bossrush', S.difficulty, undefined, (S.rushWave + 1) % 5);
    else startBattle(S.result?.won ? Math.min(MAPS.length - 1, S.mapIdx + 1) : S.mapIdx);
  }
  else if (id === 'wait') { const sel = selected(S); if (sel) { waitUnit(S, sel); afterAction(sel); } }
  else if (id === 'undo') { const sel = selected(S); if (sel) undoMove(S, sel); }
  else if (id.startsWith('skill-')) {
    const idx = Number(id.slice(6)), sel = selected(S);
    if (sel) {
      // self/ally skills resolve at once; targeted skills arm for a click
      const needsTarget = ['power', 'stun', 'drain', 'aoe', 'burn', 'poison', 'push', 'chain'].includes((SKILLS[sel.classId] || [])[idx]?.kind || '');
      if (needsTarget) S.skillArmed = S.skillArmed === idx ? -1 : idx;
      else if (useSkill(S, sel, idx, sel)) afterAction(sel);
    }
  } else if (id.startsWith('item-')) {
    const itemId = id.slice(5), sel = selected(S), item = ITEMS.find(i => i.id === itemId);
    if (sel && item) {
      if (['aoe', 'frostaoe', 'burnaoe', 'poisonaoe'].includes(item.kind)) S.itemArmed = S.itemArmed === itemId ? null : itemId;
      else if (useItem(S, sel, itemId, sel)) afterAction(sel);
    }
  } else if (id.startsWith('map-')) startBattle(Number(id.slice(4)), 'campaign');
  else if (id.startsWith('mode-')) S.mode = id.slice(5);
  else if (id.startsWith('diff-')) S.difficulty = id.slice(5);
  else if (id === 'daily-start') {
    const day = Math.floor(Date.now() / 86400000);
    startBattle(day % MAPS.length, 'daily', S.difficulty, day * 97 + 13);
  } else if (id === 'skirmish-start') startBattle(Math.floor(Math.random() * MAPS.length), 'skirmish');
  else if (id === 'bossrush-start') startBattle(19, 'bossrush', S.difficulty, undefined, 0);
  else if (id.startsWith('class-')) {
    const cid = id.slice(6), squad = S.profile.squad;
    if (squad.includes(cid)) { if (squad.length > 3) S.profile.squad = squad.filter(c => c !== cid); }
    else if (squad.length < 6) squad.push(cid);
    else squad[squad.length - 1] = cid;
    saveProfile();
  } else if (id.startsWith('buy-')) {
    const item = ITEMS.find(i => i.id === id.slice(4));
    if (item && S.profile.coins >= item.price) {
      S.profile.coins -= item.price;
      if (item.kind.startsWith('perm')) {
        // permanent gear goes to the first squad hero who can use it most
        const target = S.profile.squad[0];
        const L = heroLevel(S.profile, target);
        if (item.kind === 'permMove') L.move += item.power;
        if (item.kind === 'permDef') L.def += item.power;
        if (item.kind === 'permAtk') L.atk += item.power;
        if (item.kind === 'permHp') L.hp += item.power;
        if (item.kind === 'permHit') L.hit += item.power;
        if (item.kind === 'permRange') L.range = (L.range || 0) + item.power;
        announce(`${item.name} equipped by ${CLASSES.find(c => c.id === target).name} (permanent).`);
      } else {
        S.profile.inventory[item.id] = (S.profile.inventory[item.id] || 0) + 1;
      }
      sfx.coin(); saveProfile();
    }
  }
}

window.addEventListener('keydown', ev => {
  const k = ev.key;
  if (k === 'm' || k === 'M') { announce(toggleSound() ? 'Sound on' : 'Sound off'); return; }
  if (S.screen !== 'battle') { if (k === 'Escape') S.screen = 'battle'; return; }
  const cur = S.cursor;
  if (k === 'ArrowLeft') cur.x = Math.max(0, cur.x - 1);
  else if (k === 'ArrowRight') cur.x = Math.min(10, cur.x + 1);
  else if (k === 'ArrowUp') cur.y = Math.max(0, cur.y - 1);
  else if (k === 'ArrowDown') cur.y = Math.min(7, cur.y + 1);
  else if (k === 'Enter' || k === ' ') { ev.preventDefault(); clickTile(cur.x, cur.y); }
  else if (k === 'e' || k === 'E') handleButton('endturn');
  else if (k === 'w' || k === 'W') handleButton('wait');
  else if (k === 'Escape') { selectUnit(S, null); S.skillArmed = -1; S.itemArmed = null; S.forecastId = null; }
  else if (['1', '2', '3'].includes(k)) handleButton(`skill-${Number(k) - 1}`);
  else return;
  ev.preventDefault();
});

// Headless playtest hooks: same functions the buttons and clicks call.
window.__game = {
  snapshot: () => ({ ...snapshot(S), screen: S.screen, squad: [...S.profile.squad], inventory: { ...S.profile.inventory }, unlocked: S.profile.unlocked }),
  clickTile, handleButton, startBattle,
  selectHero: i => { const h = heroes(S)[i]; if (h) selectUnit(S, h); return h?.name; },
  reachableCount: () => { const sel = selected(S); return sel ? reachable(S, sel).size : 0; },
  fireEvent: id => fireEvent(S, id),
  content: () => ({ ...countAllContent(), maps: MAPS.length }),
  forecast: (a, d) => forecast(S, a, d),
  intents: () => computeIntents(S),
  state: () => S,
};
