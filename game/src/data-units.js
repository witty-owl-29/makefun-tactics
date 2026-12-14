// Lanternfall Tactics — hero classes, their skills, enemy kinds, bosses, items.
// Every entry here is playable: classes field a squad, skills resolve in the
// engine, enemies spawn on maps, items are bought and used in battle.

export const CLASSES = [
  { id:'warden',   name:'Lantern Warden', weapon:'sword',    cloak:'#2e7fd9', trim:'#ffd76a', hp:34, atk:11, def:5, move:4, range:1, hit:92, role:'Frontline light-bearer' },
  { id:'archer',   name:'Thorn Archer',   weapon:'bow',      cloak:'#3fae5a', trim:'#e8ffb0', hp:24, atk:10, def:2, move:5, range:3, hit:90, role:'Long-range picker' },
  { id:'pyro',     name:'Ember Pyro',     weapon:'staff',    cloak:'#e2543e', trim:'#ffd76a', hp:22, atk:13, def:1, move:4, range:2, hit:86, role:'Area fire caster' },
  { id:'lancer',   name:'Dawn Lancer',    weapon:'spear',    cloak:'#f2b33d', trim:'#fff3d6', hp:30, atk:12, def:4, move:6, range:1, hit:90, role:'Fast charger' },
  { id:'cleric',   name:'Moon Cleric',    weapon:'orb',      cloak:'#e8e4ff', trim:'#8f7fe8', hp:24, atk:7,  def:2, move:4, range:2, hit:88, role:'Healer and cleanser' },
  { id:'rogue',    name:'Gloam Rogue',    weapon:'dagger',   cloak:'#5a4a8a', trim:'#c9b8ff', hp:25, atk:12, def:2, move:6, range:1, hit:95, role:'Darkness assassin' },
  { id:'bulwark',  name:'Stone Bulwark',  weapon:'shield',   cloak:'#8a6a4a', trim:'#e8d8b8', hp:44, atk:9,  def:8, move:3, range:1, hit:88, role:'Immovable wall' },
  { id:'hammer',   name:'Bell Hammer',    weapon:'hammer',   cloak:'#c97b3d', trim:'#ffe2b8', hp:36, atk:14, def:4, move:4, range:1, hit:84, role:'Stunning breaker' },
  { id:'crossbow', name:'Night Crossbow', weapon:'crossbow', cloak:'#3d6a8a', trim:'#b8e2ff', hp:26, atk:12, def:3, move:4, range:3, hit:93, role:'Armour piercer' },
  { id:'druid',    name:'Root Druid',     weapon:'staff',    cloak:'#4a7a3d', trim:'#c8ffb8', hp:27, atk:9,  def:3, move:5, range:2, hit:89, role:'Terrain shaper' },
  { id:'banner',   name:'Banner Captain', weapon:'banner',   cloak:'#d94a6a', trim:'#ffd6e2', hp:30, atk:10, def:4, move:5, range:1, hit:90, role:'Rallying leader' },
  { id:'reaper',   name:'Mist Reaper',    weapon:'scythe',   cloak:'#2a2a3d', trim:'#9fe8e2', hp:28, atk:13, def:3, move:5, range:1, hit:91, role:'Life-draining duelist' },
  { id:'tidecaller', name:'Tidecaller',   weapon:'trident',  cloak:'#0e7a8a', trim:'#b8fff2', hp:27, atk:11, def:3, move:5, range:2, hit:90, role:'Pushes foes into the ford' },
  { id:'rime',     name:'Rime Duelist',   weapon:'rapier',   cloak:'#7ab8e8', trim:'#ffffff', hp:26, atk:12, def:3, move:6, range:1, hit:94, role:'Frost-fast fencer' },
  { id:'alchemist', name:'Cinder Alchemist', weapon:'flask', cloak:'#6a9a2e', trim:'#ffb86a', hp:25, atk:12, def:2, move:4, range:2, hit:88, role:'Burns and poisons crowds' },
  { id:'stormherald', name:'Storm Herald', weapon:'fan',    cloak:'#7a3dd9', trim:'#ffe95a', hp:24, atk:13, def:2, move:5, range:2, hit:89, role:'Chain-lightning caller' },
];

// kind: power | aoe | heal | shield | haste | stun | drain | rally | push | cleanse
// power is a damage multiplier; cd is cooldown in rounds; rng is skill range.
export const SKILLS = {
  warden:   [ {name:'Lantern Arc', kind:'power', power:1.5, cd:2, rng:1}, {name:'Kindle Light', kind:'rally', power:3, cd:3, rng:0}, {name:'Aegis Oath', kind:'shield', power:10, cd:3, rng:2} ],
  archer:   [ {name:'Thorn Volley', kind:'aoe', power:0.9, cd:3, rng:3}, {name:'Piercing Shot', kind:'power', power:1.6, cd:2, rng:3}, {name:'Swift Steps', kind:'haste', power:2, cd:3, rng:0} ],
  pyro:     [ {name:'Ember Nova', kind:'aoe', power:1.2, cd:3, rng:2}, {name:'Flame Lance', kind:'power', power:1.7, cd:2, rng:2}, {name:'Cinder Veil', kind:'shield', power:8, cd:3, rng:0} ],
  lancer:   [ {name:'Dawn Charge', kind:'power', power:1.6, cd:2, rng:1}, {name:'Spear Sweep', kind:'aoe', power:0.8, cd:3, rng:1}, {name:'Second Wind', kind:'heal', power:10, cd:3, rng:0} ],
  cleric:   [ {name:'Moon Mend', kind:'heal', power:16, cd:1, rng:3}, {name:'Purify', kind:'cleanse', power:8, cd:2, rng:3}, {name:'Star Smite', kind:'power', power:1.4, cd:2, rng:2} ],
  rogue:    [ {name:'Gloam Strike', kind:'power', power:1.8, cd:2, rng:1}, {name:'Smoke Veil', kind:'shield', power:9, cd:3, rng:0}, {name:'Vanish Step', kind:'haste', power:3, cd:3, rng:0} ],
  bulwark:  [ {name:'Shield Slam', kind:'stun', power:0.9, cd:3, rng:1}, {name:'Stone Stance', kind:'shield', power:14, cd:3, rng:0}, {name:'Taunting Roar', kind:'rally', power:2, cd:3, rng:0} ],
  hammer:   [ {name:'Bell Toll', kind:'stun', power:1.1, cd:3, rng:1}, {name:'Quake Blow', kind:'aoe', power:1.0, cd:3, rng:1}, {name:'Iron Resolve', kind:'heal', power:12, cd:3, rng:0} ],
  crossbow: [ {name:'Bolt Storm', kind:'aoe', power:0.9, cd:3, rng:3}, {name:'Deadeye', kind:'power', power:1.7, cd:2, rng:3}, {name:'Reload Drill', kind:'haste', power:2, cd:3, rng:0} ],
  druid:    [ {name:'Root Snare', kind:'stun', power:0.7, cd:3, rng:2}, {name:'Grove Renewal', kind:'heal', power:13, cd:2, rng:2}, {name:'Thorn Burst', kind:'aoe', power:1.0, cd:3, rng:2} ],
  banner:   [ {name:'Rally Cry', kind:'rally', power:4, cd:3, rng:0}, {name:'Banner Strike', kind:'power', power:1.5, cd:2, rng:1}, {name:'Hold the Line', kind:'shield', power:11, cd:3, rng:2} ],
  reaper:   [ {name:'Soul Harvest', kind:'drain', power:1.5, cd:2, rng:1}, {name:'Mist Shroud', kind:'shield', power:9, cd:3, rng:0}, {name:'Grave Sweep', kind:'aoe', power:1.0, cd:3, rng:1} ],
  tidecaller: [ {name:'Tide Slam', kind:'push', power:1.3, cd:2, rng:2}, {name:'Undertow', kind:'aoe', power:0.9, cd:3, rng:2}, {name:'Salt Ward', kind:'shield', power:10, cd:3, rng:2} ],
  rime:     [ {name:'Rime Lunge', kind:'power', power:1.6, cd:2, rng:1}, {name:'Frostbite', kind:'stun', power:0.9, cd:3, rng:1}, {name:'Skate Step', kind:'haste', power:3, cd:3, rng:0} ],
  alchemist: [ {name:'Ember Flask', kind:'burn', power:1.1, cd:2, rng:2}, {name:'Venom Vial', kind:'poison', power:0.8, cd:2, rng:2}, {name:'Mend Draught', kind:'heal', power:12, cd:2, rng:2} ],
  stormherald: [ {name:'Arc Lightning', kind:'chain', power:1.2, cd:3, rng:2}, {name:'Gale Fan', kind:'push', power:0.9, cd:2, rng:2}, {name:'Static Veil', kind:'shield', power:9, cd:3, rng:0} ],
};

export const ENEMIES = [
  { id:'gloamling', name:'Gloamling',     weapon:'dagger',   cloak:'#4a3a6a', hp:16, atk:8,  def:1, move:5, range:1, hit:85 },
  { id:'shade',     name:'Shade Stalker', weapon:'dagger',   cloak:'#2a2438', hp:20, atk:11, def:2, move:6, range:1, hit:90 },
  { id:'brute',     name:'Mire Brute',    weapon:'hammer',   cloak:'#5a6a3d', hp:38, atk:13, def:4, move:3, range:1, hit:82 },
  { id:'cultist',   name:'Dusk Cultist',  weapon:'staff',    cloak:'#6a2a4a', hp:20, atk:12, def:1, move:4, range:2, hit:86 },
  { id:'sniper',    name:'Roost Sniper',  weapon:'crossbow', cloak:'#3d4a5a', hp:20, atk:12, def:2, move:4, range:3, hit:90 },
  { id:'knight',    name:'Hollow Knight', weapon:'sword',    cloak:'#6a6a7a', hp:34, atk:12, def:7, move:4, range:1, hit:88 },
  { id:'hound',     name:'Ember Hound',   weapon:'fang',     cloak:'#a83d2a', hp:18, atk:10, def:1, move:7, range:1, hit:88 },
  { id:'wraith',    name:'Mist Wraith',   weapon:'scythe',   cloak:'#7a8a9a', hp:24, atk:13, def:2, move:5, range:1, hit:90 },
  { id:'golem',     name:'Rubble Golem',  weapon:'hammer',   cloak:'#7a6a5a', hp:48, atk:14, def:8, move:2, range:1, hit:80 },
  { id:'hexer',     name:'Thorn Hexer',   weapon:'orb',      cloak:'#3d6a4a', hp:21, atk:11, def:2, move:4, range:2, hit:87 },
  { id:'raider',    name:'Road Raider',   weapon:'axe',      cloak:'#8a5a2a', hp:26, atk:11, def:3, move:5, range:1, hit:87 },
  { id:'archer_e',  name:'Ash Archer',    weapon:'bow',      cloak:'#5a4a3d', hp:21, atk:10, def:2, move:5, range:3, hit:88 },
  { id:'lancer_e',  name:'Pale Lancer',   weapon:'spear',    cloak:'#9a9ab8', hp:28, atk:12, def:4, move:6, range:1, hit:88 },
  { id:'priest_e',  name:'Void Priest',   weapon:'staff',    cloak:'#3a2a5a', hp:23, atk:12, def:2, move:4, range:2, hit:87 },
  { id:'spider',    name:'Lantern Spider',weapon:'fang',     cloak:'#2a5a4a', hp:19, atk:10, def:2, move:6, range:1, hit:89 },
  { id:'sentinel',  name:'Gate Sentinel', weapon:'shield',   cloak:'#5a5a6a', hp:40, atk:11, def:8, move:3, range:1, hit:86 },
  { id:'pyre',      name:'Pyre Acolyte',  weapon:'staff',    cloak:'#b84a2a', hp:22, atk:13, def:1, move:4, range:2, hit:85 },
  { id:'duelist',   name:'Mirror Duelist',weapon:'sword',    cloak:'#4a7a8a', hp:27, atk:13, def:3, move:5, range:1, hit:93 },
  { id:'bat',       name:'Dusk Bat Swarm',weapon:'fang',     cloak:'#4a3a5a', hp:15, atk:9,  def:0, move:7, range:1, hit:86 },
  { id:'troll',     name:'Bridge Troll',  weapon:'axe',      cloak:'#4a6a5a', hp:46, atk:15, def:5, move:3, range:1, hit:82 },
  { id:'frostimp',  name:'Frost Imp',     weapon:'dagger',   cloak:'#9ad4f2', hp:18, atk:10, def:1, move:6, range:1, hit:89 },
  { id:'revenant',  name:'Tide Revenant', weapon:'trident',  cloak:'#1e5a6a', hp:30, atk:12, def:4, move:4, range:2, hit:87 },
  { id:'cinderimp', name:'Cinder Imp',    weapon:'flask',    cloak:'#c95a2a', hp:19, atk:12, def:1, move:5, range:2, hit:86 },
  { id:'harpy',     name:'Storm Harpy',   weapon:'fan',      cloak:'#8a6ad9', hp:22, atk:12, def:2, move:7, range:1, hit:90 },
  { id:'bellgolem', name:'Bell Golem',    weapon:'hammer',   cloak:'#8a7a3d', hp:52, atk:15, def:9, move:2, range:1, hit:81 },
  { id:'orchardwitch', name:'Orchard Witch', weapon:'staff', cloak:'#7a2e5a', hp:23, atk:13, def:2, move:4, range:2, hit:88 },
  { id:'drowned',   name:'Drowned Knight', weapon:'sword',   cloak:'#2e4a5a', hp:38, atk:13, def:7, move:3, range:1, hit:87 },
  { id:'serpent',   name:'Ember Serpent', weapon:'fang',     cloak:'#d94a2a', hp:26, atk:14, def:3, move:6, range:1, hit:88 },
  { id:'lanternmoth', name:'Lantern Moth', weapon:'orb',    cloak:'#c9a83d', hp:20, atk:12, def:1, move:6, range:2, hit:89 },
  { id:'tidehound', name:'Tide Hound',     weapon:'fang',   cloak:'#2a7a9a', hp:24, atk:13, def:3, move:6, range:1, hit:88 },
  { id:'glasswasp', name:'Glass Wasp',     weapon:'fang',   cloak:'#7ad4c8', hp:17, atk:11, def:0, move:7, range:1, hit:91 },
  { id:'runebinder', name:'Rune Binder',   weapon:'orb',    cloak:'#5a3d9a', hp:24, atk:13, def:3, move:4, range:2, hit:88 },
];

export const BOSSES = [
  { id:'boss1', name:'THE GLOAM KING',   weapon:'sword',  cloak:'#241a3d', hp:95,  atk:17, def:7, move:4, range:1, hit:90, trait:'Summons gloamlings at half health' },
  { id:'boss2', name:'MOTHER OF EMBERS', weapon:'staff',  cloak:'#7a1f14', hp:85,  atk:18, def:5, move:4, range:2, hit:88, trait:'Arrow-rain of fire every 3 rounds' },
  { id:'boss3', name:'THE LAST LANTERN-EATER', weapon:'scythe', cloak:'#101018', hp:120, atk:19, def:8, move:5, range:1, hit:91, trait:'Eats lantern light: shrinks light radius' },
  { id:'boss4', name:'CALDERA WYRM',     weapon:'fang',   cloak:'#8a2410', hp:110, atk:18, def:6, move:4, range:2, hit:89, trait:'Eruption every 3 rounds: ember cracks flare' },
  { id:'boss5', name:'THE DROWNED BELL', weapon:'hammer', cloak:'#16303d', hp:130, atk:19, def:9, move:3, range:2, hit:90, trait:'Tide surge every 3 rounds drowns the ford' },
];

export const ITEMS = [
  { id:'potion',  name:'Ember Potion',   price:40,  desc:'Heal 18 HP',        kind:'heal',   power:18 },
  { id:'elixir',  name:'Moon Elixir',    price:90,  desc:'Heal 34 HP',        kind:'heal',   power:34 },
  { id:'tonic',   name:'Swift Tonic',    price:60,  desc:'+3 move this round',kind:'haste',  power:3 },
  { id:'ward',    name:'Lantern Ward',   price:70,  desc:'Shield 14',         kind:'shield', power:14 },
  { id:'bomb',    name:'Cinder Bomb',    price:80,  desc:'9 dmg, area',       kind:'aoe',    power:9 },
  { id:'oil',     name:'Bright Oil',     price:55,  desc:'+4 ATK this battle',kind:'rally',  power:4 },
  { id:'boots',   name:'Road Boots',     price:120, desc:'+1 move, permanent',kind:'permMove', power:1 },
  { id:'plate',   name:'Dawn Plate',     price:140, desc:'+2 DEF, permanent', kind:'permDef',  power:2 },
  { id:'blade',   name:'Sun Blade',      price:150, desc:'+2 ATK, permanent', kind:'permAtk',  power:2 },
  { id:'heart',   name:'Lantern Heart',  price:130, desc:'+8 max HP, perm.',  kind:'permHp',   power:8 },
  { id:'scope',   name:'Hawk Scope',     price:110, desc:'+8 hit, permanent', kind:'permHit',  power:8 },
  { id:'charm',   name:'Mist Charm',     price:100, desc:'Cleanse + shield 8',kind:'cleanse',  power:8 },
  { id:'flare',   name:'Lantern Flare',  price:65,  desc:'Light radius +1',   kind:'flare',    power:1 },
  { id:'frostbomb', name:'Frost Bomb',   price:85,  desc:'6 dmg area + stun', kind:'frostaoe', power:6 },
  { id:'burnbomb', name:'Ember Flask Bomb', price:85, desc:'7 dmg area + burn', kind:'burnaoe', power:7 },
  { id:'antidote', name:'Antidote Kit',  price:50,  desc:'Cure burn/poison +10 HP', kind:'cure', power:10 },
  { id:'plume',   name:'Phoenix Plume',  price:180, desc:'Revive a fallen hero', kind:'revive', power:30 },
  { id:'lens',    name:'Long Lens',      price:160, desc:'+1 range, permanent', kind:'permRange', power:1 },
  { id:'stardraught', name:'Star Draught', price:75,  desc:'Heal 24 HP',        kind:'heal',   power:24 },
  { id:'aegislantern', name:'Aegis Lantern', price:95, desc:'Shield 22',         kind:'shield', power:22 },
  { id:'venombomb', name:'Venom Bomb',     price:85,  desc:'5 dmg + poison',    kind:'poisonaoe', power:5 },
  { id:'stormtonic', name:'Storm Tonic',   price:85,  desc:'+6 ATK, battle',    kind:'rally',  power:6 },
];

export const EVENTS = [
  { id:'ambush',  name:'AMBUSH!',        desc:'Shades burst from the dark — 3 new enemies!' },
  { id:'arrows',  name:'ARROW RAIN',     desc:'Arrows fall on exposed tiles — 6 damage!' },
  { id:'festival',name:'LANTERN FESTIVAL', desc:'Every lantern flares: heroes heal 8, light grows!' },
  { id:'gate',    name:'THE GATE OPENS', desc:'The shrine gate opens — seize the glowing shrine!' },
  { id:'storm',   name:'GLOAM STORM',    desc:'Darkness thickens: hit chance falls for all!' },
  { id:'bossraid',name:'BOSS RAID',      desc:'A boss crashes the battle with its guard!' },
  { id:'blizzard',name:'BLIZZARD',       desc:'Snow blinds everyone: -10 hit, heroes slowed!' },
  { id:'eruption',name:'ERUPTION',       desc:'Ember cracks flare: exposed units burn!' },
  { id:'tidesurge',name:'TIDE SURGE',    desc:'The ford floods: wading units take 6 damage!' },
  { id:'lanternsurge', name:'LANTERN SURGE', desc:'Lit heroes gain +2 ATK and shield 6!' },
  { id:'bellquake', name:'BELLQUAKE',     desc:'The great bell tolls: exposed units take 4!' },
];

export const MODES = [
  { id:'campaign', name:'Campaign',    desc:'24 maps in order' },
  { id:'skirmish', name:'Skirmish',    desc:'random map, instant' },
  { id:'daily',    name:'Daily Seed',  desc:'same map for all today' },
  { id:'bossrush', name:'Boss Rush',   desc:'5 bosses back to back' },
];

export const DIFFICULTIES = [
  { id:'story',  name:'Story',  enemyHp:0.8,  enemyAtk:-2, ai:'gentle',  desc:'Enemies weaker, AI forgiving' },
  { id:'normal', name:'Normal', enemyHp:1.0,  enemyAtk:0,  ai:'smart',   desc:'Fair fight, AI hunts weak heroes' },
  { id:'legend', name:'Legend', enemyHp:1.3,  enemyAtk:3,  ai:'ruthless',desc:'Enemies stronger, AI focus-fires' },
];

export function classById(id) { return CLASSES.find(c => c.id === id); }
export function enemyById(id) { return ENEMIES.find(c => c.id === id) || BOSSES.find(c => c.id === id); }
export function countAllContent() {
  return {
    classes: CLASSES.length,
    skills: Object.values(SKILLS).reduce((n, s) => n + s.length, 0),
    enemies: ENEMIES.length,
    bosses: BOSSES.length,
    items: ITEMS.length,
    events: EVENTS.length,
    modes: MODES.length,
    difficulties: DIFFICULTIES.length,
  };
}
