// Lanternfall Tactics — battle engine: grid movement (BFS over terrain
// costs), combat forecast with the lantern-light rule, skills, items,
// enemy AI, special events, objectives, XP and levels. Pure logic, no DOM.
import { CLASSES, SKILLS, ENEMIES, BOSSES, ITEMS, EVENTS, DIFFICULTIES, classById, enemyById } from './data-units.js';
import { MAPS, TERRAIN, mapByIndex, objectiveText } from './data-maps.js';
import { sfx } from './audio-synth.js';

export const COLS = 11, ROWS = 8;
let uidSeq = 1;
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newProfile() {
  return {
    coins: 320, unlocked: 6, cleared: {}, squad: ['warden','archer','pyro','lancer','cleric','banner'],
    levels: {}, inventory: { potion: 3, tonic: 1, bomb: 1, ward: 1 },
    wins: 0, losses: 0, kills: 0,
  };
}
export function heroLevel(profile, classId) {
  if (!profile.levels[classId]) profile.levels[classId] = { lv: 1, xp: 0, atk: 0, def: 0, hp: 0, move: 0, hit: 0, range: 0 };
  return profile.levels[classId];
}

export function createBattle(profile, opts = {}) {
  const mapIdx = opts.mapIdx ?? 0;
  const map = mapByIndex(mapIdx);
  const diff = DIFFICULTIES.find(d => d.id === (opts.difficulty || 'normal')) || DIFFICULTIES[1];
  const rng = makeRng(opts.seed ?? (1234 + mapIdx * 777));
  const S = {
    screen: 'battle', mapIdx, map, mode: opts.mode || 'campaign', difficulty: diff.id, diff,
    round: 1, phase: 'player', units: [], selectedId: null, cursor: { x: 1, y: 3 },
    log: [], floaters: [], eventBanner: null, eventFired: false, lightBonus: 0, storm: 0, blizzard: 0,
    skillArmed: -1, itemArmed: null, forecastId: null, result: null, profile, rng,
    turnOrder: [], shake: 0, startedAt: Date.now(), intents: {}, rushWave: opts.rushWave || 0,
  };
  if (S.mode === 'bossrush') S.map = { ...map, name: `Boss Rush — Wave ${S.rushWave + 1} of 5`, objective: 'boss' };
  const spots = [[1,1],[1,3],[1,5],[2,2],[2,4],[0,3],[0,1],[0,5]];
  profile.squad.slice(0, 6).forEach((cid, i) => {
    const c = classById(cid), L = heroLevel(profile, cid);
    S.units.push(mkUnit('hero', c, spots[i][0], spots[i][1], {
      maxHp: c.hp + L.hp + (L.lv - 1) * 3, atk: c.atk + L.atk + (L.lv - 1), def: c.def + L.def,
      move: c.move + L.move, hit: c.hit + L.hit, range: c.range + (L.range || 0), lv: L.lv, classId: cid,
    }));
  });
  const foeList = S.mode === 'bossrush'
    ? [[BOSSES[S.rushWave % BOSSES.length].id, 8, 3], ['knight', 7, 2], ['cultist', 9, 5], ['hound', 7, 5]]
    : map.foes;
  for (const [eid, x, y] of foeList) {
    const e = enemyById(eid);
    const scale = 1 + mapIdx * 0.02;
    S.units.push(mkUnit('enemy', e, x, y, {
      maxHp: Math.round(e.hp * scale * diff.enemyHp), atk: e.atk + diff.enemyAtk + Math.floor(mapIdx / 8),
      def: e.def, move: e.move, range: e.range, hit: e.hit, lv: 1 + Math.floor(mapIdx / 3),
      enemyId: eid, boss: BOSSES.some(b => b.id === eid),
    }));
  }
  if (map.objective === 'protect') {
    S.units.push(mkUnit('keeper', { name:'Shrine Keeper', weapon:'orb', cloak:'#e8c86a', trim:'#fff3d6', hp:24, atk:0, def:3, move:0, range:0, hit:0 },
      5, 3, { maxHp: 24, atk: 0, def: 3, move: 0, range: 0, hit: 0, lv: 1 }));
  }
  refreshTurnOrder(S);
  computeIntents(S);
  log(S, `${S.map.name} — ${objectiveText(S.map)}. THE RULE: fight in lantern light (+20 hit, +2 dmg); darkness steals your aim. Red arrows telegraph enemy intent; allies beside a foe LINK for a follow-up strike.`);
  return S;
}
function mkUnit(side, base, x, y, over) {
  return {
    uid: uidSeq++, side, name: base.name, weapon: base.weapon, cloak: base.cloak, trim: base.trim || '#ffd76a',
    x, y, hp: over.maxHp, maxHp: over.maxHp, atk: over.atk, def: over.def, move: over.move,
    range: over.range ?? base.range, hit: over.hit, lv: over.lv || 1,
    classId: over.classId || null, enemyId: over.enemyId || null, boss: !!over.boss,
    acted: false, moved: false, shield: 0, stun: 0, burn: 0, poison: 0, atkBuff: 0, moveBuff: 0, cds: [0,0,0], prevPos: null, flash: 0,
  };
}
export function log(S, msg) { S.log.unshift(msg); S.log = S.log.slice(0, 6); }
export function tileAt(S, x, y) { return (x < 0 || y < 0 || x >= COLS || y >= ROWS) ? 'R' : S.map.rows[y][x]; }
export function terrainAt(S, x, y) { return TERRAIN[tileAt(S, x, y)]; }
export function unitAt(S, x, y) { return S.units.find(u => u.hp > 0 && u.x === x && u.y === y); }
export function heroes(S) { return S.units.filter(u => u.side === 'hero' && u.hp > 0); }
export function foes(S) { return S.units.filter(u => u.side === 'enemy' && u.hp > 0); }
export function selected(S) { return S.units.find(u => u.uid === S.selectedId) || null; }
export function dist(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }

export function lightRadius(S) {
  let r = 2 + S.lightBonus;
  if (foes(S).some(u => u.enemyId === 'boss3')) r -= 1;
  return Math.max(1, r);
}
export function isLit(S, x, y) {
  const r = lightRadius(S);
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    const t = tileAt(S, tx, ty);
    if ((t === 'L' || t === 'S') && Math.abs(tx - x) + Math.abs(ty - y) <= r) return true;
  }
  return heroes(S).some(u => (u.classId === 'warden' || u.classId === 'banner') && Math.abs(u.x - x) + Math.abs(u.y - y) <= 1);
}

// BFS reachable tiles with terrain move costs; enemies block, allies pass.
export function reachable(S, unit) {
  const budget = unit.move + unit.moveBuff;
  const cost = new Map(), prev = new Map();
  const key = (x, y) => x + ',' + y;
  cost.set(key(unit.x, unit.y), 0);
  const queue = [[unit.x, unit.y]];
  while (queue.length) {
    const [x, y] = queue.shift();
    const c0 = cost.get(key(x, y));
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const step = terrainAt(S, nx, ny).move;
      if (step >= 99) continue;
      const occ = unitAt(S, nx, ny);
      if (occ && occ.side !== unit.side) continue;
      const nc = c0 + step;
      if (nc > budget) continue;
      if (cost.has(key(nx, ny)) && cost.get(key(nx, ny)) <= nc) continue;
      cost.set(key(nx, ny), nc); prev.set(key(nx, ny), [x, y]); queue.push([nx, ny]);
    }
  }
  const out = new Map();
  for (const [k, c] of cost) {
    const [x, y] = k.split(',').map(Number);
    if (!unitAt(S, x, y) || (x === unit.x && y === unit.y)) out.set(k, { x, y, cost: c });
  }
  return out;
}
export function attackTiles(S, unit, from = unit) {
  const rngBonus = ['H', 'P'].includes(tileAt(S, from.x, from.y)) ? 1 : 0;
  const tiles = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const d = Math.abs(x - from.x) + Math.abs(y - from.y);
    if (d >= 1 && d <= unit.range + rngBonus) tiles.push({ x, y });
  }
  return tiles;
}

// LINK combo: allies of the attacker standing beside the defender strike
// together — the strongest one adds a follow-up blow after the main hit.
export function linkAllies(S, attacker, defender) {
  return S.units.filter(u => u.hp > 0 && u.side === attacker.side && u.uid !== attacker.uid
    && Math.abs(u.x - defender.x) + Math.abs(u.y - defender.y) === 1 && u.atk > 0);
}
export function linkDamage(S, attacker, defender) {
  const allies = linkAllies(S, attacker, defender);
  if (!allies.length) return { comboDmg: 0, comboName: null, comboCount: 0 };
  const best = allies.sort((a, b) => b.atk - a.atk)[0];
  return {
    comboDmg: Math.max(1, Math.round((best.atk + best.atkBuff) * 0.45) - defender.def),
    comboName: best.name, comboCount: allies.length,
  };
}

// The forecast the player sees BEFORE committing: damage, hit, crit,
// counter, LINK follow-up, and every modifier named in plain words.
export function forecast(S, attacker, defender, from = attacker, power = 1) {
  const lit = isLit(S, attacker.x, attacker.y) || isLit(S, from.x, from.y);
  const fromTile = tileAt(S, from.x, from.y), defTile = tileAt(S, defender.x, defender.y);
  const hill = fromTile === 'H', ledge = fromTile === 'P', ford = fromTile === '~';
  const mods = [];
  if (lit) mods.push('lantern light +20 hit/+2 dmg'); else mods.push('darkness -15 hit');
  if (hill) mods.push('hill +3 dmg/+1 range');
  if (ledge) mods.push('high ledge +15 hit/+2 dmg');
  if (ford) mods.push('wading ford -10 hit');
  if (defTile === 'F') mods.push('forest cover -10 hit');
  if (S.storm > 0) mods.push('gloam storm -15 hit');
  if (S.blizzard > 0) mods.push('blizzard -10 hit');
  const dmg = Math.max(1, Math.round((attacker.atk + attacker.atkBuff + (lit ? 2 : 0) + (hill ? 3 : 0) + (ledge ? 2 : 0)) * power)
    - defender.def - terrainAt(S, defender.x, defender.y).def);
  let hit = attacker.hit + (lit ? 20 : -15) - (S.storm > 0 ? 15 : 0) - (S.blizzard > 0 ? 10 : 0)
    + (ledge ? 15 : 0) - (ford ? 10 : 0);
  if (defTile === 'F') hit -= 10;
  hit = Math.max(5, Math.min(100, hit));
  const crit = attacker.classId === 'rogue' && !lit ? 30 : 12;
  const link = power === 1 ? linkDamage(S, attacker, defender) : { comboDmg: 0, comboName: null, comboCount: 0 };
  const total = dmg + link.comboDmg;
  const d = Math.abs(defender.x - from.x) + Math.abs(defender.y - from.y);
  const canCounter = defender.hp > total && d <= defender.range + (defTile === 'H' ? 1 : 0) && defender.atk > 0 && defender.stun === 0;
  const counterDmg = canCounter ? Math.max(1, defender.atk - attacker.def - terrainAt(S, from.x, from.y).def) : 0;
  return { dmg, hit, crit, lethal: total >= defender.hp, lit, hill, ledge, ford, mods, counterDmg, canCounter, ...link, total };
}

// Enemy intent telegraph: who each foe will hunt next, with the forecast
// damage if it can reach — drawn as red arrows so positioning is a choice.
export function computeIntents(S) {
  S.intents = {};
  const targets = S.units.filter(u => u.hp > 0 && (u.side === 'hero' || u.side === 'keeper'));
  if (!targets.length) return S.intents;
  for (const foe of foes(S)) {
    let best = null;
    for (const t of targets) {
      const d = dist(foe, t);
      const reach = foe.move + foe.range + 1;
      const f = forecast(S, foe, t, foe);
      let score = -d * 10 + (d <= reach ? 60 + f.dmg : 0) + (f.lethal ? 80 : 0) + (t.side === 'keeper' ? 25 : 0);
      if (S.diff.ai === 'ruthless') score += (30 - t.hp);
      if (!best || score > best.score) best = { targetUid: t.uid, x: t.x, y: t.y, dmg: f.dmg, hit: f.hit, lethal: f.lethal && d <= reach, inReach: d <= reach, score };
    }
    if (best) S.intents[foe.uid] = best;
  }
  return S.intents;
}

function floater(S, x, y, text, color) { S.floaters.push({ x, y, text, color, t: 0 }); }
function dealDamage(S, target, amount, label) {
  let left = amount;
  if (target.shield > 0) { const absorbed = Math.min(target.shield, left); target.shield -= absorbed; left -= absorbed; }
  target.hp = Math.max(0, target.hp - left);
  target.flash = 1;
  floater(S, target.x, target.y, label || `-${amount}`, target.side === 'hero' ? '#ff8a7a' : '#ffd76a');
  return left;
}
function gainXp(S, unit, xp) {
  if (unit.side !== 'hero') return;
  const L = heroLevel(S.profile, unit.classId);
  L.xp += xp;
  while (L.xp >= 100) {
    L.xp -= 100; L.lv++; unit.lv = L.lv;
    unit.maxHp += 3; unit.hp = Math.min(unit.maxHp, unit.hp + 6); unit.atk += 1;
    floater(S, unit.x, unit.y, 'LEVEL UP!', '#8affc1');
    log(S, `${unit.name} reached level ${L.lv}! +3 HP, +1 ATK.`);
  }
}

export function selectUnit(S, unit) {
  S.selectedId = unit ? unit.uid : null;
  S.skillArmed = -1; S.itemArmed = null; S.forecastId = null;
  if (unit) { S.cursor = { x: unit.x, y: unit.y }; sfx.select(); }
}
export function moveUnit(S, unit, x, y) {
  const reach = reachable(S, unit);
  if (!reach.has(x + ',' + y)) return false;
  unit.prevPos = { x: unit.x, y: unit.y };
  unit.x = x; unit.y = y; unit.moved = true;
  sfx.move();
  const t = tileAt(S, x, y);
  if (t === '^') { dealDamage(S, unit, 5, 'SPIKES -5'); log(S, `${unit.name} stepped on spikes! -5 HP.`); }
  if (t === 'X') { dealDamage(S, unit, 4, 'EMBER -4'); unit.burn = Math.max(unit.burn, 2); floater(S, x, y, 'BURNING!', '#ffb86a'); log(S, `${unit.name} crossed an ember crack: -4 HP and BURNING for 2 rounds.`); }
  if (t === 'C') {
    const loot = 30 + Math.floor(S.rng() * 40);
    S.profile.coins += loot; floater(S, x, y, `+${loot} coins`, '#ffd76a'); sfx.coin();
    S.map = { ...S.map, rows: S.map.rows.map((r, ry) => ry === y ? r.slice(0, x) + '.' + r.slice(x + 1) : r) };
    log(S, `${unit.name} looted a chest: +${loot} coins.`);
  }
  if (t === 'S' && S.map.objective === 'seize' && unit.side === 'hero') return endBattle(S, true, 'Shrine seized!');
  computeIntents(S);
  checkEnd(S);
  return true;
}
export function undoMove(S, unit) {
  if (!unit.prevPos || unit.acted) return false;
  unit.x = unit.prevPos.x; unit.y = unit.prevPos.y; unit.prevPos = null; unit.moved = false;
  log(S, `${unit.name} stepped back.`); return true;
}

export function attack(S, attacker, defender, power = 1, skillName = null) {
  const f = forecast(S, attacker, defender, attacker, power);
  const roll = S.rng() * 100;
  if (roll > f.hit) {
    floater(S, defender.x, defender.y, 'MISS', '#c9d4ff'); sfx.miss();
    log(S, `${attacker.name} missed ${defender.name} (${f.hit}% hit${f.lit ? ', in light' : ', in darkness'}).`);
  } else {
    const crit = S.rng() * 100 < f.crit;
    const dmg = crit ? Math.round(f.dmg * 1.6) : f.dmg;
    dealDamage(S, defender, dmg, crit ? `CRIT -${dmg}` : `-${dmg}`);
    if (crit) sfx.crit(); else sfx.hit();
    log(S, `${attacker.name}${skillName ? ' used ' + skillName : ' hit'} ${defender.name} for ${dmg}${crit ? ' CRITICAL' : ''}.`);
    if (defender.hp > 0 && f.comboDmg > 0) {
      const linkHit = dealDamage(S, defender, f.comboDmg, `LINK -${f.comboDmg}`);
      floater(S, defender.x, defender.y, 'LINK!', '#ffd76a');
      log(S, `LINK! ${f.comboName} beside ${defender.name} followed up for ${linkHit}.`);
      if (attacker.side === 'hero') gainXp(S, attacker, 6);
    }
    if (defender.hp <= 0) onKill(S, attacker, defender);
    else if (f.canCounter && power === 1) {
      const back = dealDamage(S, attacker, f.counterDmg);
      log(S, `${defender.name} countered for ${back}.`);
      if (attacker.hp <= 0) onKill(S, defender, attacker);
    }
  }
  attacker.acted = true; attacker.moved = true; attacker.prevPos = null;
  computeIntents(S);
  checkEnd(S);
  return f;
}
function onKill(S, killer, victim) {
  floater(S, victim.x, victim.y, victim.boss ? 'BOSS DOWN!' : 'DOWN', '#ffffff');
  log(S, `${victim.name} falls!`);
  if (killer.side === 'hero') { S.profile.kills++; gainXp(S, killer, victim.boss ? 90 : 45); }
  if (victim.enemyId === 'boss1' && !S.bossSummoned) { /* handled in event check */ }
}

export function useSkill(S, unit, idx, target) {
  const skill = (SKILLS[unit.classId] || [])[idx];
  if (!skill || unit.cds[idx] > 0 || unit.acted) return false;
  unit.cds[idx] = skill.cd + 1;
  sfx.skill();
  const foesNear = foes(S).filter(e => dist(unit, e) <= Math.max(1, skill.rng));
  if (['power', 'stun', 'drain', 'burn', 'poison', 'push', 'chain'].includes(skill.kind)) {
    if (!target) return false;
    const before = target.hp;
    attack(S, unit, target, skill.power, skill.name);
    if (skill.kind === 'stun' && target.hp > 0) { target.stun = 1; floater(S, target.x, target.y, 'STUNNED', '#c9b8ff'); log(S, `${target.name} is stunned and will skip a turn.`); }
    if (skill.kind === 'burn' && target.hp > 0) { target.burn = Math.max(target.burn, 2); floater(S, target.x, target.y, 'BURNING!', '#ffb86a'); log(S, `${target.name} is BURNING: 3 damage a round for 2 rounds.`); }
    if (skill.kind === 'poison' && target.hp > 0) { target.poison = Math.max(target.poison, 3); floater(S, target.x, target.y, 'POISONED!', '#8aff6a'); log(S, `${target.name} is POISONED: 2 damage a round through shields, 3 rounds.`); }
    if (skill.kind === 'push' && target.hp > 0) {
      const dx = Math.sign(target.x - unit.x), dy = Math.sign(target.y - unit.y);
      const nx = target.x + dx, ny = target.y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && !unitAt(S, nx, ny) && terrainAt(S, nx, ny).move < 99) {
        target.x = nx; target.y = ny; floater(S, nx, ny, 'PUSHED!', '#b8fff2');
        log(S, `${skill.name} shoved ${target.name} onto ${terrainAt(S, nx, ny).name}.`);
        if (tileAt(S, nx, ny) === 'X') { dealDamage(S, target, 4, 'EMBER -4'); target.burn = Math.max(target.burn, 2); }
        if (target.hp <= 0) onKill(S, unit, target);
      } else log(S, `${target.name} had nowhere to be pushed.`);
    }
    if (skill.kind === 'chain') {
      const arcs = foes(S).filter(e => e.uid !== target.uid && Math.abs(e.x - target.x) + Math.abs(e.y - target.y) <= 1);
      for (const v of arcs) {
        const dmg = Math.max(1, Math.round(unit.atk * 0.6) - v.def);
        dealDamage(S, v, dmg, `ARC -${dmg}`); if (v.hp <= 0) onKill(S, unit, v);
      }
      if (arcs.length) log(S, `${skill.name} arced into ${arcs.length} more ${arcs.length === 1 ? 'enemy' : 'enemies'}!`);
    }
    if (skill.kind === 'drain') { const healed = Math.min(unit.maxHp - unit.hp, Math.round((before - target.hp) / 2)); unit.hp += healed; floater(S, unit.x, unit.y, `+${healed} HP`, '#8affc1'); }
  } else if (skill.kind === 'aoe') {
    const center = target || unit;
    const victims = foes(S).filter(e => Math.abs(e.x - center.x) + Math.abs(e.y - center.y) <= 1);
    if (!victims.length) { unit.cds[idx] = 0; return false; }
    for (const v of victims) {
      const dmg = Math.max(1, Math.round(unit.atk * skill.power) - v.def);
      dealDamage(S, v, dmg); if (v.hp <= 0) onKill(S, unit, v);
    }
    log(S, `${unit.name} unleashed ${skill.name} on ${victims.length} enemies!`);
    unit.acted = true; unit.moved = true;
  } else if (skill.kind === 'heal' || skill.kind === 'cleanse') {
    const ally = target && target.side === 'hero' ? target : unit;
    ally.hp = Math.min(ally.maxHp, ally.hp + skill.power);
    if (skill.kind === 'cleanse') { ally.stun = 0; ally.burn = 0; ally.poison = 0; }
    floater(S, ally.x, ally.y, `+${skill.power} HP`, '#8affc1'); sfx.heal();
    log(S, `${unit.name} used ${skill.name} on ${ally.name}: +${skill.power} HP.`);
    unit.acted = true; unit.moved = true;
  } else if (skill.kind === 'shield') {
    const ally = target && target.side === 'hero' ? target : unit;
    ally.shield += skill.power;
    floater(S, ally.x, ally.y, `SHIELD ${skill.power}`, '#8ad4ff');
    log(S, `${unit.name} shielded ${ally.name} for ${skill.power}.`);
    unit.acted = true; unit.moved = true;
  } else if (skill.kind === 'haste') {
    unit.moveBuff += skill.power; unit.moved = false;
    floater(S, unit.x, unit.y, `+${skill.power} MOVE`, '#8affc1');
    log(S, `${unit.name} used ${skill.name}: +${skill.power} move, can move again.`);
    return true; // haste does not end the turn
  } else if (skill.kind === 'rally') {
    for (const h of heroes(S)) if (dist(unit, h) <= 2) { h.atkBuff += skill.power; floater(S, h.x, h.y, `+${skill.power} ATK`, '#ffd76a'); }
    log(S, `${unit.name} rallied nearby heroes: +${skill.power} ATK.`);
    unit.acted = true; unit.moved = true;
  }
  gainXp(S, unit, 12);
  checkEnd(S);
  return true;
}

export function useItem(S, unit, itemId, target) {
  const item = ITEMS.find(i => i.id === itemId);
  if (!item || !(S.profile.inventory[itemId] > 0) || unit.acted) return false;
  S.profile.inventory[itemId]--;
  if (item.kind === 'heal') { unit.hp = Math.min(unit.maxHp, unit.hp + item.power); floater(S, unit.x, unit.y, `+${item.power} HP`, '#8affc1'); sfx.heal(); }
  else if (item.kind === 'haste') { unit.moveBuff += item.power; unit.moved = false; floater(S, unit.x, unit.y, `+${item.power} MOVE`, '#8affc1'); log(S, `${unit.name} drank ${item.name}.`); return true; }
  else if (item.kind === 'shield') { unit.shield += item.power; floater(S, unit.x, unit.y, `SHIELD ${item.power}`, '#8ad4ff'); }
  else if (item.kind === 'rally') { unit.atkBuff += item.power; floater(S, unit.x, unit.y, `+${item.power} ATK`, '#ffd76a'); }
  else if (item.kind === 'cleanse') { unit.stun = 0; unit.burn = 0; unit.poison = 0; unit.shield += item.power; floater(S, unit.x, unit.y, 'CLEANSED', '#8affc1'); }
  else if (item.kind === 'cure') { unit.burn = 0; unit.poison = 0; unit.stun = 0; unit.hp = Math.min(unit.maxHp, unit.hp + item.power); floater(S, unit.x, unit.y, `CURED +${item.power}`, '#8affc1'); sfx.heal(); }
  else if (item.kind === 'flare') { S.lightBonus += item.power; floater(S, unit.x, unit.y, 'LIGHT GROWS!', '#ffe9a8'); log(S, `${unit.name} lit a ${item.name}: light radius is now ${lightRadius(S)}.`); }
  else if (item.kind === 'revive') {
    const fallen = S.units.find(u => u.side === 'hero' && u.hp <= 0);
    if (!fallen) { S.profile.inventory[itemId]++; log(S, 'No fallen hero to revive.'); return false; }
    fallen.hp = Math.ceil(fallen.maxHp * item.power / 100); fallen.acted = true; fallen.burn = 0; fallen.poison = 0;
    floater(S, fallen.x, fallen.y, 'REVIVED!', '#ffd76a'); sfx.heal();
    log(S, `${fallen.name} rises again with ${fallen.hp} HP!`);
  }
  else if (item.kind === 'frostaoe' || item.kind === 'burnaoe' || item.kind === 'poisonaoe') {
    const center = target || unit;
    for (const v of foes(S).filter(e => Math.abs(e.x - center.x) + Math.abs(e.y - center.y) <= 1)) {
      dealDamage(S, v, item.power);
      if (v.hp > 0 && item.kind === 'frostaoe') { v.stun = 1; floater(S, v.x, v.y, 'STUNNED', '#b8e2ff'); }
      if (v.hp > 0 && item.kind === 'burnaoe') { v.burn = Math.max(v.burn, 2); floater(S, v.x, v.y, 'BURNING!', '#ffb86a'); }
      if (v.hp > 0 && item.kind === 'poisonaoe') { v.poison = Math.max(v.poison, 3); floater(S, v.x, v.y, 'POISONED!', '#8aff6a'); }
      if (v.hp <= 0) onKill(S, unit, v);
    }
    log(S, `${unit.name} threw a ${item.name}!`);
  }
  else if (item.kind === 'aoe') {
    const center = target || unit;
    for (const v of foes(S).filter(e => Math.abs(e.x - center.x) + Math.abs(e.y - center.y) <= 1)) {
      dealDamage(S, v, item.power); if (v.hp <= 0) onKill(S, unit, v);
    }
    log(S, `${unit.name} threw a ${item.name}!`);
  }
  log(S, `${unit.name} used ${item.name}.`);
  unit.acted = true; unit.moved = true;
  checkEnd(S);
  return true;
}

export function waitUnit(S, unit) {
  unit.acted = true; unit.moved = true; unit.prevPos = null;
  log(S, `${unit.name} waits${isLit(S, unit.x, unit.y) ? ' in the lantern light' : ' in darkness'}.`);
}
export function refreshTurnOrder(S) {
  S.turnOrder = [...heroes(S), ...foes(S)].sort((a, b) => (b.move - a.move) || (a.uid - b.uid));
}

// ---- special events: real state changes, banner on screen ----
export function fireEvent(S, eventId) {
  const ev = EVENTS.find(e => e.id === eventId);
  if (!ev) return;
  S.eventBanner = { ...ev, t: 0 };
  sfx.event();
  log(S, `EVENT — ${ev.name}: ${ev.desc}`);
  if (eventId === 'ambush') {
    const spots = [[9,1],[9,6],[10,4],[8,0],[8,7]];
    let spawned = 0;
    for (const [x, y] of spots) {
      if (spawned >= 3) break;
      if (!unitAt(S, x, y) && terrainAt(S, x, y).move < 99) {
        const e = enemyById(spawned === 2 ? 'shade' : 'gloamling');
        S.units.push(mkUnit('enemy', e, x, y, { maxHp: e.hp, atk: e.atk, def: e.def, move: e.move, range: e.range, hit: e.hit, lv: 2, enemyId: e.id }));
        floater(S, x, y, 'AMBUSH!', '#ff8a7a'); spawned++;
      }
    }
  } else if (eventId === 'arrows') {
    for (const u of [...heroes(S), ...foes(S)]) {
      if (!isLit(S, u.x, u.y) && tileAt(S, u.x, u.y) !== 'F') dealDamage(S, u, 6, 'ARROWS -6');
    }
  } else if (eventId === 'festival') {
    S.lightBonus += 1;
    for (const h of heroes(S)) { h.hp = Math.min(h.maxHp, h.hp + 8); floater(S, h.x, h.y, '+8 HP', '#8affc1'); }
  } else if (eventId === 'gate') {
    S.lightBonus += 1;
    log(S, 'The shrine glows brighter — light radius grows. Seize it!');
  } else if (eventId === 'storm') {
    S.storm = 2;
  } else if (eventId === 'blizzard') {
    S.blizzard = 2;
    for (const h of heroes(S)) h.moveBuff -= 1;
    log(S, 'Blizzard: -10 hit for everyone, heroes slowed this round.');
  } else if (eventId === 'eruption') {
    for (const u of [...heroes(S), ...foes(S)]) {
      const nearCrack = tileAt(S, u.x, u.y) === 'X'
        || [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dy]) => tileAt(S, u.x + dx, u.y + dy) === 'X');
      if (nearCrack) { dealDamage(S, u, 5, 'ERUPTION -5'); u.burn = Math.max(u.burn, 2); }
      else if (!isLit(S, u.x, u.y)) dealDamage(S, u, 3, 'ASH -3');
    }
  } else if (eventId === 'tidesurge') {
    for (const u of [...heroes(S), ...foes(S)]) {
      if (tileAt(S, u.x, u.y) === '~') { dealDamage(S, u, 6, 'SURGE -6'); log(S, `The surge battered ${u.name} in the ford!`); }
    }
    S.lightBonus = Math.max(0, S.lightBonus);
  } else if (eventId === 'lanternsurge') {
    for (const h of heroes(S)) {
      if (isLit(S, h.x, h.y)) { h.atkBuff += 2; h.shield += 6; floater(S, h.x, h.y, 'SURGE +2 ATK', '#ffe9a8'); }
    }
    log(S, 'Lantern surge: heroes standing in light gain +2 ATK and shield 6.');
  } else if (eventId === 'bellquake') {
    for (const u of [...heroes(S), ...foes(S)]) {
      const tile = tileAt(S, u.x, u.y);
      if (tile !== 'F' && tile !== 'T') dealDamage(S, u, 4, 'QUAKE -4');
    }
    log(S, 'Bellquake: forest and fort shelter their units, everyone else takes 4.');
  } else if (eventId === 'bossraid') {
    const boss = BOSSES[Math.min(BOSSES.length - 1, Math.floor(S.mapIdx / 5))];
    for (const [bx, by] of [[9, 3], [9, 4], [10, 3], [8, 3], [9, 2]]) {
      if (!unitAt(S, bx, by) && terrainAt(S, bx, by).move < 99) {
        S.units.push(mkUnit('enemy', boss, bx, by, { maxHp: boss.hp, atk: boss.atk, def: boss.def, move: boss.move, range: boss.range, hit: boss.hit, lv: 5, enemyId: boss.id, boss: true }));
        floater(S, bx, by, boss.name, '#ff8a7a');
        break;
      }
    }
  }
  refreshTurnOrder(S);
  computeIntents(S);
  checkEnd(S);
}

// ---- enemy AI: score every reachable tile + target, pick the best ----
export function enemyPhase(S) {
  if (S.phase !== 'player') return;
  S.phase = 'enemy';
  S.selectedId = null;
  for (const foe of foes(S)) {
    if (S.phase !== 'enemy') break;
    if (foe.hp <= 0) continue;
    if (foe.stun > 0) { foe.stun = 0; log(S, `${foe.name} is stunned and skips its turn.`); continue; }
    const targets = S.units.filter(u => u.hp > 0 && (u.side === 'hero' || u.side === 'keeper'));
    if (!targets.length) break;
    const reach = reachable(S, foe);
    let best = null;
    for (const tile of reach.values()) {
      for (const t of targets) {
        const d = Math.abs(t.x - tile.x) + Math.abs(t.y - tile.y);
        const rngBonus = tileAt(S, tile.x, tile.y) === 'H' ? 1 : 0;
        if (d < 1 || d > foe.range + rngBonus) continue;
        const f = forecast(S, foe, t, tile);
        let score = f.dmg * (f.hit / 100) + (f.lethal ? 40 : 0) + (t.side === 'keeper' ? 12 : 0);
        if (S.diff.ai === 'ruthless') score += (30 - t.hp);
        if (S.diff.ai === 'gentle') score += S.rng() * 14;
        if (isLit(S, tile.x, tile.y)) score += 3;
        if (!best || score > best.score) best = { tile, target: t, score };
      }
    }
    if (best) {
      foe.x = best.tile.x; foe.y = best.tile.y;
      attack(S, foe, best.target);
    } else {
      // advance toward the nearest hero, preferring lit, defensive tiles
      let bestTile = { x: foe.x, y: foe.y }, bestScore = -1e9;
      for (const tile of reach.values()) {
        const nearest = Math.min(...targets.map(t => Math.abs(t.x - tile.x) + Math.abs(t.y - tile.y)));
        let score = -nearest * 4 + terrainAt(S, tile.x, tile.y).def * 2 + (isLit(S, tile.x, tile.y) ? 2 : 0);
        if (S.diff.ai === 'gentle') score += S.rng() * 6;
        if (score > bestScore) { bestScore = score; bestTile = tile; }
      }
      foe.x = bestTile.x; foe.y = bestTile.y;
      foe.acted = true;
    }
    if (checkEnd(S)) return;
  }
  startPlayerRound(S);
}
function startPlayerRound(S) {
  S.round++;
  S.phase = 'player';
  if (S.storm > 0) S.storm--;
  if (S.blizzard > 0) S.blizzard--;
  // status ticks: burn scorches through the round, poison ignores shields
  for (const u of S.units) {
    if (u.hp <= 0) continue;
    if (u.burn > 0) { u.burn--; dealDamage(S, u, 3, 'BURN -3'); log(S, `${u.name} burns for 3.`); if (u.hp <= 0) onKill(S, u, u); }
    if (u.hp > 0 && u.poison > 0) {
      u.poison--; u.hp = Math.max(0, u.hp - 2); u.flash = 1;
      floater(S, u.x, u.y, 'POISON -2', '#8aff6a'); log(S, `Poison saps ${u.name} for 2 (through shields).`);
      if (u.hp <= 0) onKill(S, u, u);
    }
  }
  for (const u of S.units) {
    u.acted = false; u.moved = false; u.moveBuff = 0; u.prevPos = null;
    u.cds = u.cds.map(c => Math.max(0, c - 1));
    if (u.hp > 0 && tileAt(S, u.x, u.y) === 'S' && u.side === 'hero') {
      u.hp = Math.min(u.maxHp, u.hp + 6); floater(S, u.x, u.y, 'SHRINE +6', '#8affc1');
    }
  }
  log(S, `— Round ${S.round}: your move. ${objectiveText(S.map)}.`);
  if (!S.eventFired && S.round === 3) { S.eventFired = true; fireEvent(S, S.map.event); }
  const boss2 = foes(S).find(u => u.enemyId === 'boss2');
  if (boss2 && S.round % 3 === 0) { log(S, 'MOTHER OF EMBERS rains fire!'); fireEvent(S, 'arrows'); }
  const boss1 = foes(S).find(u => u.enemyId === 'boss1');
  if (boss1 && boss1.hp < boss1.maxHp / 2 && !S.bossSummoned) {
    S.bossSummoned = true; log(S, 'THE GLOAM KING summons gloamlings!');
    fireEvent(S, 'ambush');
  }
  const boss4 = foes(S).find(u => u.enemyId === 'boss4');
  if (boss4 && S.round % 3 === 0) { log(S, 'CALDERA WYRM shakes the rim — eruption!'); fireEvent(S, 'eruption'); }
  const boss5 = foes(S).find(u => u.enemyId === 'boss5');
  if (boss5 && S.round % 3 === 0) { log(S, 'THE DROWNED BELL tolls — tide surge!'); fireEvent(S, 'tidesurge'); }
  refreshTurnOrder(S);
  computeIntents(S);
  checkEnd(S);
}
export function endTurn(S) {
  for (const h of heroes(S)) if (!h.acted) waitUnit(S, h);
  enemyPhase(S);
}
export function checkEnd(S) {
  if (S.phase === 'won' || S.phase === 'lost') return true;
  const keeper = S.units.find(u => u.side === 'keeper');
  if (keeper && keeper.hp <= 0) return endBattle(S, false, 'The shrine keeper fell.');
  if (!heroes(S).length) return endBattle(S, false, 'Your squad has fallen.');
  const bossAlive = foes(S).some(u => u.boss);
  if (S.map.objective === 'boss' && !bossAlive) return endBattle(S, true, 'Boss defeated!');
  if (!foes(S).length) return endBattle(S, true, 'Every enemy routed!');
  if (S.map.objective === 'survive' && S.round > (S.map.surviveRounds || 6)) return endBattle(S, true, 'You survived the onslaught!');
  return false;
}
export function endBattle(S, won, reason) {
  S.phase = won ? 'won' : 'lost';
  const reward = won ? 80 + S.mapIdx * 15 + heroes(S).length * 10 : 15;
  S.profile.coins += reward;
  if (won && S.mode === 'bossrush') S.profile.rushBest = Math.max(S.profile.rushBest || 0, S.rushWave + 1);
  if (won) {
    S.profile.wins++;
    S.profile.cleared[S.mapIdx] = true;
    S.profile.unlocked = Math.max(S.profile.unlocked, Math.min(MAPS.length, S.mapIdx + 2));
    for (const h of heroes(S)) gainXp(S, h, 35);
    sfx.win();
  } else { S.profile.losses++; sfx.lose(); }
  S.result = { won, reason, reward, rounds: S.round };
  log(S, `${won ? 'VICTORY' : 'DEFEAT'} — ${reason} +${reward} coins.`);
  return true;
}
export function snapshot(S) {
  return {
    screen: S.screen, mapIdx: S.mapIdx, mapName: S.map.name, objective: S.map.objective,
    round: S.round, phase: S.phase, coins: S.profile.coins,
    heroes: heroes(S).map(u => ({ name: u.name, x: u.x, y: u.y, hp: u.hp, maxHp: u.maxHp, acted: u.acted, lv: u.lv })),
    foes: foes(S).map(u => ({ name: u.name, x: u.x, y: u.y, hp: u.hp, boss: u.boss })),
    selected: selected(S)?.name || null, event: S.eventBanner?.name || null,
    mode: S.mode, rushWave: S.rushWave, intents: Object.keys(S.intents || {}).length,
    result: S.result, log: S.log.slice(0, 3),
  };
}
export { CLASSES, SKILLS, ENEMIES, BOSSES, ITEMS, EVENTS, MAPS };
