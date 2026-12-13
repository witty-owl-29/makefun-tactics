// Lanternfall Tactics — unit figures. Every class/enemy is a readable
// little person: face, cloak in team colour, and a distinct weapon
// silhouette (sword, bow, staff, spear, shield, hammer, crossbow,
// dagger, orb, banner, scythe, axe, fangs) — never a plain cone.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export { rr };

function drawWeapon(ctx, weapon, x, y, s, trim, facing) {
  ctx.save(); ctx.translate(x, y); ctx.scale(facing * s, s);
  ctx.lineCap = 'round';
  const steel = '#dfe8f2', wood = '#8a5a33', gold = trim || '#ffd76a';
  if (weapon === 'sword') {
    ctx.strokeStyle = steel; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -17); ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(4, 3); ctx.stroke();
  } else if (weapon === 'bow') {
    ctx.strokeStyle = wood; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(2, -6, 13, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(6, -18); ctx.lineTo(6, 6); ctx.stroke();
    ctx.strokeStyle = steel; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(11, -6); ctx.stroke();
  } else if (weapon === 'staff') {
    ctx.strokeStyle = wood; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(4, -20); ctx.stroke();
    const g = ctx.createRadialGradient(5, -23, 1, 5, -23, 8);
    g.addColorStop(0, '#fff6d8'); g.addColorStop(0.5, gold); g.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(5, -23, 8, 0, 7); ctx.fill();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(5, -23, 3.4, 0, 7); ctx.fill();
  } else if (weapon === 'spear') {
    ctx.strokeStyle = wood; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-4, 9); ctx.lineTo(9, -19); ctx.stroke();
    ctx.fillStyle = steel;
    ctx.beginPath(); ctx.moveTo(9, -25); ctx.lineTo(13, -15); ctx.lineTo(6, -16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = gold; ctx.fillRect(4, -15, 6, 3);
  } else if (weapon === 'shield') {
    ctx.fillStyle = '#a8b8c8'; ctx.strokeStyle = gold; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(13, -13); ctx.lineTo(13, 2);
    ctx.quadraticCurveTo(13, 12, 6, 16); ctx.quadraticCurveTo(-1, 12, -1, 2);
    ctx.lineTo(-1, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(6, -2, 3.6, 0, 7); ctx.fill();
  } else if (weapon === 'hammer') {
    ctx.strokeStyle = wood; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(8, -13); ctx.stroke();
    ctx.fillStyle = '#9aa8b8'; rr(ctx, 0, -22, 17, 10, 2); ctx.fill();
    ctx.fillStyle = gold; ctx.fillRect(6, -22, 4, 10);
  } else if (weapon === 'crossbow') {
    ctx.strokeStyle = wood; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(12, -4); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, -4, 9, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = steel; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(2, -4); ctx.lineTo(15, -4); ctx.stroke();
  } else if (weapon === 'dagger') {
    ctx.strokeStyle = steel; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -9); ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(3, 2); ctx.stroke();
  } else if (weapon === 'orb') {
    const g = ctx.createRadialGradient(6, -12, 1, 6, -12, 10);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, gold); g.addColorStop(1, 'rgba(160,140,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(6, -12, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4efff'; ctx.beginPath(); ctx.arc(6, -12, 4.6, 0, 7); ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(6, -12, 7.5, 0.4, 2.6); ctx.stroke();
  } else if (weapon === 'banner') {
    ctx.strokeStyle = wood; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(2, -26); ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.moveTo(2, -26); ctx.lineTo(19, -21); ctx.lineTo(2, -15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(8, -20.5, 2.6, 0, 7); ctx.fill();
  } else if (weapon === 'scythe') {
    ctx.strokeStyle = wood; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-2, 10); ctx.lineTo(6, -20); ctx.stroke();
    ctx.strokeStyle = steel; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(12, -19, 11, 2.6, 4.6); ctx.stroke();
  } else if (weapon === 'axe') {
    ctx.strokeStyle = wood; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(7, -15); ctx.stroke();
    ctx.fillStyle = steel;
    ctx.beginPath(); ctx.moveTo(7, -20); ctx.quadraticCurveTo(19, -16, 17, -5);
    ctx.quadraticCurveTo(11, -9, 7, -8); ctx.closePath(); ctx.fill();
  } else if (weapon === 'trident') {
    ctx.strokeStyle = '#2a7a8a'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-2, 10); ctx.lineTo(8, -14); ctx.stroke();
    ctx.strokeStyle = steel; ctx.lineWidth = 2.6;
    for (const dx of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(8 + dx * 0.7, -14); ctx.lineTo(10 + dx, -24); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(3, -15); ctx.lineTo(14, -15); ctx.stroke();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(8, -11, 2.6, 0, 7); ctx.fill();
  } else if (weapon === 'rapier') {
    ctx.strokeStyle = '#cfeaff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(17, -13); ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(1, -1, 5, -0.6, 2.4); ctx.stroke();
    ctx.fillStyle = '#b8e2ff'; ctx.beginPath(); ctx.arc(17, -13, 2.2, 0, 7); ctx.fill();
  } else if (weapon === 'flask') {
    ctx.strokeStyle = wood; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(7, -8); ctx.stroke();
    const fg = ctx.createRadialGradient(10, -14, 1, 10, -14, 9);
    fg.addColorStop(0, '#d8ffb0'); fg.addColorStop(0.6, '#6ac83d'); fg.addColorStop(1, 'rgba(80,180,40,0.15)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(10, -13, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#3d6a24'; ctx.fillRect(7.5, -24, 5, 5);
    ctx.fillStyle = '#ffb86a'; ctx.beginPath(); ctx.arc(7, -16, 2, 0, 7); ctx.arc(13, -10, 1.6, 0, 7); ctx.fill();
  } else if (weapon === 'fan') {
    ctx.fillStyle = gold; ctx.strokeStyle = '#8a6a1a'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 2);
    ctx.arc(0, 2, 17, -2.5, -0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a6a1a';
    for (const a of [-2.3, -1.9, -1.5, -1.1]) { ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(Math.cos(a) * 17, 2 + Math.sin(a) * 17); ctx.stroke(); }
    ctx.fillStyle = '#7a3dd9'; ctx.beginPath(); ctx.arc(6, -9, 2.6, 0, 7); ctx.fill();
  } else if (weapon === 'fang') {
    ctx.fillStyle = '#f2ead8';
    for (const dx of [2, 8]) {
      ctx.beginPath(); ctx.moveTo(dx, -8); ctx.lineTo(dx + 3, -8); ctx.lineTo(dx + 1.5, -1); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

// Draw one unit centred at (cx, cyFeet). s = scale (1 ≈ 56px tall).
export function drawUnitFigure(ctx, u, cx, cyFeet, s = 1, opts = {}) {
  const hero = u.side === 'hero', keeper = u.side === 'keeper';
  const facing = hero || keeper ? 1 : -1;
  ctx.save();
  ctx.translate(cx, cyFeet); ctx.scale(s, s);
  if (u.acted && hero) ctx.globalAlpha = 0.55;
  // soft shadow
  ctx.fillStyle = 'rgba(10,8,24,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 1, 17, 5, 0, 0, 7); ctx.fill();
  // boss silhouettes: wyrm wings, drowned bell, ember crown of flame
  if (u.enemyId === 'boss4') {
    ctx.fillStyle = 'rgba(122,32,16,0.92)';
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(d * 8, -36);
      ctx.quadraticCurveTo(d * 30, -58, d * 34, -34);
      ctx.quadraticCurveTo(d * 24, -40, d * 26, -24);
      ctx.quadraticCurveTo(d * 16, -30, d * 10, -20);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffb86a';
    ctx.beginPath(); ctx.moveTo(-4, -56); ctx.quadraticCurveTo(0, -70, 4, -56); ctx.quadraticCurveTo(0, -60, -4, -56); ctx.fill();
  } else if (u.enemyId === 'boss5') {
    ctx.strokeStyle = 'rgba(140,220,240,0.8)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -34, 24, 0, 7); ctx.stroke();
    ctx.fillStyle = '#c8a84a';
    ctx.beginPath(); ctx.moveTo(-9, -62); ctx.quadraticCurveTo(0, -74, 9, -62);
    ctx.lineTo(11, -52); ctx.lineTo(-11, -52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6a24'; ctx.beginPath(); ctx.arc(0, -49, 3.4, 0, 7); ctx.fill();
  } else if (u.boss) {
    const aura = ctx.createRadialGradient(0, -32, 4, 0, -32, 34);
    aura.addColorStop(0, 'rgba(255,90,70,0.28)'); aura.addColorStop(1, 'rgba(255,90,70,0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -32, 34, 0, 7); ctx.fill();
  }
  // cloak / robe body with gradient
  const g = ctx.createLinearGradient(0, -44, 0, 0);
  g.addColorStop(0, u.cloak); g.addColorStop(1, shade(u.cloak, -42));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-15, -26, -8, -38);
  ctx.quadraticCurveTo(0, -44, 8, -38); ctx.quadraticCurveTo(15, -26, 13, 0);
  ctx.quadraticCurveTo(0, 4, -13, 0); ctx.closePath(); ctx.fill();
  // trim sash + belt
  ctx.strokeStyle = u.trim || '#ffd76a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-9, -30); ctx.quadraticCurveTo(0, -25, 9, -30); ctx.stroke();
  ctx.fillStyle = 'rgba(30,20,14,0.85)'; ctx.fillRect(-10, -17, 20, 4.4);
  ctx.fillStyle = u.trim || '#ffd76a'; ctx.fillRect(-2.4, -17, 4.8, 4.4);
  // arm toward weapon
  ctx.strokeStyle = shade(u.cloak, -18); ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(facing * 6, -32); ctx.lineTo(facing * 14, -22); ctx.stroke();
  // head + face
  const skin = keeper ? '#f2c89a' : hero ? '#f6cf9f' : '#b8c4b0';
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -46, 9.5, 0, 7); ctx.fill();
  // hood / hair / horns
  if (u.boss) {
    ctx.fillStyle = '#1a1428';
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(d * 7, -52); ctx.quadraticCurveTo(d * 17, -62, d * 13, -70);
      ctx.quadraticCurveTo(d * 8, -62, d * 4, -55); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.moveTo(-8, -53); ctx.lineTo(-5, -60); ctx.lineTo(-2, -54); ctx.lineTo(1, -61);
    ctx.lineTo(4, -54); ctx.lineTo(7, -60); ctx.lineTo(9, -52); ctx.closePath(); ctx.fill();
  } else if (!hero && !keeper) {
    ctx.fillStyle = shade(u.cloak, -25);
    ctx.beginPath(); ctx.arc(0, -49, 10, Math.PI, 0); ctx.quadraticCurveTo(10, -40, 6, -42);
    ctx.quadraticCurveTo(0, -46, -6, -42); ctx.quadraticCurveTo(-10, -40, -10, -49); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = shade(u.cloak, 22);
    ctx.beginPath(); ctx.arc(0, -49.5, 10, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath(); ctx.fill();
    ctx.fillStyle = u.trim || '#ffd76a';
    ctx.beginPath(); ctx.arc(0, -55, 2.6, 0, 7); ctx.fill();
  }
  // eyes (glowing for enemies/boss)
  ctx.fillStyle = hero || keeper ? '#26202e' : '#ff5a4a';
  ctx.beginPath(); ctx.arc(-3.4, -46, 1.5, 0, 7); ctx.arc(3.4, -46, 1.5, 0, 7); ctx.fill();
  if (hero || keeper) {
    ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, -42.5, 3, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  // weapon in hand
  drawWeapon(ctx, u.weapon, facing * 14, -22, 1, u.trim, facing);
  // lantern in the other hand for light-bearers
  if (u.classId === 'warden' || keeper) {
    const lx = -facing * 16, ly = -24;
    const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 17);
    lg.addColorStop(0, 'rgba(255,230,160,0.95)'); lg.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 17, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2c1c'; rr(ctx, lx - 4.5, ly - 6, 9, 12, 2); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; rr(ctx, lx - 2.8, ly - 4, 5.6, 8, 1.5); ctx.fill();
  }
  if (u.flash > 0) {
    ctx.globalAlpha = Math.min(0.75, u.flash);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -30, 16, 30, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (opts.hpBar !== false) drawHpBar(ctx, u, cx, cyFeet - 62 * s, 44 * s);
}
export function drawHpBar(ctx, u, cx, y, w) {
  const pct = Math.max(0, u.hp / u.maxHp);
  ctx.fillStyle = 'rgba(12,10,24,0.85)'; rr(ctx, cx - w / 2 - 1.5, y - 1.5, w + 3, 11, 5); ctx.fill();
  ctx.fillStyle = u.side === 'hero' ? '#57d977' : u.side === 'keeper' ? '#ffd76a' : '#e2543e';
  if (pct > 0) { rr(ctx, cx - w / 2, y, Math.max(5, w * pct), 8, 4); ctx.fill(); }
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10.5px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${u.hp}`, cx, y + 3.2);
  // status chips in a row above the bar: shield / burn / poison / stun
  const chips = [];
  if (u.shield > 0) chips.push([`⛨${u.shield}`, '#8ad4ff']);
  if (u.burn > 0) chips.push([`🔥${u.burn}`, '#ffb86a']);
  if (u.poison > 0) chips.push([`☠${u.poison}`, '#8aff6a']);
  if (u.stun > 0) chips.push(['✦STUN', '#c9b8ff']);
  ctx.font = 'bold 10.5px system-ui, sans-serif';
  const widths = chips.map(([label]) => ctx.measureText(label).width + 9);
  let chipX = cx - widths.reduce((n, v) => n + v, 0) / 2;
  chips.forEach(([label, color], i) => {
    ctx.fillStyle = 'rgba(12,10,24,0.88)'; rr(ctx, chipX, y - 18, widths[i], 13, 6); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.2; rr(ctx, chipX, y - 18, widths[i], 13, 6); ctx.stroke();
    ctx.fillStyle = color; ctx.fillText(label, chipX + widths[i] / 2, y - 11.2);
    chipX += widths[i] + 2;
  });
}
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
