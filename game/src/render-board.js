// Lanternfall Tactics — painterly backdrop, the grid board, terrain
// objects you can name at a glance (tree, rock, lantern post, shrine,
// fort, bridge, chest, spikes, gate), range overlays and floaters.
import { COLS, ROWS, tileAt, isLit, reachable, attackTiles, selected, heroes, foes } from './engine-combat.js';
import { THEMES } from './data-maps.js';
import { drawUnitFigure, rr, shade } from './render-units.js';

export const BOARD = { x: 20, y: 106, tile: 64 };
export const tileCenter = (x, y) => ({ cx: BOARD.x + x * BOARD.tile + BOARD.tile / 2, cy: BOARD.y + y * BOARD.tile + BOARD.tile / 2 });
function hash(x, y, k = 0) { let n = (x * 374761393 + y * 668265263 + k * 974634) >>> 0; n = (n ^ (n >> 13)) * 1274126177 >>> 0; return ((n ^ (n >> 16)) >>> 0) / 4294967296; }

export function drawBackdrop(ctx, themeKey, t) {
  const th = THEMES[themeKey] || THEMES.dusk;
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, th.sky[0]); g.addColorStop(0.45, th.sky[1]); g.addColorStop(0.78, th.sky[2]); g.addColorStop(1, '#191230');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  // stars
  ctx.fillStyle = 'rgba(255,246,216,0.85)';
  for (let i = 0; i < 90; i++) {
    const x = hash(i, 7) * 1280, y = hash(i, 13) * 300, r = hash(i, 3) * 1.7 + 0.5;
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t / 900 + i));
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon with halo
  const mg = ctx.createRadialGradient(1160, 92, 8, 1160, 92, 110);
  mg.addColorStop(0, 'rgba(255,244,200,0.9)'); mg.addColorStop(0.35, 'rgba(255,230,170,0.28)'); mg.addColorStop(1, 'rgba(255,230,170,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(1160, 92, 110, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(1160, 92, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(220,190,140,0.5)';
  for (const [dx, dy, r] of [[-11,-6,7],[9,10,5],[13,-13,4]]) { ctx.beginPath(); ctx.arc(1160 + dx, 92 + dy, r, 0, 7); ctx.fill(); }
  // layered mountain silhouettes
  const layers = [['rgba(38,28,72,0.75)', 470, 120], ['rgba(28,22,56,0.88)', 560, 95], ['rgba(18,14,40,0.96)', 660, 70]];
  layers.forEach(([color, base, amp], li) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 800); ctx.lineTo(0, base);
    for (let x = 0; x <= 1280; x += 64) ctx.lineTo(x, base - hash(x / 64, li * 9 + 2) * amp);
    ctx.lineTo(1280, 800); ctx.closePath(); ctx.fill();
  });
  // pine silhouettes on the near ridge
  ctx.fillStyle = 'rgba(12,10,30,0.95)';
  for (let i = 0; i < 26; i++) {
    const x = hash(i, 31) * 1280, h = 34 + hash(i, 37) * 46, y = 800;
    ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - h * 0.32, y); ctx.lineTo(x + h * 0.32, y); ctx.closePath(); ctx.fill();
  }
  // drifting mist bands
  for (let i = 0; i < 3; i++) {
    const y = 600 + i * 58, off = Math.sin(t / 2600 + i * 2) * 40;
    const grad = ctx.createLinearGradient(0, y - 22, 0, y + 22);
    grad.addColorStop(0, 'rgba(220,225,255,0)'); grad.addColorStop(0.5, 'rgba(220,225,255,0.13)'); grad.addColorStop(1, 'rgba(220,225,255,0)');
    ctx.fillStyle = grad; ctx.fillRect(off - 60, y - 22, 1400, 44);
  }
  // vignette
  const v = ctx.createRadialGradient(640, 400, 420, 640, 400, 900);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,3,18,0.5)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 800);
}

function drawTree(ctx, cx, cy, s = 1) {
  ctx.fillStyle = 'rgba(10,8,24,0.35)'; ctx.beginPath(); ctx.ellipse(cx, cy + 20 * s, 17 * s, 5 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3d24'; rr(ctx, cx - 3.4 * s, cy - 2 * s, 6.8 * s, 22 * s, 3 * s); ctx.fill();
  const blobs = [[0,-26,19],[-14,-14,14],[14,-14,14],[-7,-34,13],[8,-35,12]];
  for (const [dx, dy, r] of blobs) {
    const g = ctx.createRadialGradient(cx + (dx - 5) * s, cy + (dy - 6) * s, 2, cx + dx * s, cy + dy * s, r * s);
    g.addColorStop(0, '#5fae5a'); g.addColorStop(0.65, '#2e6a3d'); g.addColorStop(1, '#1d4a2a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffd76a';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx + (hash(cx, i) - 0.5) * 30 * s, cy - (12 + hash(i, cy) * 22) * s, 2 * s, 0, 7); ctx.fill(); }
}
function drawRock(ctx, cx, cy) {
  ctx.fillStyle = 'rgba(10,8,24,0.35)'; ctx.beginPath(); ctx.ellipse(cx, cy + 18, 20, 5, 0, 0, 7); ctx.fill();
  const g = ctx.createLinearGradient(cx, cy - 26, cx, cy + 18);
  g.addColorStop(0, '#a8b2c2'); g.addColorStop(1, '#5c6678');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(cx - 21, cy + 17); ctx.lineTo(cx - 15, cy - 8); ctx.lineTo(cx - 4, cy - 24);
  ctx.lineTo(cx + 12, cy - 18); ctx.lineTo(cx + 21, cy + 4); ctx.lineTo(cx + 17, cy + 17); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,48,64,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 4, cy - 24); ctx.lineTo(cx + 1, cy - 2); ctx.lineTo(cx - 8, cy + 12); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.moveTo(cx - 15, cy - 8); ctx.lineTo(cx - 4, cy - 24); ctx.lineTo(cx + 4, cy - 10); ctx.lineTo(cx - 6, cy - 2); ctx.closePath(); ctx.fill();
}
function drawLanternPost(ctx, cx, cy, t) {
  const flicker = 0.9 + Math.sin(t / 160 + cx) * 0.1;
  const g = ctx.createRadialGradient(cx, cy - 22, 2, cx, cy - 22, 52 * flicker);
  g.addColorStop(0, 'rgba(255,233,168,0.85)'); g.addColorStop(0.4, 'rgba(255,196,92,0.32)'); g.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy - 22, 52 * flicker, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2c1c'; rr(ctx, cx - 3, cy - 14, 6, 34, 2); ctx.fill();
  ctx.fillRect(cx - 12, cy + 17, 24, 5);
  ctx.fillStyle = '#2c2114'; rr(ctx, cx - 10, cy - 36, 20, 24, 3); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; rr(ctx, cx - 6.5, cy - 32, 13, 16, 2); ctx.fill();
  ctx.fillStyle = '#fff8e0'; ctx.beginPath(); ctx.ellipse(cx, cy - 24, 3.4, 5.4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.moveTo(cx - 13, cy - 36); ctx.lineTo(cx, cy - 45); ctx.lineTo(cx + 13, cy - 36); ctx.closePath(); ctx.fill();
}
function drawShrine(ctx, cx, cy, t) {
  const pulse = 0.75 + Math.sin(t / 420) * 0.25;
  const g = ctx.createRadialGradient(cx, cy - 14, 2, cx, cy - 14, 46);
  g.addColorStop(0, `rgba(190,255,220,${0.55 * pulse})`); g.addColorStop(1, 'rgba(120,255,190,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy - 14, 46, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a94a8'; rr(ctx, cx - 20, cy + 10, 40, 9, 2); ctx.fill();
  ctx.fillStyle = '#aeb8cc'; rr(ctx, cx - 15, cy + 1, 30, 10, 2); ctx.fill();
  for (const dx of [-13, 13]) { ctx.fillStyle = '#c8d2e4'; rr(ctx, cx + dx - 3.4, cy - 26, 6.8, 28, 2); ctx.fill(); }
  ctx.fillStyle = '#e8b84a';
  ctx.beginPath(); ctx.moveTo(cx - 21, cy - 26); ctx.lineTo(cx, cy - 40); ctx.lineTo(cx + 21, cy - 26); ctx.closePath(); ctx.fill();
  const cg = ctx.createLinearGradient(cx, cy - 24, cx, cy + 2);
  cg.addColorStop(0, '#d8fff0'); cg.addColorStop(1, '#3fae8a');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.moveTo(cx, cy - 24); ctx.lineTo(cx + 7, cy - 10); ctx.lineTo(cx, cy + 1); ctx.lineTo(cx - 7, cy - 10); ctx.closePath(); ctx.fill();
}
function drawFort(ctx, cx, cy) {
  ctx.fillStyle = 'rgba(10,8,24,0.3)'; ctx.beginPath(); ctx.ellipse(cx, cy + 20, 24, 5, 0, 0, 7); ctx.fill();
  const g = ctx.createLinearGradient(cx, cy - 30, cx, cy + 20);
  g.addColorStop(0, '#b8c0d0'); g.addColorStop(1, '#707c92');
  ctx.fillStyle = g; rr(ctx, cx - 24, cy - 22, 48, 42, 3); ctx.fill();
  ctx.fillStyle = '#8a94a8';
  for (let i = 0; i < 4; i++) ctx.fillRect(cx - 24 + i * 13, cy - 31, 8, 10);
  ctx.strokeStyle = 'rgba(50,58,76,0.6)'; ctx.lineWidth = 1.6;
  for (const dy of [-8, 4]) { ctx.beginPath(); ctx.moveTo(cx - 24, cy + dy); ctx.lineTo(cx + 24, cy + dy); ctx.stroke(); }
  ctx.fillStyle = '#3d2c1c'; rr(ctx, cx - 7, cy - 2, 14, 22, 6); ctx.fill();
  ctx.fillStyle = '#d94a6a';
  ctx.beginPath(); ctx.moveTo(cx, cy - 31); ctx.lineTo(cx + 15, cy - 26); ctx.lineTo(cx, cy - 21); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cx, cy - 20); ctx.lineTo(cx, cy - 33); ctx.stroke();
}
function drawChest(ctx, cx, cy, t) {
  const bob = Math.sin(t / 380 + cx) * 1.6;
  ctx.fillStyle = 'rgba(10,8,24,0.35)'; ctx.beginPath(); ctx.ellipse(cx, cy + 16, 18, 4.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a4a26'; rr(ctx, cx - 17, cy - 6 + bob, 34, 21, 3); ctx.fill();
  ctx.fillStyle = '#96602f';
  ctx.beginPath(); ctx.arc(cx, cy - 6 + bob, 17, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b84a'; ctx.fillRect(cx - 3, cy - 20 + bob, 6, 35);
  rr(ctx, cx - 5.5, cy - 8 + bob, 11, 12, 2); ctx.fill();
  ctx.fillStyle = '#5a3d14'; ctx.beginPath(); ctx.arc(cx, cy - 3 + bob, 2.6, 0, 7); ctx.fill();
}
function drawGate(ctx, cx, cy) {
  ctx.fillStyle = '#6a7488';
  rr(ctx, cx - 24, cy - 30, 11, 50, 2); ctx.fill(); rr(ctx, cx + 13, cy - 30, 11, 50, 2); ctx.fill();
  rr(ctx, cx - 26, cy - 38, 52, 11, 2); ctx.fill();
  ctx.strokeStyle = '#2e3444'; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 6, cy - 27); ctx.lineTo(cx + i * 6, cy + 18); ctx.stroke(); }
  ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(cx, cy - 33, 4, 0, 7); ctx.fill();
}

export function drawBoard(ctx, S, t) {
  const th = THEMES[S.map.theme] || THEMES.dusk;
  const { x: bx, y: by, tile } = BOARD;
  // board frame with long shadow
  ctx.fillStyle = 'rgba(8,6,22,0.55)'; rr(ctx, bx - 8, by - 4, COLS * tile + 16, ROWS * tile + 18, 14); ctx.fill();
  ctx.fillStyle = '#241a3d'; rr(ctx, bx - 8, by - 10, COLS * tile + 16, ROWS * tile + 16, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.5)'; ctx.lineWidth = 2;
  rr(ctx, bx - 8, by - 10, COLS * tile + 16, ROWS * tile + 16, 14); ctx.stroke();

  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const px = bx + x * tile, py = by + y * tile, terr = tileAt(S, x, y);
    let base = (x + y) % 2 ? th.ground[0] : th.ground[1];
    if (terr === 'W') base = '#2a6a9a';
    if (terr === 'H') base = (x + y) % 2 ? '#7a7a4a' : '#6a6c40';
    if (terr === 'T' || terr === 'G') base = '#5c5c6e';
    if (terr === 'S') base = '#3d6a5e';
    const g = ctx.createLinearGradient(px, py, px, py + tile);
    g.addColorStop(0, shade(base, 16)); g.addColorStop(1, shade(base, -14));
    ctx.fillStyle = g; ctx.fillRect(px, py, tile, tile);
    // painterly speckle + grass tufts / flowers
    for (let i = 0; i < 5; i++) {
      const gx = px + 6 + hash(x, y, i) * (tile - 12), gy = py + 8 + hash(y, x, i + 9) * (tile - 14);
      if (terr === 'W') {
        ctx.strokeStyle = 'rgba(200,235,255,0.65)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(gx, gy, 5, 0.15, Math.PI - 0.15); ctx.stroke();
      } else if (terr !== 'T' && terr !== 'G') {
        ctx.strokeStyle = 'rgba(140,220,130,0.55)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 2.5, gy - 6); ctx.moveTo(gx + 2, gy); ctx.lineTo(gx + 4, gy - 7); ctx.stroke();
        if (hash(x, y, i + 20) > 0.82) { ctx.fillStyle = ['#ffd6e2','#fff3b0','#c9b8ff'][i % 3]; ctx.beginPath(); ctx.arc(gx + 5, gy - 4, 2.4, 0, 7); ctx.fill(); }
      }
    }
    if (terr === '=') { // bridge planks
      ctx.fillStyle = '#8a5f36'; ctx.fillRect(px + 3, py + 8, tile - 6, tile - 16);
      ctx.strokeStyle = 'rgba(60,38,18,0.8)'; ctx.lineWidth = 2;
      for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(px + 3 + i * (tile - 6) / 5, py + 8); ctx.lineTo(px + 3 + i * (tile - 6) / 5, py + tile - 8); ctx.stroke(); }
      ctx.fillStyle = '#6a4526'; ctx.fillRect(px + 3, py + 5, tile - 6, 5); ctx.fillRect(px + 3, py + tile - 10, tile - 6, 5);
    }
    if (terr === 'H') { // hill contour rings
      ctx.strokeStyle = 'rgba(255,240,190,0.5)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(px + tile / 2, py + tile / 2 + 6, 24, 13, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(px + tile / 2, py + tile / 2 + 4, 14, 7.5, 0, 0, 7); ctx.stroke();
    }
    // lantern light wash / darkness
    if (isLit(S, x, y)) {
      const lg = ctx.createRadialGradient(px + tile / 2, py + tile / 2, 4, px + tile / 2, py + tile / 2, tile * 0.72);
      lg.addColorStop(0, 'rgba(255,224,150,0.34)'); lg.addColorStop(1, 'rgba(255,200,90,0.05)');
      ctx.fillStyle = lg; ctx.fillRect(px, py, tile, tile);
    } else {
      ctx.fillStyle = 'rgba(16,12,44,0.34)'; ctx.fillRect(px, py, tile, tile);
    }
    ctx.strokeStyle = 'rgba(240,240,255,0.13)'; ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, tile - 1, tile - 1);
  }

  // move / attack overlays for the selected hero (never hide the board)
  const sel = selected(S);
  if (sel && sel.side === 'hero' && !sel.acted && S.phase === 'player') {
    if (!sel.moved) {
      for (const t2 of reachable(S, sel).values()) {
        if (t2.x === sel.x && t2.y === sel.y) continue;
        const px = bx + t2.x * tile, py = by + t2.y * tile;
        ctx.fillStyle = 'rgba(74,160,255,0.34)'; rr(ctx, px + 3, py + 3, tile - 6, tile - 6, 9); ctx.fill();
        ctx.strokeStyle = 'rgba(160,210,255,0.9)'; ctx.lineWidth = 2; rr(ctx, px + 3, py + 3, tile - 6, tile - 6, 9); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(px + tile / 2, py + tile / 2, 3.4, 0, 7); ctx.fill();
      }
    }
    for (const t2 of attackTiles(S, sel)) {
      const foe = foes(S).find(u => u.x === t2.x && u.y === t2.y);
      if (!foe) continue;
      const px = bx + t2.x * tile, py = by + t2.y * tile;
      ctx.fillStyle = 'rgba(255,74,58,0.3)'; rr(ctx, px + 3, py + 3, tile - 6, tile - 6, 9); ctx.fill();
      ctx.strokeStyle = '#ff6a55'; ctx.lineWidth = 2.6; rr(ctx, px + 3, py + 3, tile - 6, tile - 6, 9); ctx.stroke();
    }
  }
  // cursor
  const cur = S.cursor;
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
  rr(ctx, bx + cur.x * tile + 2, by + cur.y * tile + 2, tile - 4, tile - 4, 10); ctx.stroke();

  // terrain objects (behind units on the same tile row order)
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const { cx, cy } = tileCenter(x, y), terr = tileAt(S, x, y);
    if (terr === 'F') drawTree(ctx, cx, cy + 8);
    else if (terr === 'R') drawRock(ctx, cx, cy + 4);
    else if (terr === 'L') drawLanternPost(ctx, cx, cy + 14, t);
    else if (terr === 'S') drawShrine(ctx, cx, cy + 8, t);
    else if (terr === 'T') drawFort(ctx, cx, cy + 4);
    else if (terr === 'C') drawChest(ctx, cx, cy + 6, t);
    else if (terr === 'G') drawGate(ctx, cx, cy + 8);
    else if (terr === '^') {
      ctx.fillStyle = '#c8d2e4';
      for (const dx of [-16, -5, 6, 16]) {
        ctx.beginPath(); ctx.moveTo(cx + dx - 5, cy + 16); ctx.lineTo(cx + dx, cy - 4); ctx.lineTo(cx + dx + 5, cy + 16); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(226,84,62,0.85)'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('TRAP', cx, cy + 27);
    }
  }
  // units, back rows first; selected ring under the figure
  const sorted = [...S.units].filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    const { cx, cy } = tileCenter(u.x, u.y);
    const ring = u.side === 'hero' ? '#57d977' : u.side === 'keeper' ? '#ffd76a' : '#e2543e';
    ctx.strokeStyle = ring; ctx.lineWidth = u.uid === S.selectedId ? 4 : 2.4;
    ctx.beginPath(); ctx.ellipse(cx, cy + 22, u.boss ? 27 : 21, 8, 0, 0, 7); ctx.stroke();
    if (u.uid === S.selectedId) {
      ctx.strokeStyle = 'rgba(255,233,168,0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy + 22, 26 + Math.sin(t / 180) * 2.5, 10, 0, 0, 7); ctx.stroke();
    }
    const bob = u.side === 'hero' && !u.acted && S.phase === 'player' ? Math.sin(t / 320 + u.uid * 2) * 1.8 : 0;
    drawUnitFigure(ctx, u, cx, cy + 22 + bob, u.boss ? 1.18 : 0.98);
    if (u.boss) {
      ctx.fillStyle = '#ff8a7a'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('★ BOSS', cx, cy + 40);
    }
  }
  // floaters
  ctx.textAlign = 'center';
  for (const f of S.floaters) {
    const { cx, cy } = tileCenter(f.x, f.y);
    ctx.globalAlpha = Math.max(0, 1 - f.t / 90);
    ctx.font = 'bold 17px system-ui';
    ctx.strokeStyle = 'rgba(10,8,24,0.9)'; ctx.lineWidth = 4;
    ctx.strokeText(f.text, cx, cy - 34 - f.t * 0.55);
    ctx.fillStyle = f.color; ctx.fillText(f.text, cx, cy - 34 - f.t * 0.55);
    ctx.globalAlpha = 1;
  }
  // event banner across the board top
  if (S.eventBanner) {
    const ev = S.eventBanner, w = 560, x0 = bx + (COLS * tile - w) / 2, y0 = by + ROWS * tile - 70;
    ctx.fillStyle = 'rgba(24,12,36,0.92)'; rr(ctx, x0, y0, w, 58, 12); ctx.fill();
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.6; rr(ctx, x0, y0, w, 58, 12); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 24px system-ui';
    ctx.fillText(`⚡ EVENT: ${ev.name}`, bx + COLS * tile / 2, y0 + 26);
    ctx.fillStyle = '#f2ead8'; ctx.font = '14px system-ui';
    ctx.fillText(ev.desc, bx + COLS * tile / 2, y0 + 47);
  }
  void heroes;
}
