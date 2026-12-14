// Lanternfall Tactics — 18 campaign maps. Terrain letters:
// . plain  F forest(+2 DEF, slow)  H hill(+range/+dmg)  W water(blocks)
// = bridge  L lantern(light!)  S shrine(seize/heal)  T fort(+3 DEF)
// R rock(blocks)  ^ spikes(trap)  C chest(loot)  G gate
// Objectives: rout | boss | seize | survive | protect

export const TERRAIN = {
  '.': { name:'Meadow',   move:1, def:0, desc:'Open ground' },
  'F': { name:'Forest',   move:2, def:2, desc:'+2 DEF, slow to cross' },
  'H': { name:'Hill',     move:2, def:1, desc:'High ground: +1 range, +3 dmg' },
  'W': { name:'River',    move:99, def:0, desc:'Impassable water' },
  '=': { name:'Bridge',   move:1, def:0, desc:'Cross the river here' },
  'L': { name:'Lantern',  move:1, def:0, desc:'Light radius 2: +20 hit, +2 dmg' },
  'S': { name:'Shrine',   move:1, def:1, desc:'Seize it / heal 6 a round' },
  'T': { name:'Fort',     move:1, def:3, desc:'+3 DEF stronghold' },
  'R': { name:'Rock',     move:99, def:0, desc:'Blocks movement' },
  '^': { name:'Spikes',   move:1, def:0, desc:'Trap: 5 damage on entry' },
  'C': { name:'Chest',    move:1, def:0, desc:'Step on it: loot coins' },
  'G': { name:'Gate',     move:1, def:1, desc:'The old gate' },
  '~': { name:'Shallow Ford', move:2, def:0, desc:'Wading: slow, -10 hit attacking' },
  'X': { name:'Ember Crack', move:1, def:0, desc:'Entry: 4 dmg + BURN 2 rounds' },
  'P': { name:'High Ledge', move:2, def:2, desc:'Elevation: +15 hit, +2 dmg, +2 DEF' },
};

const M = (name, theme, objective, rows, foes, event, extra = {}) =>
  ({ name, theme, objective, rows, foes, event, ...extra });

export const MAPS = [
  M('1. First Lanterns','dusk','rout',
    ['..F....F...','..F..L...F.','....FF.....','.L....^^.C.','.....FF....','..F.....F..','.C...L...F.','....F......'],
    [['gloamling',8,1],['gloamling',9,3],['raider',8,5],['archer_e',10,2]], 'festival'),
  M('2. Thornwood Ambush','forest','rout',
    ['FF...F..FF.','F..L...F...','..FF..FF.F.','.F....L....','....^^..FF.','FF...FF....','..L....F.C.','.F..FF.....'],
    [['shade',8,2],['shade',9,5],['hexer',10,3],['hound',7,4],['gloamling',9,1]], 'ambush'),
  M('3. River of Bells','river','seize',
    ['....W...F..','..F.W..L...','....W......','....=...S..','.L..=......','....W..^^..','..F.W....C.','....W..F...'],
    [['raider',7,2],['archer_e',9,1],['sniper',10,4],['brute',8,5]], 'gate'),
  M('4. Hill of Arrows','dusk','rout',
    ['..HH....HH.','.HHHH..L...','..HH..FF...','....^^.....','.L.....HH..','..FF..HHHH.','.C....HH...','....F......'],
    [['sniper',9,1],['archer_e',8,5],['lancer_e',7,3],['raider',9,6],['bat',6,2]], 'arrows'),
  M('5. The Sunken Fort','fort','seize',
    ['....TTT....','..F.TST.F..','....T.T....','.L...G...L.','..^^...^^..','..F..L..F..','.C.......C.','....F.F....'],
    [['sentinel',5,3],['knight',4,2],['knight',6,2],['cultist',5,1],['archer_e',8,4]], 'storm'),
  M('6. Ember Crossing','ember','rout',
    ['..F.WW...F.','.L..WW..L..','....==.....','..^^WW^^...','....==..C..','.F..WW.....','....WW..F..','..L.WW.....'],
    [['hound',8,2],['hound',8,5],['pyre',9,3],['raider',7,4],['bat',6,1]], 'arrows'),
  M('7. Spider Lanterns','forest','protect',
    ['F..L....L.F','..FF..FF...','.F......F..','....SS.....','.L..^^..L..','..FF....FF.','....C......','F....L....F'],
    [['spider',8,2],['spider',8,5],['shade',9,3],['hexer',10,4]], 'ambush'),
  M('8. Troll Bridge','river','boss',
    ['....WW.....','..F.WW..L..','....==.....','.L..==..T..','....WW.....','..^^WW^^.C.','....WW.....','..F.WW..F..'],
    [['troll',8,3],['raider',7,2],['archer_e',9,5],['gloamling',7,5]], 'bossraid'),
  M('9. Gloam Storm Vale','storm','survive',
    ['..F....F...','.L..RR..L..','....RR.....','..^^....^^.','....FF.....','.C..L....C.','..F....F...','....FF.....'],
    [['wraith',8,2],['wraith',8,5],['cultist',9,3],['shade',7,4],['bat',9,1]], 'storm', { surviveRounds: 6 }),
  M('10. The Hollow Court','fort','rout',
    ['.TTT...TTT.','.T.......T.','....L.L....','..F..S..F..','....^^^....','.L.......L.','..F..C..F..','....F.F....'],
    [['knight',8,2],['knight',8,5],['duelist',9,3],['priest_e',10,4],['sentinel',7,4]], 'festival'),
  M('11. Mist Reaper Fen','mist','rout',
    ['..W..F..W..','.L.W....W..','...W.FF.W..','....==.....','..F.W..W.F.','....W..W...','.C..W..W.C.','....L......'],
    [['wraith',8,2],['wraith',9,5],['spider',7,3],['hexer',9,1],['bat',8,6]], 'ambush'),
  M('12. Mother of Embers','ember','boss',
    ['..F..L..F..','.HH.....HH.','..HH.FF....','....^^.....','.L..SS..L..','....FF.....','.C......C..','..F..L..F..'],
    [['boss2',8,3],['pyre',9,2],['pyre',9,5],['hound',7,4],['cultist',10,3]], 'arrows'),
  M('13. Lantern Festival','dusk','protect',
    ['.L..L..L...','....FF.....','..F....F...','.L..SS..L..','....^^.....','..F....F.C.','.L..L..L...','....FF.....'],
    [['raider',9,2],['raider',9,5],['hound',8,3],['archer_e',10,4],['bat',8,1]], 'festival'),
  M('14. Gate of Teeth','fort','seize',
    ['....RGR....','..F.R.R.F..','....R.R....','.L...S...L.','..^^...^^..','..F..L..F..','.C.......C.','....F.F....'],
    [['golem',5,2],['sentinel',4,3],['sentinel',6,3],['sniper',9,2],['cultist',9,5]], 'gate'),
  M('15. Arrow Rain Ridge','dusk','survive',
    ['.HHH...HHH.','..HH.L.HH..','....FF.....','.L..^^..L..','....FF.....','..HH...HH..','.C..L....C.','....F.F....'],
    [['sniper',9,1],['sniper',9,6],['archer_e',8,3],['lancer_e',7,4],['bat',8,2]], 'arrows', { surviveRounds: 6 }),
  M('16. The Gloam King','storm','boss',
    ['..F..L..F..','....TTT....','.L..TST..L.','....TGT....','..^^...^^..','..F..L..F..','.C.......C.','....F.F....'],
    [['boss1',8,3],['knight',7,2],['knight',7,5],['priest_e',9,3],['shade',9,5]], 'bossraid'),
  M('17. Hundred Lanterns','dusk','rout',
    ['L.L.L.L.L..','.F.F.F.F...','L.L.L.L.L..','..^^.^^....','L.L.L.L.L..','.F.F.F.F.C.','L.L.L.L.L..','....F......'],
    [['duelist',9,2],['wraith',9,5],['cultist',10,3],['lancer_e',8,4],['hexer',10,6]], 'lanternsurge'),
  M('18. The Last Lantern','night','boss',
    ['..F..L..F..','.HH.TTT.HH.','....TST....','.L..TGT..L.','..^^...^^..','..F.....F..','.C..L....C.','....F.F....'],
    [['boss3',8,3],['wraith',7,2],['wraith',7,5],['duelist',9,4],['priest_e',10,2]], 'storm'),
  M('19. Frostfall Shelf','frost','rout',
    ['..P..F..P..','.F..~~~..F.','..L.~~~.L..','....~~~....','.P..~~~..P.','..F.~~~.F..','.C..~~~..C.','....F..F...'],
    [['frostimp',8,1],['frostimp',9,5],['drowned',8,3],['sniper',10,2],['harpy',7,6],['glasswasp',6,1]], 'blizzard'),
  M('20. Caldera Rim','caldera','boss',
    ['..X..L..X..','.PP.....PP.','..X..FF..X.','....XXX....','.L..X.X..L.','..F..X..F..','.C..XXX..C.','....F..F...'],
    [['boss4',8,3],['cinderimp',9,2],['serpent',7,5],['cinderimp',9,6],['pyre',10,4]], 'eruption'),
  M('21. Tideglass Harbor','tide','seize',
    ['..F.WW..P..','.L..~~..L..','....~~..F..','.P..~~..S..','....~~.....','..F.~~..^^.','.C..~~..C..','....L..F...'],
    [['revenant',8,2],['tidehound',8,5],['drowned',9,3],['lanternmoth',10,1],['harpy',7,6],['raider',9,6]], 'tidesurge'),
  M('22. Orchard of Bells','orchard','protect',
    ['F..L.FF.L.F','..FF....FF.','.F..PP..F..','....SS.....','.L..^^..L..','..FF.PP.FF.','....C..C...','F..L....L.F'],
    [['orchardwitch',8,2],['bellgolem',8,4],['spider',9,6],['shade',9,1],['hexer',10,5],['runebinder',7,3]], 'bellquake'),
  M('23. Skybridge Bastion','sky','survive',
    ['.PP..WW..PP','..P..==..P.','.L...==..L.','..^^.==.^^.','....TTT....','.F..TST..F.','.C.......C.','....L..L...'],
    [['harpy',8,1],['harpy',9,5],['sniper',10,3],['knight',7,4],['duelist',9,6]], 'arrows', { surviveRounds: 7 }),
  M('24. Drowned Bell Throne','tide','boss',
    ['..P..L..P..','.F..~~~..F.','..L.TTT.L..','....TST....','.P..~~~..P.','..F..X..F..','.C..~~~..C.','....F..F...'],
    [['boss5',8,3],['drowned',7,2],['revenant',9,5],['bellgolem',7,6],['priest_e',10,2]], 'tidesurge'),
];

export const THEMES = {
  dusk:   { sky:['#2a1e4f','#7a3a6a','#e8845a'], ground:['#3d5a3a','#2e4a2e'], accent:'#ffd76a' },
  forest: { sky:['#12283d','#1e4a3d','#5a9a6a'], ground:['#2e5a34','#21452a'], accent:'#b8ffb0' },
  river:  { sky:['#1a2a5a','#2a5a8a','#7ab8d9'], ground:['#3a6a4a','#2c543c'], accent:'#b8e2ff' },
  fort:   { sky:['#3d2a1e','#7a5a3a','#d9a85a'], ground:['#6a5a3d','#54462e'], accent:'#ffe2b8' },
  ember:  { sky:['#2a0f14','#7a2418','#e86a3d'], ground:['#4a3226','#38261c'], accent:'#ffb86a' },
  storm:  { sky:['#14142a','#2e2e5a','#5a6ab8'], ground:['#33424a','#27343c'], accent:'#b8c8ff' },
  mist:   { sky:['#1e2e33','#3d5a5e','#8ab8b0'], ground:['#33503e','#27402f'], accent:'#c8fff2' },
  night:  { sky:['#08081a','#141433','#33225e'], ground:['#26384a','#1c2c3a'], accent:'#ffd76a' },
  frost:  { sky:['#1a2e4a','#3d6a9a','#a8d4f2'], ground:['#c8dcea','#aebfd2'], accent:'#ffffff' },
  caldera:{ sky:['#1a0808','#5a1808','#e86a2a'], ground:['#4a2c20','#382016'], accent:'#ffb86a' },
  tide:   { sky:['#0e2a4a','#1e6a8a','#7ad4e8'], ground:['#3d7a5e','#2e6249'], accent:'#b8fff2' },
  orchard:{ sky:['#2a1e3d','#6a3a6a','#f2a8c8'], ground:['#4a7a3d','#3a6330'], accent:'#ffd6e2' },
  sky:    { sky:['#2a3a6a','#5a7ac8','#c8dcff'], ground:['#5a6a8a','#485672'], accent:'#ffffff' },
};

export function mapByIndex(i) { return MAPS[((i % MAPS.length) + MAPS.length) % MAPS.length]; }
export function objectiveText(map) {
  if (map.objective === 'rout') return 'Rout every enemy';
  if (map.objective === 'boss') return 'Defeat the boss';
  if (map.objective === 'seize') return 'Seize the shrine (stand on S)';
  if (map.objective === 'survive') return `Survive ${map.surviveRounds || 6} rounds`;
  if (map.objective === 'protect') return 'Protect the shrine keeper';
  return 'Win the battle';
}
