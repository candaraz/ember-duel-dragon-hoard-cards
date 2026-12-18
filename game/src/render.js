// Ember Duel renderer: lava stone table, Pyraxis the ember wyrm, the knight,
// giant readable element cards, HP bars, telegraph panel and all screens.

import { ELEMENTS } from "./cards.js";
import { KNIGHT_MAX_HP, WYRM_MAX_HP, duelScore } from "./duel.js";
import { drawFx, shakeOffset } from "./fx.js";

export const VIEW_W = 1280;
export const VIEW_H = 800;

export function handCardRect(index, count) {
  const w = 168, h = 236, gap = 12;
  const total = count * w + (count - 1) * gap;
  const x = (VIEW_W - total) / 2 - 40;
  return { x: x + index * (w + gap), y: 548, w, h };
}
export const END_TURN_RECT = { x: 1128, y: 566, w: 128, h: 128 };
export const START_RECT = { x: 470, y: 618, w: 340, h: 84 };
export const AGAIN_RECT = { x: 470, y: 600, w: 340, h: 80 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 900) + " " + size + "px Georgia, 'Times New Roman', serif";
  ctx.textAlign = align || "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function outlinedText(ctx, str, x, y, size, color, align) {
  ctx.font = "900 " + size + "px Georgia, 'Times New Roman', serif";
  ctx.textAlign = align || "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(4, size / 7);
  ctx.strokeStyle = "rgba(24,7,2,0.92)";
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// Each element is a shape first and a colour second: flame, droplet, diamond, swirl.
export function drawElementShape(ctx, element, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (element === "flame") {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.75, -size * 0.25, size * 0.62, size * 0.45, size * 0.3, size * 0.78);
    ctx.bezierCurveTo(size * 0.1, size * 0.98, -size * 0.35, size * 0.98, -size * 0.52, size * 0.62);
    ctx.bezierCurveTo(-size * 0.78, size * 0.1, -size * 0.3, -size * 0.3, -size * 0.12, -size * 0.55);
    ctx.bezierCurveTo(-size * 0.02, -size * 0.32, size * 0.1, -size * 0.28, size * 0.16, -size * 0.5);
    ctx.closePath();
    ctx.fill();
  } else if (element === "tide") {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.62, -size * 0.1, size * 0.72, size * 0.3, size * 0.72, size * 0.48);
    ctx.bezierCurveTo(size * 0.72, size * 0.9, size * 0.38, size * 1.02, 0, size * 1.02);
    ctx.bezierCurveTo(-size * 0.38, size * 1.02, -size * 0.72, size * 0.9, -size * 0.72, size * 0.48);
    ctx.bezierCurveTo(-size * 0.72, size * 0.3, -size * 0.62, -size * 0.1, 0, -size);
    ctx.fill();
  } else if (element === "stone") {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.78, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.78, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.78, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.lineWidth = size * 0.3;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const start = i * (Math.PI * 2 / 3);
      ctx.arc(0, 0, size * 0.62, start, start + Math.PI * 1.05);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCaveTable(ctx, now) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, "#2a0f06");
  bg.addColorStop(0.45, "#451a08");
  bg.addColorStop(1, "#1c0803");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // stalactites
  ctx.fillStyle = "#200b04";
  for (let i = 0; i < 14; i++) {
    const x = i * 98 + 20;
    const len = 44 + ((i * 53) % 70);
    ctx.beginPath();
    ctx.moveTo(x - 34, 0);
    ctx.lineTo(x + 34, 0);
    ctx.lineTo(x, len);
    ctx.closePath();
    ctx.fill();
  }
  // lava glow cracks on the floor
  ctx.strokeStyle = "rgba(255,110,26,0.55)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    let x = 60 + i * 180, y = 742 + (i % 3) * 16;
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) { x += 34; y += (s % 2 ? -9 : 9); ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // the great stone duelling table
  const table = ctx.createRadialGradient(640, 420, 80, 640, 440, 620);
  table.addColorStop(0, "#6b3a1e");
  table.addColorStop(0.65, "#4a2410");
  table.addColorStop(1, "#2c1307");
  ctx.fillStyle = table;
  ctx.beginPath();
  ctx.ellipse(640, 448, 600, 252, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#a86a34";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,176,58,0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 448, 520, 205, 0, 0, Math.PI * 2);
  ctx.stroke();
  // gold hoard piles in the corners
  drawHoardPile(ctx, 92, 486, 1);
  drawHoardPile(ctx, 1188, 486, 1);
  // element rune circle burned into the table centre
  ctx.save();
  ctx.translate(610, 416);
  ctx.scale(1, 0.52);
  ctx.strokeStyle = "rgba(255,176,58,0.5)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 178, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,122,38,0.35)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 146, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ["flame", "tide", "stone", "gale"].forEach((key, i) => {
    const angle = i * Math.PI / 2 + Math.PI / 4;
    drawElementShape(ctx, key, 610 + Math.cos(angle) * 178, 416 + Math.sin(angle) * 92, 17, ELEMENTS[key].color);
  });
  // scattered hoard coins across the stone
  for (let i = 0; i < 26; i++) {
    const cx = 180 + ((i * 197) % 920);
    const cy = 300 + ((i * 131) % 210);
    ctx.fillStyle = i % 2 ? "rgba(247,201,72,0.85)" : "rgba(232,169,28,0.85)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 10, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // drifting embers
  ctx.fillStyle = "rgba(255,176,58,0.8)";
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + now * 0.012 * (1 + (i % 5))) % VIEW_W;
    const y = VIEW_H - ((i * 211 + now * 0.03 * (1 + (i % 4))) % VIEW_H);
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(now / 700 + i));
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHoardPile(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 7 - row * 2; i++) {
      const cx = -54 + i * 18 + row * 18;
      const cy = -row * 11;
      ctx.fillStyle = row % 2 ? "#f7c948" : "#e8a91c";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 13, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#9a6a08";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  const gems = ["#ff4d6d", "#22b8e6", "#3fd96b", "#b98cff"];
  gems.forEach((g, i) => {
    ctx.fillStyle = g;
    const gx = -40 + i * 27, gy = -30 - (i % 2) * 8;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 9);
    ctx.lineTo(gx + 7, gy);
    ctx.lineTo(gx, gy + 9);
    ctx.lineTo(gx - 7, gy);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}

// Pyraxis the ember wyrm, drawn from shapes: wings, horns, glowing eye, jaw.
export function drawWyrm(ctx, x, y, scale, now, breathElement) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.sin(now / 620) * 5;
  ctx.translate(0, bob);
  // wings
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#7a1e08";
    ctx.beginPath();
    ctx.moveTo(side * 30, -20);
    ctx.quadraticCurveTo(side * 190, -150, side * 300, -118);
    ctx.quadraticCurveTo(side * 215, -72, side * 238, -18);
    ctx.quadraticCurveTo(side * 160, -44, side * 150, 26);
    ctx.quadraticCurveTo(side * 80, -6, side * 44, 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c1440e";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,150,60,0.5)";
    ctx.lineWidth = 2.4;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * 36, -14);
      ctx.quadraticCurveTo(side * (90 + i * 46), -70 - i * 16, side * (120 + i * 56), -104 + i * 22);
      ctx.stroke();
    }
  }
  // neck and chest
  const body = ctx.createLinearGradient(0, -90, 0, 170);
  body.addColorStop(0, "#b83a10");
  body.addColorStop(1, "#6e1c06");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-58, 168);
  ctx.quadraticCurveTo(-72, 30, -34, -52);
  ctx.lineTo(34, -52);
  ctx.quadraticCurveTo(72, 30, 58, 168);
  ctx.closePath();
  ctx.fill();
  // pale belly panel with scale arcs
  ctx.fillStyle = "#e8a15c";
  ctx.beginPath();
  ctx.moveTo(-34, 168);
  ctx.quadraticCurveTo(-40, 40, -20, -44);
  ctx.lineTo(20, -44);
  ctx.quadraticCurveTo(40, 40, 34, 168);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(122,30,8,0.65)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(0, -18 + i * 27, 30 - Math.abs(i - 3) * 2, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
  }
  // forelegs gripping the table, claws out
  for (const side of [-1, 1]) {
    ctx.strokeStyle = "#8f2a0a";
    ctx.lineWidth = 21;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(side * 46, 66);
    ctx.quadraticCurveTo(side * 104, 108, side * 118, 158);
    ctx.stroke();
    ctx.fillStyle = "#f3e2c2";
    for (let c = 0; c < 3; c++) {
      const cx = side * (104 + c * 15);
      ctx.beginPath();
      ctx.moveTo(cx - 6, 166);
      ctx.lineTo(cx + 6, 166);
      ctx.lineTo(cx + side * 3, 188);
      ctx.closePath();
      ctx.fill();
    }
  }
  // tail curling around the hoard, spade tip tucked low
  ctx.strokeStyle = "#8f2a0a";
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(52, 162);
  ctx.quadraticCurveTo(176, 198, 232, 168);
  ctx.stroke();
  ctx.fillStyle = "#c1440e";
  ctx.beginPath();
  ctx.moveTo(232, 168);
  ctx.lineTo(264, 150);
  ctx.lineTo(256, 184);
  ctx.closePath();
  ctx.fill();
  // head
  ctx.fillStyle = "#c1440e";
  ctx.beginPath();
  ctx.moveTo(-52, -118);
  ctx.quadraticCurveTo(-58, -168, -8, -178);
  ctx.quadraticCurveTo(58, -182, 86, -140);
  ctx.quadraticCurveTo(118, -122, 112, -98);
  ctx.quadraticCurveTo(70, -84, 30, -88);
  ctx.quadraticCurveTo(-34, -84, -52, -118);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#7a1e08";
  ctx.lineWidth = 3.4;
  ctx.stroke();
  // horns
  ctx.fillStyle = "#f3e2c2";
  for (const [hx, hy, tilt] of [[-38, -168, -0.5], [22, -178, 0.24]]) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.quadraticCurveTo(-4, -52, 14, -78);
    ctx.quadraticCurveTo(12, -34, 12, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // jaw and teeth
  ctx.fillStyle = "#8f2a0a";
  ctx.beginPath();
  ctx.moveTo(-6, -88);
  ctx.quadraticCurveTo(58, -76, 106, -92);
  ctx.quadraticCurveTo(96, -58, 44, -56);
  ctx.quadraticCurveTo(2, -58, -6, -88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff3d6";
  for (let i = 0; i < 5; i++) {
    const tx = 18 + i * 19;
    ctx.beginPath();
    ctx.moveTo(tx, -90);
    ctx.lineTo(tx + 8, -90);
    ctx.lineTo(tx + 4, -72);
    ctx.closePath();
    ctx.fill();
  }
  // glowing eye and brow
  ctx.fillStyle = "#ffd23a";
  ctx.beginPath();
  ctx.arc(28, -136, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1c0803";
  ctx.beginPath();
  ctx.ellipse(30, -136, 3.4, 8.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5e1804";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(2, -156);
  ctx.lineTo(54, -146);
  ctx.stroke();
  // nostril smoke and breath glow in the telegraphed element's colour
  if (breathElement) {
    const el = ELEMENTS[breathElement];
    const pulse = 0.55 + 0.3 * Math.sin(now / 180);
    const glow = ctx.createRadialGradient(112, -84, 4, 112, -84, 74);
    glow.addColorStop(0, el.color);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = pulse;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(112, -84, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    drawElementShape(ctx, breathElement, 128, -84, 26, el.color);
  }
  ctx.restore();
}

// The knight of the hoard: plumed helmet, shield and raised sword.
export function drawKnight(ctx, x, y, scale, now) {
  ctx.save();
  ctx.translate(x, y + Math.sin(now / 500) * 3);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#31517d";
  ctx.beginPath();
  ctx.moveTo(-26, 86);
  ctx.quadraticCurveTo(-34, 10, -12, -22);
  ctx.lineTo(18, -22);
  ctx.quadraticCurveTo(34, 16, 28, 86);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c8d6e8";
  ctx.beginPath();
  ctx.arc(2, -46, 27, Math.PI, 0);
  ctx.lineTo(29, -18);
  ctx.lineTo(-25, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#20344f";
  ctx.fillRect(-19, -44, 42, 7);
  ctx.strokeStyle = "#ff5a26";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4, -72);
  ctx.quadraticCurveTo(-34, -92, -52, -70);
  ctx.stroke();
  // shield
  ctx.fillStyle = "#8f1d05";
  ctx.beginPath();
  ctx.moveTo(-58, -6);
  ctx.lineTo(-14, -6);
  ctx.quadraticCurveTo(-14, 44, -36, 68);
  ctx.quadraticCurveTo(-58, 44, -58, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#f7c948";
  ctx.lineWidth = 4;
  ctx.stroke();
  drawElementShape(ctx, "flame", -36, 26, 17, "#ffb03a");
  // sword raised toward the wyrm
  ctx.strokeStyle = "#e8f2ff";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(30, 6);
  ctx.lineTo(84, -58);
  ctx.stroke();
  ctx.strokeStyle = "#f7c948";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(20, -4);
  ctx.lineTo(42, 14);
  ctx.stroke();
  ctx.restore();
}

function drawHpBar(ctx, x, y, w, h, hp, max, label, colorA, colorB) {
  ctx.fillStyle = "rgba(18,6,2,0.82)";
  rr(ctx, x - 5, y - 5, w + 10, h + 10, 14);
  ctx.fill();
  ctx.fillStyle = "#33150a";
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  const frac = Math.max(0, hp / max);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, colorA);
  grad.addColorStop(1, colorB);
  ctx.fillStyle = grad;
  if (frac > 0) {
    rr(ctx, x, y, Math.max(22, w * frac), h, 10);
    ctx.fill();
  }
  ctx.strokeStyle = "#f7c948";
  ctx.lineWidth = 2.6;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();
  outlinedText(ctx, label, x + w / 2, y + h / 2 + 1, h * 0.62, "#fff7e6");
}

// One card face: cost gem, huge power number, element shape, name, kind, rules.
export function drawCard(ctx, card, rect, opts) {
  const o = opts || {};
  const el = ELEMENTS[card.element];
  const { x, y, w, h } = rect;
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  if (o.rotation) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(o.rotation);
    ctx.translate(-w / 2, -h / 2);
  } else {
    ctx.translate(x, y);
  }
  if (o.flip !== undefined) {
    ctx.translate(w / 2, 0);
    ctx.scale(Math.max(0.06, Math.abs(o.flip)), 1);
    ctx.translate(-w / 2, 0);
  }
  // shadow and body
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  rr(ctx, 5, 9, w, h, 16);
  ctx.fill();
  const body = ctx.createLinearGradient(0, 0, 0, h);
  body.addColorStop(0, "#fff6e0");
  body.addColorStop(0.55, "#f7e3ba");
  body.addColorStop(1, "#e9c98d");
  ctx.fillStyle = o.dim ? "#9b8a72" : body;
  rr(ctx, 0, 0, w, h, 16);
  ctx.fill();
  ctx.lineWidth = o.glow ? 7 : 4.5;
  ctx.strokeStyle = o.glow ? "#ffe23a" : el.deep;
  rr(ctx, 0, 0, w, h, 16);
  ctx.stroke();
  if (o.glow) {
    ctx.shadowColor = "#ffe23a";
    ctx.shadowBlur = 26;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  // element header band
  ctx.fillStyle = el.color;
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.quadraticCurveTo(0, 0, 16, 0);
  ctx.lineTo(w - 16, 0);
  ctx.quadraticCurveTo(w, 0, w, 16);
  ctx.lineTo(w, h * 0.2);
  ctx.lineTo(0, h * 0.2);
  ctx.closePath();
  ctx.fill();
  let nameSize = w > 140 ? 20 : 14;
  ctx.font = "900 " + nameSize + "px Georgia, serif";
  while (ctx.measureText(card.name.toUpperCase()).width > w - 58 && nameSize > 10) {
    nameSize -= 1;
    ctx.font = "900 " + nameSize + "px Georgia, serif";
  }
  text(ctx, card.name.toUpperCase(), w / 2 + 20, h * 0.1, nameSize, "#ffffff");
  // cost gem
  ctx.fillStyle = "#ff8a1e";
  ctx.beginPath();
  ctx.arc(22, 22, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7d3405";
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, String(card.cost), 22, 23, 24, "#ffffff");
  // big element shape with the power number over it
  const artY = h * 0.47;
  const artGrad = ctx.createRadialGradient(w / 2, artY, 8, w / 2, artY, w * 0.52);
  artGrad.addColorStop(0, el.pale);
  artGrad.addColorStop(1, el.color);
  ctx.fillStyle = artGrad;
  rr(ctx, 10, h * 0.23, w - 20, h * 0.48, 12);
  ctx.fill();
  ctx.strokeStyle = el.deep;
  ctx.lineWidth = 2.6;
  rr(ctx, 10, h * 0.23, w - 20, h * 0.48, 12);
  ctx.stroke();
  drawElementShape(ctx, card.element, w / 2, artY, w * 0.27, el.deep);
  outlinedText(ctx, String(card.power), w / 2, artY + 4, w * 0.44, "#ffffff");
  // kind ribbon and rules text
  const kindLabel = { attack: "ATTACK", shield: "SHIELD", heal: "HEAL", draw: "DRAW" }[card.kind] || card.kind.toUpperCase();
  ctx.fillStyle = el.deep;
  rr(ctx, w * 0.07, h * 0.735, w * 0.86, h * 0.095, 8);
  ctx.fill();
  text(ctx, kindLabel + "  " + el.name, w / 2, h * 0.785, w > 140 ? 17 : 12.5, "#ffffff");
  ctx.fillStyle = "#4a2a10";
  ctx.font = "700 " + (w > 140 ? 15.5 : 11) + "px Georgia, serif";
  ctx.textAlign = "center";
  wrapText(ctx, card.text, w / 2, h * 0.885, w - 18, w > 140 ? 18 : 13);
  if (o.keyHint) {
    ctx.fillStyle = "rgba(24,7,2,0.85)";
    ctx.beginPath();
    ctx.arc(w - 20, h - 20, 15, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, o.keyHint, w - 20, h - 19, 17, "#ffd9a8");
  }
  ctx.restore();
}

function wrapText(ctx, str, x, y, maxWidth, lineHeight, maxLines) {
  const words = str.split(" ");
  let line = "", lines = [];
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines || 2).forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
}

// The wyrm's face-up hand: smaller cards, still readable values and elements.
function drawWyrmHand(ctx, state) {
  text(ctx, "PYRAXIS HAND", 226, 82, 21, "#ffd9a8");
  state.wyrmHand.forEach((card, i) => {
    const rect = { x: 24 + i * 104, y: 96, w: 96, h: 136 };
    const el = ELEMENTS[card.element];
    const isIntent = state.intent && card.name === state.intent.name;
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    rr(ctx, rect.x + 4, rect.y + 6, rect.w, rect.h, 12);
    ctx.fill();
    ctx.fillStyle = "#2c1307";
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.lineWidth = isIntent ? 5.5 : 3;
    ctx.strokeStyle = isIntent ? "#ffe23a" : el.color;
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.stroke();
    ctx.fillStyle = el.color;
    rr(ctx, rect.x, rect.y, rect.w, 34, 12);
    ctx.fill();
    ctx.fillRect(rect.x, rect.y + 20, rect.w, 14);
    drawElementShape(ctx, card.element, rect.x + rect.w / 2, rect.y + 66, 26, el.color);
    outlinedText(ctx, card.power > 0 ? String(card.power) : "—", rect.x + rect.w / 2, rect.y + 68, 44, "#ffffff");
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 12.5px Georgia, serif";
    ctx.textAlign = "center";
    wrapText(ctx, card.name.toUpperCase(), rect.x + rect.w / 2, rect.y + 17, rect.w - 8, 13);
    text(ctx, el.name, rect.x + rect.w / 2, rect.y + rect.h - 14, 14, el.pale);
  });
}

// The telegraph panel: what the wyrm will do, and exactly how to counter it.
function drawIntentPanel(ctx, state, now) {
  const intent = state.intent;
  const el = ELEMENTS[intent.element];
  const counter = ELEMENTS[intent.counter];
  const x = 884, y = 84, w = 372, h = 164;
  const pulse = 0.75 + 0.25 * Math.sin(now / 240);
  ctx.fillStyle = "rgba(24,7,2,0.88)";
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = el.color;
  ctx.globalAlpha = pulse;
  rr(ctx, x, y, w, h, 18);
  ctx.stroke();
  ctx.globalAlpha = 1;
  text(ctx, "⚠ PYRAXIS NEXT MOVE", x + w / 2, y + 26, 22, "#ffd9a8");
  drawElementShape(ctx, intent.element, x + 58, y + 82, 36, el.color);
  outlinedText(ctx, String(intent.power), x + 58, y + 84, 52, "#ffffff");
  text(ctx, intent.name.toUpperCase(), x + 222, y + 66, 30, "#ffffff");
  text(ctx, el.name + " damage" + (intent.charged ? " — CHARGED!" : ""), x + 222, y + 96, 19, el.pale, "center", 700);
  ctx.fillStyle = counter.deep;
  rr(ctx, x + 18, y + h - 42, w - 36, 32, 9);
  ctx.fill();
  drawElementShape(ctx, intent.counter, x + 36, y + h - 26, 12, "#ffffff");
  text(ctx, "COUNTER " + counter.name + " = DOUBLE DAMAGE!", x + w / 2 + 22, y + h - 25, 17.5, "#ffffff");
}

function drawButton(ctx, rect, label, sub, hover) {
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  grad.addColorStop(0, hover ? "#ffb03a" : "#ff8a1e");
  grad.addColorStop(1, hover ? "#ff7a26" : "#d94f06");
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  rr(ctx, rect.x + 4, rect.y + 7, rect.w, rect.h, 16);
  ctx.fill();
  ctx.fillStyle = grad;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.fill();
  ctx.strokeStyle = "#ffe9b8";
  ctx.lineWidth = 3.4;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.stroke();
  outlinedText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 - (sub ? 14 : 0), Math.min(34, rect.w / 4.6), "#ffffff");
  if (sub) text(ctx, sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 24, 16, "#fff3d6", "center", 700);
}

function drawDuel(ctx, state, ui, now) {
  drawCaveTable(ctx, now);
  drawWyrm(ctx, 660, 268, 0.92, now, state.intent.element);
  drawKnight(ctx, 128, 428, 0.95, now);
  // wyrm HP across the top, turn and score chips in the corners
  drawHpBar(ctx, 330, 16, 620, 46, state.wyrmHp, WYRM_MAX_HP,
    "PYRAXIS, EMBER WYRM   HP " + state.wyrmHp + " / " + WYRM_MAX_HP, "#ff3b1e", "#ff8a1e");
  chip(ctx, 24, 16, 150, 46, "TURN " + state.turn);
  chip(ctx, 1106, 16, 150, 46, "SCORE " + duelScore(state));
  drawWyrmHand(ctx, state);
  drawIntentPanel(ctx, state, now);
  // played card slamming into the arena centre
  if (state.playedCard) {
    const age = state.showcase ? 0.45 : (now - state.playedCard.at) / 1000;
    const slam = Math.min(1, age / 0.32);
    const ease = 1 - Math.pow(1 - slam, 3);
    const w = 138 + 42 * ease, h = w * 1.4;
    const alpha = age > 2.6 ? Math.max(0, 1 - (age - 2.6)) : 1;
    if (alpha > 0) {
      ctx.save();
      ctx.shadowColor = ELEMENTS[state.playedCard.card.element].color;
      ctx.shadowBlur = 42 * ease;
      drawCard(ctx, state.playedCard.card,
        { x: 845 - w / 2, y: 420 - h / 2 - (1 - ease) * 130, w, h },
        { rotation: -0.06 + 0.06 * ease, alpha, glow: true });
      ctx.restore();
    }
  }
  // chain banner
  if (state.banner && now < state.banner.until) {
    const el = ELEMENTS[state.banner.element];
    const pop = 1 + 0.12 * Math.sin(now / 90);
    ctx.save();
    ctx.translate(610, 272);
    ctx.scale(pop, pop);
    ctx.fillStyle = el.deep;
    rr(ctx, -252, -34, 504, 68, 18);
    ctx.fill();
    ctx.strokeStyle = "#ffe23a";
    ctx.lineWidth = 4;
    rr(ctx, -252, -34, 504, 68, 18);
    ctx.stroke();
    drawElementShape(ctx, state.banner.element, -208, 0, 24, "#ffffff");
    outlinedText(ctx, state.banner.text, 16, 2, 40, "#ffffff");
    ctx.restore();
  }
  // log panel under the telegraph, wrapped to two readable lines
  ctx.fillStyle = "rgba(24,7,2,0.85)";
  rr(ctx, 884, 262, 372, 78, 14);
  ctx.fill();
  ctx.strokeStyle = "#a86a34";
  ctx.lineWidth = 2.2;
  rr(ctx, 884, 262, 372, 78, 14);
  ctx.stroke();
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "700 16.5px Georgia, serif";
  ctx.textAlign = "center";
  wrapText(ctx, state.log, 1070, 284, 348, 20, 3);
  // knight HP, ember gems and block
  drawKnightStatus(ctx, state);
  // deck and discard piles
  drawPile(ctx, 30, 566, state.deck.length, "DECK");
  ctx.fillStyle = "rgba(24,7,2,0.8)";
  rr(ctx, 24, 726, 122, 34, 9);
  ctx.fill();
  text(ctx, "DISCARD " + state.discard.length, 85, 744, 16, "#ffd9a8");
  // the knight's hand, dealt with a slide-and-flip stagger
  state.hand.forEach((card, i) => {
    const rect = handCardRect(i, state.hand.length);
    const dealAge = (now - ui.dealtAt - i * 110) / 420;
    const deal = Math.max(0, Math.min(1, dealAge));
    const ease = 1 - Math.pow(1 - deal, 3);
    const hover = ui.hoverIndex === i;
    const playable = card.cost <= state.ember;
    const counters = ELEMENTS[card.element].beats === state.intent.element;
    rect.y += (1 - ease) * 190 - (hover && playable ? 34 : 0);
    rect.x += (1 - ease) * -160;
    drawCard(ctx, card, rect, {
      dim: !playable,
      glow: playable && (hover || counters),
      flip: deal < 0.5 ? deal * 2 : 1,
      keyHint: String(i + 1),
    });
    if (counters && playable) {
      ctx.fillStyle = "#0d6b32";
      rr(ctx, rect.x + 14, rect.y - 30, rect.w - 28, 27, 9);
      ctx.fill();
      text(ctx, "★ COUNTERS " + ELEMENTS[state.intent.element].name, rect.x + rect.w / 2, rect.y - 16, 16.5, "#ffffff");
    }
  });
  drawButton(ctx, END_TURN_RECT, "END", "TURN  [Space]", ui.hoverEnd);
  text(ctx, "ember left: " + state.ember, END_TURN_RECT.x + END_TURN_RECT.w / 2, END_TURN_RECT.y + END_TURN_RECT.h + 24, 17, "#ffd9a8", "center", 700);
}

function chip(ctx, x, y, w, h, label) {
  ctx.fillStyle = "rgba(24,7,2,0.85)";
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "#a86a34";
  ctx.lineWidth = 2.4;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 21, "#ffe9b8");
}

function drawKnightStatus(ctx, state) {
  // knight HP bar sits above the hand, left of the log's end
  drawHpBar(ctx, 196, 452, 300, 38, state.knightHp, KNIGHT_MAX_HP,
    "YOU  HP " + state.knightHp + " / " + KNIGHT_MAX_HP, "#2e9e4f", "#7ee08a");
  // ember energy gems
  text(ctx, "EMBER", 560, 462, 16, "#ffd9a8");
  for (let i = 0; i < Math.max(3, state.ember); i++) {
    const lit = i < state.ember;
    ctx.fillStyle = lit ? "#ff8a1e" : "#4a2a10";
    ctx.beginPath();
    ctx.arc(528 + i * 34, 486, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lit ? "#ffe9b8" : "#7d5a34";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    if (lit) drawElementShape(ctx, "flame", 528 + i * 34, 486, 8, "#fff3d6");
  }
  // block shield
  if (state.block > 0) {
    ctx.fillStyle = "#075a7d";
    rr(ctx, 618, 452, 142, 38, 11);
    ctx.fill();
    ctx.strokeStyle = "#c8f2ff";
    ctx.lineWidth = 2.6;
    rr(ctx, 618, 452, 142, 38, 11);
    ctx.stroke();
    text(ctx, "🛡 BLOCK " + state.block, 689, 472, 20, "#ffffff");
  }
  text(ctx, "KNIGHT OF THE HOARD", 346, 438, 17, "#ffd9a8");
}

function drawPile(ctx, x, y, count, label) {
  if (!label) return;
  ctx.fillStyle = "#5e1804";
  rr(ctx, x, y, 110, 150, 13);
  ctx.fill();
  ctx.strokeStyle = "#f7c948";
  ctx.lineWidth = 3.4;
  rr(ctx, x, y, 110, 150, 13);
  ctx.stroke();
  ctx.strokeStyle = "rgba(247,201,72,0.55)";
  ctx.lineWidth = 2;
  rr(ctx, x + 9, y + 9, 92, 132, 10);
  ctx.stroke();
  drawElementShape(ctx, "flame", x + 55, y + 62, 30, "#ffb03a");
  text(ctx, label + " " + count, x + 55, y + 122, 19, "#ffe9b8");
}

function drawTitle(ctx, state, ui, now) {
  drawCaveTable(ctx, now);
  drawWyrm(ctx, 880, 330, 1.25, now, "flame");
  drawKnight(ctx, 1146, 618, 1.15, now);
  outlinedText(ctx, "EMBER DUEL", 470, 118, 104, "#ffb03a");
  outlinedText(ctx, "DRAGON HOARD CARDS", 470, 188, 40, "#ffe9b8");
  text(ctx, "Read the wyrm's telegraphed breath. Counter its element. Chain your cards.", 470, 240, 23, "#ffd9a8", "center", 700);
  // element counter chart, shapes and colours
  const order = ["tide", "flame", "stone", "gale"];
  order.forEach((key, i) => {
    const el = ELEMENTS[key];
    const x = 196 + i * 150;
    ctx.fillStyle = "rgba(24,7,2,0.85)";
    rr(ctx, x - 62, 282, 124, 118, 16);
    ctx.fill();
    ctx.strokeStyle = el.color;
    ctx.lineWidth = 3.4;
    rr(ctx, x - 62, 282, 124, 118, 16);
    ctx.stroke();
    drawElementShape(ctx, key, x, 326, 30, el.color);
    text(ctx, el.name, x, 372, 21, "#ffffff");
    if (i < 3) outlinedText(ctx, "▶", x + 75, 340, 30, "#ffe23a");
  });
  text(ctx, "TIDE drowns FLAME · FLAME melts STONE · STONE crushes GALE", 440, 430, 20, "#ffe9b8", "center", 700);
  text(ctx, "Counter = DOUBLE damage · CHAIN same element = +2 a card", 440, 462, 20, "#ffd9a8", "center", 700);
  // fanned showcase cards from the knight's real deck
  const showcase = [state.hand[0], state.hand[1], state.hand[2]].filter(Boolean);
  showcase.forEach((card, i) => {
    drawCard(ctx, card, { x: 120 + i * 128, y: 492, w: 118, h: 166 }, { rotation: (i - 1) * 0.14, glow: i === 1 });
  });
  drawButton(ctx, START_RECT, "⚔  START DUEL", "click or press Enter", ui.hoverStart);
  text(ctx, "You: 30 HP · Pyraxis: 64 HP · 3 ember a turn · hand of 5", 640, 742, 20, "#ffd9a8", "center", 700);
}

function drawEndScreen(ctx, state, ui, now, won) {
  drawDuel(ctx, { ...state, screen: "duel", banner: null, playedCard: null }, { ...ui, hoverIndex: -1 }, now);
  ctx.fillStyle = won ? "rgba(20,26,4,0.62)" : "rgba(26,4,2,0.66)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (won) drawWyrm(ctx, 640, 300, 0.8, now, null);
  outlinedText(ctx, won ? "VICTORY!" : "DEFEAT", 640, 170, 118, won ? "#ffe23a" : "#ff5a26");
  outlinedText(ctx, won ? "THE HOARD IS YOURS" : "PYRAXIS KEEPS THE HOARD", 640, 252, 42, "#ffffff");
  const stats = [
    ["Turns", state.turn],
    ["Damage dealt", state.damageDealt],
    ["Counters landed", state.countersLanded],
    ["Best chain", "x" + Math.max(1, state.bestChain)],
    ["Your HP left", state.knightHp + " / " + KNIGHT_MAX_HP],
    ["Wyrm HP left", state.wyrmHp + " / " + WYRM_MAX_HP],
    ["SCORE", duelScore(state)],
  ];
  ctx.fillStyle = "rgba(24,7,2,0.9)";
  rr(ctx, 440, 292, 400, 272, 20);
  ctx.fill();
  ctx.strokeStyle = "#f7c948";
  ctx.lineWidth = 3.4;
  rr(ctx, 440, 292, 400, 272, 20);
  ctx.stroke();
  stats.forEach(([label, value], i) => {
    const y = 326 + i * 36;
    text(ctx, label, 480, y, 22, "#ffd9a8", "left", 700);
    text(ctx, String(value), 800, y, 24, "#ffffff", "right");
  });
  drawButton(ctx, AGAIN_RECT, won ? "⚔  DUEL AGAIN" : "↻  TRY AGAIN", "click or press Enter", ui.hoverAgain);
}

export function drawScene(ctx, state, ui, now) {
  const offset = shakeOffset(now);
  ctx.save();
  ctx.translate(offset.x, offset.y);
  if (state.screen === "title") drawTitle(ctx, state, ui, now);
  else if (state.screen === "win") drawEndScreen(ctx, state, ui, now, true);
  else if (state.screen === "loss") drawEndScreen(ctx, state, ui, now, false);
  else drawDuel(ctx, state, ui, now);
  drawFx(ctx, now);
  ctx.restore();
}
