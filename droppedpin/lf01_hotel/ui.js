// Odd Postcards long-form 1: screen-space parts. Chips, account labels, source stamps, name cards, tags, grades, the postcard.
import { W, H, ctx, clamp, lerp, seg, ease, eout, eback, label } from './core.js';
export const PAPER = '#FFF1D6', INK = '#101630', GOLD = '#FFD23F', FR = '#2B4FA8', CH = '#E8413A', TEAL = '#1F6F78', GREY = '#5A6478';
export const pop = (t, t0, d = 0.26) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
export const fin = (t, t0, d = 0.35) => seg(t, t0, t0 + d);
export const win = (t, a, b, d = 0.3) => seg(t, a, a + d) * (1 - seg(t, b - d, b));

// top left: place and date, the series' pin chip
export function chip(text, a = 1, y = 62) {
  if (a <= 0 || !text) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '800 32px Inter'; const w = ctx.measureText(text).width + 104;
  ctx.fillStyle = 'rgba(16,22,48,0.86)'; ctx.beginPath(); ctx.roundRect(56, y - 32, w, 64, 32); ctx.fill();
  ctx.fillStyle = CH; ctx.beginPath(); ctx.arc(94, y - 6, 14, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(94, y + 8); ctx.lineTo(94, y + 20); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, 124, y + 2); ctx.restore();
}
// under the chip: whose account this is. The label stays through its scenes.
export function account(text, a = 1, y = 132, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '800 26px Inter'; const w = ctx.measureText(text).width + 44;
  ctx.fillStyle = o.bg ?? PAPER; ctx.beginPath(); ctx.roundRect(60, y - 24, w, 48, 8); ctx.fill(); ctx.strokeStyle = o.fg ?? INK; ctx.lineWidth = 3; ctx.strokeRect(66, y - 18, w - 12, 36);
  ctx.fillStyle = o.fg ?? INK; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, 82, y + 2); ctx.restore(); return w;
}
export function small(text, x, y, a = 1, o = {}) { label(text, x, y, Object.assign({ size: 22, weight: 700, a, bg: 'rgba(16,22,48,0.72)', align: 'left', padx: 12 }, o)); }
export const tag = (text, x, y, color, k = 1, o = {}) => { if (k > 0) label(text, x, y, Object.assign({ size: 34, scale: Math.min(1.08, k), a: Math.min(1, k), bg: color, fit: true }, o)); };
export const note = (text, x, y, k = 1, o = {}) => { if (k > 0) label(text, x, y, Object.assign({ size: 30, scale: Math.min(1.08, k), a: Math.min(1, k), bg: GOLD, color: INK, fit: true }, o)); };
export const dark = (text, x, y, k = 1, o = {}) => { if (k > 0) label(text, x, y, Object.assign({ size: 28, weight: 700, scale: Math.min(1.08, k), a: Math.min(1, k), fit: true }, o)); };
// a paper name card with a pointer dot
export function nameCard(text, x, y, k = 1, o = {}) {
  if (k <= 0) return; const size = o.size ?? 34; ctx.save(); ctx.globalAlpha = Math.min(1, k); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.02); ctx.scale(Math.min(1.08, k), Math.min(1.08, k));
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1, h = size * 1.7;
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-w / 2 + 5, -h / 2 + 7, w, h); ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#DCC8A5'; ctx.lineWidth = 3; ctx.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2);
  if (o.sub) { ctx.font = `800 ${Math.round(size * 0.66)}px Inter`; ctx.fillStyle = '#7a6a55'; ctx.fillText(o.sub, 0, h / 2 + size * 0.5); }
  ctx.restore();
}
// a stamped source line: red frame, capitals, slightly turned
export function stamp(lines, x, y, k = 1, o = {}) {
  if (k <= 0) return; const size = o.size ?? 36, col = o.color ?? CH; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.03); const s = lerp(1.5, 1, eout(Math.min(1, k))); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, k);
  ctx.font = `900 ${size}px Inter`; const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + size * 1.4, lh = size * 1.3, h = lh * lines.length + size * 0.9 + (o.sub ? size * 0.8 : 0);
  ctx.fillStyle = o.bg ?? 'rgba(255,241,214,0.96)'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.strokeRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18);
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + size * 0.45 + lh * (i + 0.5) + 2));
  if (o.sub) { ctx.font = `800 ${Math.round(size * 0.5)}px Inter`; ctx.fillStyle = INK; ctx.fillText(o.sub, 0, h / 2 - size * 0.75); }
  ctx.restore();
}
export function credit(text, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(16,22,48,0.9)'; ctx.fillRect(0, H - 62, W, 62); ctx.fillStyle = GOLD; ctx.fillRect(0, H - 62, 12, 62);
  ctx.font = '700 25px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, 36, H - 30); ctx.restore();
}
export function chapter(n, title, t, t0, hold = 3.2) {
  const a = win(t, t0, t0 + hold, 0.4); if (a <= 0) return; const e = eout(seg(t, t0, t0 + 0.5));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(lerp(-80, 0, e), 0); ctx.font = '900 44px Inter'; const w = ctx.measureText(title).width; ctx.font = '900 30px Inter'; const w0 = ctx.measureText('CHAPTER ' + n).width;
  ctx.fillStyle = 'rgba(16,22,48,0.9)'; ctx.fillRect(0, H - 214, w + w0 + 116, 96); ctx.fillStyle = GOLD; ctx.fillRect(0, H - 214, 14, 96);
  ctx.fillStyle = GOLD; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText('CHAPTER ' + n, 44, H - 165);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Inter'; ctx.fillText(title, 44 + w0 + 28, H - 164); ctx.restore();
}
export function paper(cx, cy, w, h, rot, k, fn, o = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);
  ctx.fillStyle = o.bg ?? PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); if (o.frame !== false) { ctx.strokeStyle = '#DCC8A5'; ctx.lineWidth = 4; ctx.strokeRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28); } fn(ctx); ctx.restore();
}
export function text(s, x, y, o = {}) {
  ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.font = `${o.style ?? ''} ${o.weight ?? 800} ${o.size ?? 40}px ${o.font ?? 'Inter'}`; ctx.textAlign = o.align ?? 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.color ?? '#FFFFFF';
  if (o.ls) ctx.letterSpacing = o.ls + 'px'; ctx.fillText(s, x, y); ctx.restore();
}
// grades: a cool, drained look for the record chapters, a night veil, warm for today
export function grade(mode, k = 1) {
  if (k <= 0) return; ctx.save();
  if (mode === 'record') { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.3 * k})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(196,208,226,${0.55 * k})`; ctx.fillRect(0, 0, W, H); }
  else if (mode === 'night') { ctx.globalCompositeOperation = 'multiply'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(38,52,96,${k})`); g.addColorStop(1, `rgba(70,86,128,${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  else if (mode === 'dim') { ctx.fillStyle = `rgba(6,8,22,${k})`; ctx.fillRect(0, 0, W, H); }
  else if (mode === 'warm') { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(255,196,120,${0.35 * k})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
export function spot(x, y, r, k = 1, col = '6,8,22') {      // darkness outside a pool of light
  if (k <= 0) return; const g = ctx.createRadialGradient(x, y, r * 0.45, x, y, r); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export function warmGlow(x, y, r, k = 1, col = '255,190,110') {
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${0.55 * k})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// ---------- end card: the series postcard, 16:9
const PC = document.createElement('canvas'); PC.width = 1000; PC.height = 640; let pcDone = false;
function drawCard(place, line2, line3) {
  const g = PC.getContext('2d'), cw = 940, ch = 580; g.clearRect(0, 0, 1000, 640); g.save(); g.translate(500, 320);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch); g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  // stamp: a little staircase with the dashed line across it
  g.save(); g.translate(cw / 2 - 128, -ch / 2 + 132); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-72, -88, 144, 176); g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-60, -76, 120, 152);
  g.fillStyle = '#2A7F88'; g.fillRect(-58, -74, 116, 148); g.fillStyle = '#D9B27A'; g.lineWidth = 3;
  for (let i = 0; i < 5; i++) { g.fillRect(-52 + i * 21, 50 - i * 22, 110 - i * 21, 24 + i * 22); g.strokeRect(-52 + i * 21, 50 - i * 22, 110 - i * 21, 22); }
  g.setLineDash([9, 7]); g.strokeStyle = '#E8413A'; g.lineWidth = 6; g.beginPath(); g.moveTo(2, -70); g.lineTo(2, 70); g.stroke(); g.setLineDash([]); g.restore();
  g.strokeStyle = 'rgba(40,60,120,0.5)'; g.lineWidth = 5; g.beginPath(); g.arc(cw / 2 - 222, -ch / 2 + 222, 50, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.6)'; g.font = '800 17px Inter'; g.textAlign = 'center'; g.fillText('LA CURE', cw / 2 - 222, -ch / 2 + 228);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 66;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 62px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 124);
  g.fillStyle = '#1b1b2f'; g.font = '900 112px Inter'; g.fillText(place, x0, -ch / 2 + 246);
  g.font = '800 62px Inter'; g.fillText(line2, x0 + 2, -ch / 2 + 362); g.font = '700 34px Inter'; g.fillStyle = '#7a6a55'; g.fillText(line3, x0 + 4, -ch / 2 + 416);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 112); g.lineTo(cw / 2 - 66, ch / 2 - 112); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 48px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56); g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 66, ch / 2 - 58); g.restore();
}
export function postcard(t, t0, subT) {
  const k = seg(t, t0, t0 + 0.6); if (k <= 0) return; if (!pcDone) { drawCard('LA CURE', 'Border: up the stairs', 'France and Switzerland'); pcDone = true; }
  ctx.fillStyle = `rgba(8,12,28,${0.55 * ease(k)})`; ctx.fillRect(0, 0, W, H);
  const e = eback(k); ctx.save(); ctx.translate(W / 2, 470 + (1 - e) * 900); ctx.rotate(lerp(-0.4, -0.035, e));
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(10px)'; ctx.fillStyle = '#000'; ctx.fillRect(-456, -270, 940, 580); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.drawImage(PC, -500, -320); ctx.restore();
  const s = seg(t, subT, subT + 0.5); if (s > 0) label('NEXT POSTCARD TOMORROW  ·  SUBSCRIBE', W / 2, 930, { size: 40, weight: 900, a: s, bg: GOLD, color: INK });
}
