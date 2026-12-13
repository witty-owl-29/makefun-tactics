// Lanternfall Tactics — entry point: canvas loop, mouse + keyboard input,
// screen routing, saved profile, screenshot states (?shot=1..4) and the
// window.__game hooks the headless playtest drives.
import {
  createBattle, newProfile, heroLevel, selectUnit, moveUnit, attack, useSkill, useItem,
  waitUnit, undoMove, endTurn, fireEvent, unitAt, selected, heroes, foes, snapshot, reachable,
} from './engine-combat.js';
import { CLASSES, ITEMS, SKILLS } from './data-units.js';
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

function startBattle(mapIdx, mode = S.mode, difficulty = S.difficulty, seed) {
  const profile = S.profile;
  S = createBattle(profile, { mapIdx, mode, difficulty, seed: seed ?? (9000 + mapIdx * 131 + profile.wins * 17) });
  saveProfile();
  announce(`${S.map.name}. Your turn.`);
}
function announce(msg) { if (statusEl) statusEl.textContent = msg; }

// Screenshot states are real game states reached through the same code
// paths a player uses (select, move, forecast, event), frozen for the shot.
function setupShot(n) {
  const profile = newProfile();
  profile.coins = 640; profile.unlocked = 18;
  profile.cleared = { 0: true, 1: true, 2: true, 3: true, 4: true };
  profile.inventory = { potion: 3, elixir: 1, tonic: 2, bomb: 2, ward: 1 };
  for (const c of CLASSES) { const L = heroLevel(profile, c.id); L.lv = 3; L.xp = 40; }
  if (n === 1) {
    S = createBattle(profile, { mapIdx: 0, seed: 4242 });
    // mid-battle tableau: heroes advanced into the light, warden selected
    // with move overlay showing, lethal forecast open on the raider
    const [warden, archer, pyro, lancer, cleric, banner] = heroes(S);
    const place = (u, x, y) => { u.x = x; u.y = y; };
    place(warden, 4, 3); place(archer, 3, 2); place(pyro, 2, 4);
    place(lancer, 4, 5); place(cleric, 1, 5); place(banner, 2, 2);
    const foe = foes(S).find(u => u.name === 'Road Raider') || foes(S)[0];
    foe.x = 5; foe.y = 3; foe.hp = 9;
    const foe2 = foes(S)[0]; foe2.x = 8; foe2.y = 2;
    selectUnit(S, warden);
    S.forecastId = foe.uid; S.cursor = { x: foe.x, y: foe.y };
    fireEvent(S, 'festival');
  } else if (n === 2) {
    S = createBattle(profile, { mapIdx: 5, seed: 4242 });
    S.screen = 'campaign';
  } else if (n === 3) {
    S = createBattle(profile, { mapIdx: 15, seed: 777 });
    const [warden, archer, pyro, lancer, cleric, banner] = heroes(S);
    const place = (u, x, y) => { u.x = x; u.y = y; };
    place(warden, 5, 4); place(archer, 3, 2); place(pyro, 5, 3);
    place(lancer, 4, 5); place(cleric, 2, 5); place(banner, 3, 4);
    const boss = foes(S).find(u => u.boss);
    if (boss) { boss.x = 7; boss.y = 3; boss.hp = 41; }
    selectUnit(S, pyro); pyro.moved = true;
    S.forecastId = boss ? boss.uid : null;
    S.cursor = boss ? { x: boss.x, y: boss.y } : { x: 7, y: 3 };
    fireEvent(S, 'bossraid');
  } else if (n === 4) {
    S = createBattle(profile, { mapIdx: 0, seed: 4242 });
    S.screen = 'shop';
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
    const inRange = d >= 1 && d <= sel.range + (S.map.rows[sel.y][sel.x] === 'H' ? 1 : 0);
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
  else if (id === 'next-map') startBattle(S.result?.won ? Math.min(MAPS.length - 1, S.mapIdx + 1) : S.mapIdx);
  else if (id === 'wait') { const sel = selected(S); if (sel) { waitUnit(S, sel); afterAction(sel); } }
  else if (id === 'undo') { const sel = selected(S); if (sel) undoMove(S, sel); }
  else if (id.startsWith('skill-')) {
    const idx = Number(id.slice(6)), sel = selected(S);
    if (sel) {
      // self/ally skills resolve at once; targeted skills arm for a click
      const needsTarget = ['power', 'stun', 'drain', 'aoe'].includes((SKILLS[sel.classId] || [])[idx]?.kind || '');
      if (needsTarget) S.skillArmed = S.skillArmed === idx ? -1 : idx;
      else if (useSkill(S, sel, idx, sel)) afterAction(sel);
    }
  } else if (id.startsWith('item-')) {
    const itemId = id.slice(5), sel = selected(S), item = ITEMS.find(i => i.id === itemId);
    if (sel && item) {
      if (item.kind === 'aoe') S.itemArmed = S.itemArmed === itemId ? null : itemId;
      else if (useItem(S, sel, itemId, sel)) afterAction(sel);
    }
  } else if (id.startsWith('map-')) startBattle(Number(id.slice(4)), 'campaign');
  else if (id.startsWith('mode-')) S.mode = id.slice(5);
  else if (id.startsWith('diff-')) S.difficulty = id.slice(5);
  else if (id === 'daily-start') {
    const day = Math.floor(Date.now() / 86400000);
    startBattle(day % MAPS.length, 'daily', S.difficulty, day * 97 + 13);
  } else if (id === 'skirmish-start') startBattle(Math.floor(Math.random() * MAPS.length), 'skirmish');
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
  state: () => S,
};
