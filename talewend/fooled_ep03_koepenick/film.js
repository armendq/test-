// FOOLED, episode 3 (the last): the Captain of Köpenick, 16 October 1906 (Talewend, card FD-K1). window.frame(t) paints one frame onto #out.
// Unnamed dramatized ink cutouts only, every face in shadow or turned away: no likeness of Wilhelm Voigt, the mayor or anyone real.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, glow, canvasTex, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, GOLD } from './core.js';
import { SERIF, SERIFC, paper, columns, newsprint, cut, stand, flatPlane } from './fworld.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const DUR = TM.dur;
const END = 60.78;                      // the EXPOSED stamp lands just after the last word
const cam = camera(46);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k));
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const faceCam = (g) => { const p = g.getWorldPosition(new THREE.Vector3()); g.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); };
const setTex = (s, tex) => { const m = s.userData.m; if (m.material.map !== tex) { m.material.map = tex; m.customDepthMaterial.map = tex; } };
function keys(t, K) {                    // camera keyframes [[t, pos, look]] eased between neighbours
  let i = 0; while (i + 1 < K.length && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[Math.min(i + 1, K.length - 1)]; const k = b === a ? 0 : ease(seg(t, a[0], b[0]));
  aim(cam, vlerp(a[1], b[1], k), vlerp(a[2], b[2], k));
}

// ===================================================================================== ink cutouts (faces always in shadow)
function hatch(g, x0, y0, x1, y1, step = 9, a = 0.16) { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.strokeStyle = `rgba(255,248,235,${a})`; g.lineWidth = 2; for (let x = x0 - (y1 - y0); x < x1; x += step) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + (y1 - y0), y0); g.stroke(); } g.restore(); }
function shadowFace(g, cx, cy) {
  g.fillStyle = '#3A2C27'; g.beginPath(); g.ellipse(cx, cy, 52, 62, 0, 0, 7); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.ellipse(cx, cy, 50, 60, 0, 0, 7); g.clip(); g.strokeStyle = 'rgba(255,240,220,0.09)'; g.lineWidth = 2; for (let x = cx - 120; x < cx + 60; x += 8) { g.beginPath(); g.moveTo(x, cy + 62); g.lineTo(x + 124, cy - 62); g.stroke(); }
  g.fillStyle = 'rgba(8,4,4,0.6)'; g.fillRect(cx - 60, cy - 62, 120, 54); g.restore();
}
function helmet(g, cx, cy, front = true) {           // spiked helmet
  g.fillStyle = '#141214'; g.beginPath(); g.ellipse(cx, cy, 70, 58, 0, Math.PI, 2 * Math.PI); g.lineTo(cx + 70, cy + 10); g.lineTo(cx - 70, cy + 10); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(cx, cy + 12, 84, 13, 0, 0, 7); g.fill();
  g.fillStyle = '#C9A14A'; g.beginPath(); g.moveTo(cx - 11, cy - 54); g.lineTo(cx, cy - 112); g.lineTo(cx + 11, cy - 54); g.closePath(); g.fill(); g.stroke();
  if (front) { g.fillStyle = '#D8A940'; g.beginPath(); g.ellipse(cx, cy - 20, 20, 24, 0, 0, 7); g.fill(); }
}
const BLUE = '#2C3A66', COAT = '#8E9088', COATD = '#6A6C66', SKIN = '#E6CFB0';
function soldierTex(bay, rifle = true) {
  return cut(512, 1024, (g) => {
    g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#121012'; for (const x of [214, 298]) { g.beginPath(); g.ellipse(x, 972, 46, 20, 0, 0, 7); g.fill(); }
    g.fillStyle = '#1F2230'; g.beginPath(); g.moveTo(188, 640); g.lineTo(184, 962); g.lineTo(244, 962); g.lineTo(256, 720); g.lineTo(268, 962); g.lineTo(328, 962); g.lineTo(324, 640); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = RED2; g.lineWidth = 6; g.beginPath(); g.moveTo(204, 670); g.lineTo(200, 950); g.moveTo(308, 670); g.lineTo(312, 950); g.stroke(); g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = BLUE; g.beginPath(); g.moveTo(176, 404); g.lineTo(140, 640); g.lineTo(172, 648); g.lineTo(206, 446); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#EDE6DA'; g.beginPath(); g.arc(156, 656, 18, 0, 7); g.fill(); g.stroke();
    const rx = 378;
    if (rifle) {
      g.fillStyle = '#6A4A2C'; g.beginPath(); g.moveTo(rx - 14, 560); g.lineTo(rx + 14, 560); g.lineTo(rx + 22, 880); g.lineTo(rx - 18, 880); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#2A2A2E'; g.fillRect(rx - 7, 236, 14, 330); g.strokeRect(rx - 7, 236, 14, 330);
      if (bay) { g.fillStyle = '#E4E8EC'; g.lineWidth = 4; g.beginPath(); g.moveTo(rx - 8, 242); g.lineTo(rx + 1, 60); g.lineTo(rx + 10, 242); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 8; }
    }
    g.fillStyle = BLUE; g.beginPath(); g.moveTo(172, 392); g.quadraticCurveTo(256, 362, 340, 392); g.lineTo(346, 664); g.lineTo(166, 664); g.closePath(); g.fill(); g.stroke(); hatch(g, 168, 400, 346, 664, 11, 0.1);
    g.strokeStyle = '#E8E0D0'; g.lineWidth = 14; g.beginPath(); g.moveTo(192, 402); g.lineTo(322, 606); g.stroke(); g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#E8E0D0'; g.fillRect(168, 600, 176, 26); g.strokeRect(168, 600, 176, 26); g.fillStyle = '#D8A940'; g.fillRect(242, 602, 28, 22);
    for (let y = 430; y < 590; y += 36) { g.beginPath(); g.arc(256, y, 7, 0, 7); g.fill(); }
    g.fillStyle = RED2; g.fillRect(222, 366, 68, 26); g.strokeRect(222, 366, 68, 26);
    g.fillStyle = BLUE;
    if (rifle) { g.beginPath(); g.moveTo(334, 404); g.lineTo(368, 574); g.lineTo(340, 586); g.lineTo(312, 446); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#EDE6DA'; g.beginPath(); g.arc(rx, 580, 20, 0, 7); g.fill(); g.stroke(); }
    else { g.beginPath(); g.moveTo(336, 404); g.lineTo(372, 640); g.lineTo(340, 648); g.lineTo(306, 446); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#EDE6DA'; g.beginPath(); g.arc(356, 656, 18, 0, 7); g.fill(); g.stroke(); }
    shadowFace(g, 256, 306); helmet(g, 256, 252, true);
  });
}
function capFront(g) {                               // officer's peaked cap
  g.fillStyle = '#23283A'; g.beginPath(); g.ellipse(256, 228, 88, 30, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(178, 230); g.lineTo(190, 276); g.lineTo(322, 276); g.lineTo(334, 230); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = RED2; g.fillRect(192, 252, 128, 20); g.fillStyle = '#0E0E10'; g.beginPath(); g.ellipse(256, 280, 74, 15, 0, 0, Math.PI); g.fill();
  g.fillStyle = '#D8A940'; g.beginPath(); g.arc(256, 262, 7, 0, 7); g.fill();
}
function greatcoat(g, back) {
  g.fillStyle = '#121012'; for (const x of [222, 292]) { g.beginPath(); g.ellipse(x, 974, 40, 18, 0, 0, 7); g.fill(); }
  g.fillStyle = '#1F2230'; g.fillRect(202, 870, 42, 100); g.strokeRect(202, 870, 42, 100); g.fillRect(270, 870, 42, 100); g.strokeRect(270, 870, 42, 100);
  if (!back) { g.strokeStyle = '#B8BCC0'; g.lineWidth = 10; g.beginPath(); g.moveTo(186, 640); g.lineTo(146, 930); g.stroke(); g.strokeStyle = INK; g.lineWidth = 8; }
  g.fillStyle = COAT; g.beginPath(); g.moveTo(176, 388); g.quadraticCurveTo(256, 356, 336, 388); g.lineTo(374, 884); g.quadraticCurveTo(256, 904, 138, 884); g.closePath(); g.fill(); g.stroke(); hatch(g, 138, 400, 374, 896, 11, 0.12);
  if (back) {
    g.beginPath(); g.moveTo(256, 640); g.lineTo(256, 896); g.stroke(); g.fillStyle = COATD; g.fillRect(196, 592, 120, 22); g.strokeRect(196, 592, 120, 22);
    g.fillStyle = '#D8A940'; for (const x of [212, 300]) { g.beginPath(); g.arc(x, 603, 7, 0, 7); g.fill(); }
    g.fillStyle = COATD; g.beginPath(); g.moveTo(206, 372); g.quadraticCurveTo(256, 352, 306, 372); g.lineTo(300, 404); g.quadraticCurveTo(256, 390, 212, 404); g.closePath(); g.fill(); g.stroke();
  } else {
    g.fillStyle = COATD; g.beginPath(); g.moveTo(212, 380); g.lineTo(256, 520); g.lineTo(300, 380); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = RED2; g.fillRect(226, 362, 60, 20);
    g.fillStyle = '#D8A940'; for (let y = 540; y < 830; y += 46) { g.beginPath(); g.arc(230, y, 7, 0, 7); g.fill(); g.beginPath(); g.arc(282, y, 7, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(256, 520); g.lineTo(256, 890); g.stroke();
  }
}
function arm(g, a) {                                 // the right arm (screen right): down, up (hand raised) or point (out to screen right)
  const glove = (x, y) => { g.fillStyle = '#D9D4C8'; g.beginPath(); g.ellipse(x, y, 22, 26, 0, 0, 7); g.fill(); g.stroke(); };
  g.fillStyle = COAT; g.beginPath(); g.moveTo(180, 400); g.lineTo(146, 650); g.lineTo(176, 658); g.lineTo(204, 444); g.closePath(); g.fill(); g.stroke(); glove(160, 668);
  g.fillStyle = COAT;
  if (a === 'up') { g.beginPath(); g.moveTo(326, 398); g.lineTo(404, 214); g.lineTo(434, 228); g.lineTo(352, 436); g.closePath(); g.fill(); g.stroke(); glove(420, 200); }
  else if (a === 'point') { g.beginPath(); g.moveTo(330, 404); g.lineTo(476, 452); g.lineTo(470, 484); g.lineTo(324, 450); g.closePath(); g.fill(); g.stroke(); glove(486, 470); }
  else { g.beginPath(); g.moveTo(332, 400); g.lineTo(368, 650); g.lineTo(338, 658); g.lineTo(310, 442); g.closePath(); g.fill(); g.stroke(); glove(352, 668); }
}
function captainTex(a = 'down') { return cut(512, 1024, (g) => { g.strokeStyle = INK; g.lineWidth = 8; greatcoat(g, false); arm(g, a); shadowFace(g, 256, 304); capFront(g); }); }
function bag(g, x, y) { g.fillStyle = '#C8B48A'; g.beginPath(); g.moveTo(x - 14, y); g.quadraticCurveTo(x - 62, y + 40, x - 50, y + 120); g.quadraticCurveTo(x, y + 140, x + 50, y + 120); g.quadraticCurveTo(x + 62, y + 40, x + 14, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = RED2; g.beginPath(); g.arc(x, y + 14, 10, 0, 7); g.fill(); }
function captainBackTex(a = 'down', bags = false) {
  return cut(512, 1024, (g) => {
    g.strokeStyle = INK; g.lineWidth = 8; greatcoat(g, true); arm(g, a);
    if (bags) { bag(g, 160, 672); bag(g, 352, 672); }
    g.fillStyle = '#3A2C27'; g.beginPath(); g.ellipse(256, 306, 50, 58, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2A201C'; g.fillRect(230, 340, 52, 34);
    g.fillStyle = '#23283A'; g.beginPath(); g.ellipse(256, 228, 88, 30, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(178, 230); g.lineTo(188, 274); g.lineTo(324, 274); g.lineTo(334, 230); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = RED2; g.fillRect(190, 250, 132, 20);
  });
}
function civTex(kind, back) {                        // the mayor (frock coat) or the treasurer (brown coat), front with a shadowed face or from behind
  return cut(512, 1024, (g) => {
    g.strokeStyle = INK; g.lineWidth = 8; const coat = kind === 'mayor' ? '#24202A' : '#4E3E30';
    g.fillStyle = '#121012'; for (const x of [216, 296]) { g.beginPath(); g.ellipse(x, 972, 42, 18, 0, 0, 7); g.fill(); }
    g.fillStyle = '#2E2A30'; for (const [a, b] of [[200, 250], [264, 314]]) { g.beginPath(); g.moveTo(a, 740); g.lineTo(a - 4, 962); g.lineTo(b + 4, 962); g.lineTo(b, 740); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = coat; g.beginPath(); g.moveTo(178, 384); g.quadraticCurveTo(256, 356, 334, 384); g.lineTo(358, 800); g.lineTo(154, 800); g.closePath(); g.fill(); g.stroke(); hatch(g, 150, 400, 360, 800, 11, 0.08);
    if (!back) { g.fillStyle = '#F2EADB'; g.beginPath(); g.moveTo(230, 372); g.lineTo(256, 470); g.lineTo(282, 372); g.closePath(); g.fill(); g.stroke(); g.fillStyle = RED; g.beginPath(); g.moveTo(240, 382); g.lineTo(272, 382); g.lineTo(256, 404); g.closePath(); g.fill(); }
    else { g.beginPath(); g.moveTo(256, 600); g.lineTo(256, 800); g.stroke(); }
    g.fillStyle = coat; g.beginPath(); g.moveTo(182, 400); g.lineTo(150, 650); g.lineTo(180, 658); g.lineTo(206, 444); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(330, 400); g.lineTo(362, 650); g.lineTo(332, 658); g.lineTo(306, 444); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = SKIN; g.beginPath(); g.arc(165, 668, 17, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(347, 668, 17, 0, 7); g.fill(); g.stroke();
    if (back) {
      g.fillStyle = kind === 'mayor' ? '#8A8278' : '#E2CDB0'; g.beginPath(); g.ellipse(256, 300, 62, 70, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = kind === 'mayor' ? '#6E665E' : '#8A7A68'; g.beginPath(); g.ellipse(256, kind === 'mayor' ? 300 : 330, 60, kind === 'mayor' ? 66 : 34, 0, 0, Math.PI); g.fill();
      g.fillStyle = '#D8C0A0'; g.beginPath(); g.ellipse(192, 306, 11, 20, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(320, 306, 11, 20, 0, 0, 7); g.fill(); g.stroke();
    } else { shadowFace(g, 256, 302); g.fillStyle = '#7A7268'; g.beginPath(); g.ellipse(256, 252, 58, 22, 0, Math.PI, 2 * Math.PI); g.fill(); }
  });
}
function folkTex(k) {                                // townsfolk, flat ink silhouettes
  return cut(256, 512, (g) => {
    g.fillStyle = ['#2A2224', '#3A2E30', '#2E2830', '#352A26'][k % 4];
    g.beginPath(); g.ellipse(128, 112, 38, 44, 0, 0, 7); g.fill();
    if (k % 4 === 2) { g.beginPath(); g.moveTo(88, 166); g.quadraticCurveTo(128, 148, 168, 166); g.lineTo(206, 506); g.lineTo(50, 506); g.closePath(); g.fill(); g.beginPath(); g.ellipse(128, 80, 74, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(128, 70, 40, 24, 0, Math.PI, 2 * Math.PI); g.fill(); }
    else {
      g.beginPath(); g.moveTo(80, 166); g.quadraticCurveTo(128, 148, 176, 166); g.lineTo(186, 400); g.lineTo(70, 400); g.closePath(); g.fill(); g.fillRect(84, 396, 36, 110); g.fillRect(136, 396, 36, 110);
      if (k % 4 === 0) { g.beginPath(); g.ellipse(128, 76, 40, 30, 0, Math.PI, 2 * Math.PI); g.fill(); g.beginPath(); g.ellipse(128, 78, 58, 10, 0, 0, 7); g.fill(); }
      else if (k % 4 === 1) { g.beginPath(); g.ellipse(128, 80, 46, 18, 0, Math.PI, 2 * Math.PI); g.fill(); g.fillRect(126, 74, 52, 10); }
      else { g.fillRect(94, 18, 68, 64); g.beginPath(); g.ellipse(128, 82, 60, 10, 0, 0, 7); g.fill(); }
    }
  });
}
function emptyCoatTex(col = COAT, uniform = true) {   // a coat on a hanger, nobody inside
  return cut(512, 1024, (g) => {
    g.strokeStyle = '#6A6C70'; g.lineWidth = 10; g.beginPath(); g.arc(256, 112, 28, Math.PI, 2.25 * Math.PI); g.moveTo(256, 140); g.lineTo(256, 196); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#8A6A44'; g.beginPath(); g.moveTo(136, 226); g.quadraticCurveTo(256, 176, 376, 226); g.lineTo(376, 242); g.quadraticCurveTo(256, 194, 136, 242); g.closePath(); g.fill(); g.stroke();
    const dark = uniform ? COATD : 'rgba(0,0,0,0.25)';
    g.fillStyle = col; g.beginPath(); g.moveTo(112, 260); g.lineTo(84, 640); g.lineTo(128, 652); g.lineTo(166, 330); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(400, 260); g.lineTo(428, 640); g.lineTo(384, 652); g.lineTo(346, 330); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(150, 236); g.quadraticCurveTo(256, 200, 362, 236); g.lineTo(394, 888); g.quadraticCurveTo(256, 908, 118, 888); g.closePath(); g.fill(); g.stroke(); hatch(g, 118, 240, 394, 900, 11, 0.12);
    g.fillStyle = '#120E10'; g.beginPath(); g.ellipse(256, 238, 50, 22, 0, 0, 7); g.fill();          // the empty neck
    g.fillStyle = dark; g.beginPath(); g.moveTo(206, 238); g.lineTo(256, 420); g.lineTo(306, 238); g.lineTo(290, 250); g.lineTo(256, 360); g.lineTo(222, 250); g.closePath(); g.fill(); g.stroke();
    if (uniform) { g.fillStyle = RED2; g.fillRect(210, 226, 28, 18); g.fillRect(274, 226, 28, 18); g.fillStyle = '#D8A940'; for (let y = 450; y < 830; y += 50) { g.beginPath(); g.arc(228, y, 8, 0, 7); g.fill(); g.beginPath(); g.arc(284, y, 8, 0, 7); g.fill(); } }
    g.beginPath(); g.moveTo(256, 420); g.lineTo(256, 896); g.stroke();
  });
}
function handTex() {                                 // the mayor's sleeve and reaching hand (fingers toward +x)
  return cut(512, 256, (g) => {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.fillStyle = '#24202A'; g.beginPath(); g.moveTo(0, 80); g.lineTo(292, 98); g.lineTo(292, 182); g.lineTo(0, 200); g.closePath(); g.fill(); g.stroke(); hatch(g, 0, 80, 292, 200, 10, 0.08);
    g.fillStyle = '#F2EADB'; g.fillRect(286, 100, 30, 80); g.strokeRect(286, 100, 30, 80);
    g.fillStyle = SKIN; g.beginPath(); g.ellipse(360, 142, 50, 40, 0, 0, 7); g.fill(); g.stroke();
    for (const [y, l] of [[112, 84], [132, 98], [152, 92], [172, 74]]) { g.beginPath(); g.roundRect(380, y - 9, l, 18, 9); g.fill(); g.stroke(); }
    g.beginPath(); g.roundRect(338, 84, 56, 18, 9); g.fill(); g.stroke();
    g.fillStyle = SKIN; g.fillRect(352, 108, 40, 70);
  });
}
function horseTex() {
  return cut(512, 400, (g) => {
    g.fillStyle = '#4A3424'; g.strokeStyle = INK; g.lineWidth = 7;
    for (const x of [130, 170, 330, 370]) { g.fillRect(x, 220, 22, 150); g.strokeRect(x, 220, 22, 150); }
    g.beginPath(); g.ellipse(250, 210, 160, 64, 0, 0, 7); g.fill(); g.stroke(); hatch(g, 90, 150, 410, 270, 11, 0.14);
    g.beginPath(); g.moveTo(380, 190); g.lineTo(430, 70); g.lineTo(470, 62); g.lineTo(500, 110); g.lineTo(470, 120); g.lineTo(420, 210); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(92, 190); g.quadraticCurveTo(40, 230, 56, 320); g.lineTo(76, 316); g.quadraticCurveTo(70, 240, 100, 214); g.fill();
  });
}

// ===================================================================================== 3D props
const woodTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3A2420'; g.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 50; i++) { g.strokeStyle = `rgba(20,10,8,${0.2 + r() * 0.3})`; g.lineWidth = 1 + r() * 3; g.beginPath(); const y = r() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 5); g.stroke(); } });
woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
const woodM = (rx = 2, ry = 2) => { const t = woodTex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return toon('#FFFFFF', { map: t }); };
const steelM = toon('#E2E6EA'), stockM = toon('#6A4A2C'), barrelM = toon('#2A2A2E');
function rifle(to) {                       // along +x from the butt; 1.72 long; bayonet blade at the tip
  const g = new THREE.Group(); to.add(g);
  box(0.62, 0.07, 0.045, stockM, { p: [0.31, -0.01, 0], to: g });
  cyl(0.013, 0.013, 0.68, barrelM, { p: [0.94, 0.012, 0], r: [0, 0, Math.PI / 2], to: g }, 8);
  const b = cone(0.018, 0.44, steelM, { p: [1.28 + 0.22, 0.012, 0], r: [0, 0, -Math.PI / 2], to: g }, 4); b.scale.set(1, 1, 0.3); g.userData.blade = b;
  box(0.03, 0.07, 0.02, toon('#8A8E94'), { p: [1.27, 0.012, 0], to: g }); cyl(0.017, 0.017, 0.05, toon('#8A8E94'), { p: [1.245, 0.012, 0], r: [0, 0, Math.PI / 2], to: g }, 10);
  return g;
}
const XAX = new THREE.Vector3(1, 0, 0);
function aimRifle(g, tip, dir) { const d = dir.clone().normalize(); g.position.copy(tip.clone().addScaledVector(d, -1.72)); g.quaternion.setFromUnitVectors(XAX, d); }
function makeCup(to) {
  const g = new THREE.Group(); to.add(g); const white = toon('#F6F1E6', { side: THREE.DoubleSide });
  const P = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(P([[0.001, 0.008], [0.03, 0.008], [0.034, 0.012], [0.04, 0.032], [0.045, 0.062], [0.047, 0.078], [0.043, 0.078], [0.041, 0.062], [0.036, 0.034], [0.001, 0.03]]), 40), white, { to: g });
  mesh(new THREE.CylinderGeometry(0.0462, 0.0452, 0.012, 40, 1, true), toon(RED, { side: THREE.DoubleSide }), { p: [0, 0.064, 0], to: g });
  mesh(new THREE.CircleGeometry(0.0415, 32), toon('#3A2214'), { p: [0, 0.07, 0], r: [-Math.PI / 2, 0, 0], to: g });
  mesh(new THREE.TorusGeometry(0.02, 0.0058, 8, 20, Math.PI), white, { p: [0.046, 0.046, 0], r: [0, 0, -Math.PI / 2], to: g });
  mesh(new THREE.LatheGeometry(P([[0.001, 0], [0.06, 0], [0.08, 0.012], [0.076, 0.015], [0.052, 0.005], [0.001, 0.005]]), 40), white, { to: g });
  g.userData.steam = [0, 1, 2].map(() => glow(0xFFFFFF, 0.07, { to: g, a: 0 }));
  return g;
}
function lathe(pts, mat, o) { return mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 24), mat, o); }
const sackM = toon('#C8B48A'), waxM = toon(RED2);
function sack(to, s = 1) { const g = new THREE.Group(); to.add(g); lathe([[0.001, 0], [0.09, 0.005], [0.12, 0.06], [0.115, 0.15], [0.06, 0.23], [0.035, 0.26], [0.05, 0.3], [0.001, 0.3]], sackM, { to: g }); g.userData.tie = mesh(new THREE.TorusGeometry(0.038, 0.009, 6, 16), toon('#7A5A3A'), { p: [0, 0.255, 0], r: [Math.PI / 2, 0, 0], to: g }); g.userData.seal = cyl(0.025, 0.025, 0.01, waxM, { p: [0, 0.2, 0.1], r: [Math.PI / 2 - 0.4, 0, 0], to: g }, 16); g.scale.setScalar(s); return g; }

// ===================================================================================== OFFICE (the mayor's office, x = 0) and the CASH ROOM (x = 10)
const OFF = new THREE.Scene(); OFF.background = new THREE.Color(0x2A1A16);
const OL = lights(OFF, { sky: 0xFFEBD0, ground: 0x4A2A1C, hemi: 1.2, sun: 0xFFDCA8, sunI: 1.9, pos: [-3, 7, 5], span: 5 });
function sunAt(L, x, z, off = [-4, 8, 6]) { L.sun.position.set(x + off[0], off[1], z + off[2]); L.sun.target.position.set(x, 0, z); L.sun.target.updateMatrixWorld(); }
const wallTex = (seed, o = {}) => paper(1024, 560, (g, w, h) => {
  g.fillStyle = 'rgba(120,90,60,0.06)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 2, h * 0.62);
  g.fillStyle = o.low ?? RED; g.fillRect(0, h * 0.64, w, h * 0.36); g.fillStyle = INK; g.fillRect(0, h * 0.62, w, 10);
  g.strokeStyle = 'rgba(20,10,10,0.5)'; g.lineWidth = 4; for (let x = 20; x < w; x += 128) g.strokeRect(x, h * 0.69, 100, h * 0.26);
  if (o.map) { g.fillStyle = '#E0D2B4'; g.fillRect(o.map, 70, 220, 170); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(o.map, 70, 220, 170); columns(g, o.map + 16, 86, 188, 138, 2, 31, { lh: 9 }); }
}, { seed, bg: o.bg ?? '#EDE2CA' });
flatPlane(OFF, wallTex(3, { map: 140 }), 6.4, 3.5, { p: [0, 1.75, -2.6] });
flatPlane(OFF, wallTex(4), 6.4, 3.5, { p: [-3.2, 1.75, 0.6], r: [0, Math.PI / 2, 0] });
flatPlane(OFF, wallTex(5), 6.4, 3.5, { p: [3.2, 1.75, 0.6], r: [0, -Math.PI / 2, 0] });
const doorWall = paper(1024, 560, (g, w, h) => { g.fillStyle = RED; g.fillRect(0, h * 0.64, w, h); g.fillStyle = INK; g.fillRect(0, h * 0.62, w, 10); g.fillStyle = '#3A2420'; g.fillRect(w / 2 - 120, h * 0.18, 240, h * 0.82); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(w / 2 - 120, h * 0.18, 240, h * 0.82); g.strokeRect(w / 2 - 96, h * 0.24, 80, h * 0.3); g.strokeRect(w / 2 + 16, h * 0.24, 80, h * 0.3); }, { seed: 6, bg: '#EDE2CA' });
flatPlane(OFF, doorWall, 6.4, 3.5, { p: [0, 1.75, 3.0], r: [0, Math.PI, 0] });
mesh(new THREE.PlaneGeometry(16, 8), woodM(6, 4), { r: [-Math.PI / 2, 0, 0], p: [5, 0, 0], to: OFF, cast: false });
const winTex = canvasTex(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FFF0C8'); gr.addColorStop(1, '#F2B860'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,80,40,0.25)'; for (let i = 0; i < 6; i++) g.fillRect(0, h * 0.55 + i * 18, w, 6); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h * 0.45); g.lineTo(w, h * 0.45); g.stroke(); });
mesh(new THREE.PlaneGeometry(1.1, 1.6), new THREE.MeshBasicMaterial({ map: winTex }), { p: [1.0, 1.75, -2.58], to: OFF, cast: false, recv: false });
glow(0xFFD890, 2.6, { p: [1.0, 1.8, -2.4], to: OFF, a: 0.35 });
const curtTex = canvasTex(256, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7A1F2B' : '#5E1620'; g.fillRect(i * 32, 0, 32, h); } g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, 0, w, 30); });
for (const x of [0.28, 1.72]) flatPlane(OFF, curtTex, 0.5, 2.6, { p: [x, 1.65, -2.5] });
// the desk
box(1.7, 0.05, 0.86, woodM(1, 1), { p: [0, 0.755, 0], to: OFF });
box(1.6, 0.72, 0.76, toon('#4A2E22'), { p: [0, 0.36, 0], to: OFF });
mesh(new THREE.PlaneGeometry(1.3, 0.6), toon('#4A2228'), { r: [-Math.PI / 2, 0, 0], p: [0, 0.7815, -0.02], to: OFF, cast: false });
flatPlane(OFF, newsprint(21, 256, 340), 0.24, 0.32, { r: [-Math.PI / 2, 0, 0.25], p: [-0.46, 0.783, 0.06] });
flatPlane(OFF, newsprint(22, 256, 340), 0.24, 0.32, { r: [-Math.PI / 2, 0, -0.1], p: [-0.38, 0.784, -0.12] });
cyl(0.035, 0.04, 0.06, toon('#1E1A17'), { p: [-0.62, 0.81, -0.22], to: OFF }, 16); cyl(0.004, 0.004, 0.2, toon('#C9A14A'), { p: [-0.6, 0.88, -0.2], r: [0.3, 0, -0.4], to: OFF }, 6);
const cup = makeCup(OFF); cup.position.set(0.05, 0.783, 0.12); cup.rotation.y = -0.5;
const rifA = rifle(OFF), rifB = rifle(OFF);
const handS = flatPlane(OFF, handTex(), 0.34, 0.17, { alpha: true, recv: false });
const mayorF = stand(OFF, civTex('mayor', false), 0.92, 1.84), mayorB = stand(OFF, civTex('mayor', true), 0.92, 1.84);
const capFrontPoint = captainTex('point'), capFrontDown = captainTex('down');
const capO = stand(OFF, capFrontDown, 0.95, 1.9);
const solO = [stand(OFF, soldierTex(true), 0.95, 1.9), stand(OFF, soldierTex(true), 0.95, 1.9)];
const handFlat = flatPlane(OFF, handTex(), 0.34, 0.17, { alpha: true, recv: false, r: [-Math.PI / 2, 0, -Math.PI / 2 + 0.2], p: [0.16, 0.79, -0.25] });
// cash room at x = 10
flatPlane(OFF, wallTex(7, { low: '#5A3A30', bg: '#E4D8C0' }), 6.4, 3.5, { p: [10, 1.75, -2.6] });
const barTex = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#F2D9A0'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.lineWidth = 10; for (let x = 50; x < w; x += 52) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } });
mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshBasicMaterial({ map: barTex }), { p: [11.3, 1.9, -2.58], to: OFF, cast: false });
box(1.5, 0.05, 0.9, woodM(1, 1), { p: [10, 0.755, 0], to: OFF }); box(1.4, 0.72, 0.8, toon('#3E2A20'), { p: [10, 0.36, 0], to: OFF });
const ledger = new THREE.Group(); OFF.add(ledger); box(0.36, 0.04, 0.26, toon('#5A2A2A'), { p: [0, 0.02, 0], to: ledger }); box(0.34, 0.01, 0.24, toon('#F2EADB', { map: newsprint(33) }), { p: [0, 0.045, 0], to: ledger }); ledger.position.set(9.72, 0.78, 0.22); ledger.rotation.y = -0.25;
const cashBox = new THREE.Group(); OFF.add(cashBox); cashBox.position.set(9.93, 0.78, -0.18);
box(0.42, 0.16, 0.28, toon('#3A3A40'), { p: [0, 0.08, 0], to: cashBox }); box(0.38, 0.02, 0.24, toon('#1E1A1A'), { p: [0, 0.155, 0], to: cashBox });
const lid = new THREE.Group(); cashBox.add(lid); lid.position.set(0, 0.16, -0.14); box(0.42, 0.03, 0.28, toon('#4A4A52'), { p: [0, 0, 0.14], to: lid }); lid.rotation.x = -1.95;
const coinM = toon('#E2B04A'), cr = rnd(200);
const boxCoins = Array.from({ length: 26 }, () => cyl(0.018, 0.018, 0.005, coinM, { p: [(cr() - 0.5) * 0.32, 0.162 + cr() * 0.012, (cr() - 0.5) * 0.2], r: [cr() * 0.5 - 0.25, 0, cr() * 0.5 - 0.25], to: cashBox }, 12));
const flyCoins = Array.from({ length: 18 }, () => cyl(0.018, 0.018, 0.005, coinM, { to: OFF }, 12));
const bags = [sack(OFF, 0.85), sack(OFF, 0.85)];
const noteTex = paper(256, 128, (g, w, h) => { g.fillStyle = '#D9C7A0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5A3E28'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#5A3E28'; g.font = `bold 46px ${SERIF}`; g.textAlign = 'center'; g.fillText('1000', w / 2, 68); g.font = `bold 20px ${SERIF}`; g.fillText('MARK', w / 2, 102); }, { vignette: false });
const note = flatPlane(OFF, noteTex, 0.2, 0.1, {});
function scrawl(g, x, y, s, k, w = 3) {               // an illegible signature, drawn up to fraction k
  const r = rnd(9); const n = 30; g.strokeStyle = '#1A1430'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
  for (let i = 1; i <= n * k; i++) { const u = i / n; g.lineTo(x + u * 300 * s + Math.sin(i * 1.9) * 10 * s, y + Math.sin(i * 1.3 + r() * 2) * 26 * s - (i % 7 === 0 ? 30 * s : 0)); }
  g.stroke(); if (k > 0.95) { g.beginPath(); g.moveTo(x - 10 * s, y + 30 * s); g.quadraticCurveTo(x + 150 * s, y + 52 * s, x + 320 * s, y + 24 * s); g.stroke(); }
}
function drawReceipt(g, w, h, k) {                    // a slip with lines of handwriting, the figure and an illegible signature
  g.save(); g.scale(w / 512, h / 340);
  g.fillStyle = '#F4ECDA'; g.fillRect(0, 0, 512, 340); g.strokeStyle = 'rgba(90,60,40,0.5)'; g.lineWidth = 3; g.strokeRect(10, 10, 492, 320);
  g.fillStyle = 'rgba(40,30,50,0.55)'; for (let i = 0; i < 4; i++) { const r = rnd(70 + i); let x = 40; while (x < 452) { const l = 16 + r() * 50; g.fillRect(x, 54 + i * 36, l, 4); x += l + 10; } }
  g.fillStyle = '#1A1430'; g.font = `italic bold 40px ${SERIF}`; g.fillText('4000,70', 300, 222);
  scrawl(g, 70, 280, 0.9, k, 5); g.restore();
}
let rcK = -1; const rcTex = paper(512, 340, () => {}, { seed: 41 }); const receipt = flatPlane(OFF, rcTex, 0.3, 0.2, { r: [-Math.PI / 2, 0, 0] });
function setReceipt(k) { const q = Math.round(clamp(k) * 20) / 20; if (q === rcK) return; rcK = q; drawReceipt(rcTex.userData.canvas.getContext('2d'), 512, 340, q); rcTex.needsUpdate = true; }
const treasB = stand(OFF, civTex('treasurer', true), 0.92, 1.84);
const capC = stand(OFF, capFrontDown, 0.95, 1.9), solC = [stand(OFF, soldierTex(true), 0.95, 1.9), stand(OFF, soldierTex(true), 0.95, 1.9)];
function office() {
  [rifA, rifB, handS, handFlat, mayorF, mayorB, capO, treasB, capC, receipt, note].forEach(o => o.visible = false); solO.forEach(s => s.visible = false); solC.forEach(s => s.visible = false);
  flyCoins.forEach(c => c.visible = false); boxCoins.forEach(c => c.visible = true); cup.userData.steam.forEach(s => s.material.opacity = 0); fov(46); sunAt(OL, 0, 0, [-3, 7, 5]);
  bags.forEach((b, i) => { b.visible = false; b.userData.tie.visible = b.userData.seal.visible = false; b.scale.setScalar(0.78); b.position.set(i ? 10.39 : 10.25, 0.78, i ? -0.08 : -0.24); });
}

// ===================================================================================== TOWN (town hall x 0, Berlin street x 40, station x 80, inn x 120)
const TOWN = new THREE.Scene(); TOWN.background = new THREE.Color(0xE6D6B8); TOWN.fog = new THREE.Fog(0xE6D6B8, 30, 80);
const TL = lights(TOWN, { sky: 0xFFF0D8, ground: 0x5A4030, hemi: 1.15, sun: 0xFFDDB0, sunI: 2.1, pos: [-6, 12, 9], span: 12 });
const cobTex = paper(512, 512, (g, w, h) => { const r = rnd(12); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 24; x < w; x += 48) { g.fillStyle = `rgba(${150 + r() * 30},${130 + r() * 24},${100 + r() * 20},0.55)`; g.beginPath(); g.roundRect(x + 3, y + 3, 42, 26, 8); g.fill(); g.strokeStyle = 'rgba(60,40,30,0.4)'; g.lineWidth = 2; g.stroke(); } }, { bg: '#CBB894', seed: 12, vignette: false });
cobTex.wrapS = cobTex.wrapT = THREE.RepeatWrapping; cobTex.repeat.set(40, 20);
mesh(new THREE.PlaneGeometry(200, 80), toon('#FFFFFF', { map: cobTex }), { r: [-Math.PI / 2, 0, 0], p: [60, 0, 0], to: TOWN, cast: false });
const NP = [newsprint(1), newsprint(2), newsprint(3), newsprint(4)];
function pbox(w, h, d, color, x, y, z, o = {}) { const tex = NP[(o.seed ?? 0) % 4].clone(); tex.needsUpdate = true; tex.repeat.set(w / 3, h / 3); return box(w, h, d, toon(color, { map: tex }), { p: [x, y, z], to: o.to ?? TOWN, cast: o.cast ?? true }); }
// the town hall (front face at z = 1.0): main portal at x 0, side doors at x -2.7 and 2.7, the cash window at x 1.38 (ground floor), the captain's window at x 1.64 (upper floor)
const facade = paper(1024, 720, (g, w, h) => {
  columns(g, 0, 0, w, h, 8, 51, { lh: 14 }); g.fillStyle = 'rgba(233,222,198,0.82)'; g.fillRect(0, 0, w, h);
  g.fillStyle = RED; g.fillRect(0, 0, w, 34); g.fillRect(0, 318, w, 18); g.fillRect(0, 676, w, 44);
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(0, 34); g.lineTo(w, 34); g.moveTo(0, 318); g.lineTo(w, 318); g.moveTo(0, 336); g.lineTo(w, 336); g.moveTo(0, 676); g.lineTo(w, 676); g.stroke();
  const win = (x, y, ww, hh) => { g.fillStyle = '#3E4458'; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x + ww, y + hh); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,210,0.22)'; g.fillRect(x + 6, y + ww / 2, 8, hh - ww / 2 - 6); g.beginPath(); g.moveTo(x + ww / 2, y + 4); g.lineTo(x + ww / 2, y + hh); g.moveTo(x, y + hh * 0.55); g.lineTo(x + ww, y + hh * 0.55); g.stroke(); };
  for (let i = 0; i < 7; i++) win(92 + i * 136, 110, 64, 160);
  for (const x of [52, 340, 622, 910]) win(x, 420, 62, 130);
  g.fillStyle = '#2A1C16'; g.beginPath(); g.moveTo(437, 676); g.lineTo(437, 470); g.arc(512, 470, 75, Math.PI, 0); g.lineTo(587, 676); g.closePath(); g.fill(); g.stroke();
  for (const x of [190, 744]) { g.fillStyle = '#2A1C16'; g.fillRect(x, 470, 90, 206); g.strokeRect(x, 470, 90, 206); }
}, { seed: 51, vignette: false });
const sideM = toon('#E2D4B8', { map: NP[1] });
mesh(new THREE.BoxGeometry(10, 7, 2), [sideM, sideM, sideM, sideM, toon('#FFFFFF', { map: facade }), sideM], { p: [0, 3.5, 0], to: TOWN });
const rs = new THREE.Shape(); rs.moveTo(-1.3, 0); rs.lineTo(1.3, 0); rs.lineTo(0, 1.7); rs.closePath();
const roofG = new THREE.ExtrudeGeometry(rs, { depth: 10.3, bevelEnabled: false }); roofG.translate(0, 0, -5.15);
mesh(roofG, toon(RED2, { map: NP[2] }), { p: [0, 7, 0], r: [0, Math.PI / 2, 0], to: TOWN });
pbox(2.2, 5.2, 2.2, '#E2D4B8', 0, 9.6, -0.1, { seed: 2 });
cone(1.8, 2.6, toon(RED, { map: NP[3] }), { p: [0, 13.5, -0.1], r: [0, Math.PI / 4, 0], to: TOWN }, 4);
const clockTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = PAPER; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); } g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke(); });
mesh(new THREE.CircleGeometry(0.7, 32), toon('#FFFFFF', { map: clockTex }), { p: [0, 10.6, 1.02], to: TOWN, cast: false });
box(2.0, 0.18, 0.8, toon('#B8A88A'), { p: [0, 0.09, 1.4], to: TOWN }); box(1.6, 0.18, 0.5, toon('#C8B89A'), { p: [0, 0.27, 1.25], to: TOWN });
for (const [x, w] of [[-9.2, 7], [9.3, 7.2], [-15, 5], [15.5, 6]]) pbox(w, 6 + Math.abs(x) * 0.12, 3, Math.abs(x) > 12 ? '#D2C2A2' : '#DCCDB0', x, (6 + Math.abs(x) * 0.12) / 2, -1.2, { seed: Math.round(Math.abs(x)) });
const capWinTex = canvasTex(256, 640, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FFE6A8'); gr.addColorStop(1, '#E8A850'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#1E1A1E';
  g.beginPath(); g.ellipse(128, 300, 40, 48, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(128, 254, 62, 20, 0, 0, 7); g.fill(); g.fillRect(74, 254, 108, 30);
  g.beginPath(); g.moveTo(52, 640); g.lineTo(66, 400); g.quadraticCurveTo(128, 350, 190, 400); g.lineTo(204, 640); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, 200); g.moveTo(0, 200); g.lineTo(w, 200); g.stroke(); });
mesh(new THREE.PlaneGeometry(0.6, 1.5), new THREE.MeshBasicMaterial({ map: capWinTex }), { p: [1.64, 5.1, 1.02], to: TOWN, cast: false, recv: false });
const cashGlow = glow(0xFFC84A, 2.6, { p: [1.38, 2.3, 1.2], to: TOWN, a: 0 });
const cashWin = mesh(new THREE.PlaneGeometry(0.6, 1.1), new THREE.MeshBasicMaterial({ color: 0xFFC860, transparent: true, opacity: 0 }), { p: [1.38, 2.25, 1.03], to: TOWN, cast: false, recv: false });
const solBay = soldierTex(true), solNo = soldierTex(false), solSeat = soldierTex(false, false);
const sentries = [[-0.42, 1.5], [0.42, 1.5], [-2.7, 1.3], [2.7, 1.3]].map(([x, z]) => { const s = stand(TOWN, solBay, 0.92, 1.84); s.position.set(x, 0, z); s.userData.home = [x, z]; return s; });
const folkT = [0, 1, 2, 3].map(folkTex);
const fr = rnd(77); const crowd = Array.from({ length: 16 }, (_, i) => { const s = stand(TOWN, folkT[i % 4], 0.86, 1.72); const x = (fr() - 0.5) * 9, z = 4.2 + fr() * 4.5; s.position.set(x, 0, z); s.userData.home = [x, z]; return s; });
for (const x of [-4.8, 4.8]) { cyl(0.06, 0.08, 3.2, toon('#2A2420'), { p: [x, 1.6, 3.2], to: TOWN }, 8); box(0.3, 0.4, 0.3, toon('#2A2420'), { p: [x, 3.3, 3.2], to: TOWN }); }
// the mayor's carriage (s13)
const carriage = new THREE.Group(); TOWN.add(carriage);
pbox(1.9, 1.3, 1.3, '#2E2A30', 0, 1.35, 0, { to: carriage, seed: 3 }); box(2.1, 0.08, 1.4, toon('#1E1A1A'), { p: [0, 2.04, 0], to: carriage });
const cwTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#E8C070'; g.fillRect(0, 0, w, h); g.fillStyle = '#1E1A1E'; g.beginPath(); g.ellipse(64, 62, 22, 26, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(22, 128); g.quadraticCurveTo(64, 82, 106, 128); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); });
mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: cwTex }), { p: [0.2, 1.5, 0.66], to: carriage, cast: false });
const wheels = []; for (const x of [-0.7, 0.7]) for (const z of [-0.7, 0.7]) wheels.push(mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 20), toon('#3A2A1E'), { p: [x, 0.48, z], to: carriage }));
box(0.6, 0.12, 1.2, toon('#3A2A1E'), { p: [1.25, 1.75, 0], to: carriage });
const horse = stand(TOWN, horseTex(), 2.3, 1.8); carriage.add(horse); horse.position.set(2.6, 0, 0);
const boxSol = stand(TOWN, solBay, 0.8, 1.6); carriage.add(boxSol); boxSol.position.set(1.25, 1.8, 0);
const capBags = stand(TOWN, captainBackTex('down', true), 0.95, 1.9);
// Berlin street at x = 40: paper houses, the barracks gate, two squads
for (let i = 0; i < 7; i++) { const z = 4 - i * 5.2, h = 7 + (i % 3) * 1.6; pbox(3.6, h, 5, i % 2 ? '#E0D2B6' : '#D4C4A4', 34.8, h / 2, z, { seed: i }); pbox(3.6, h + 0.8, 5, i % 2 ? '#D4C4A4' : '#E0D2B6', 45.4, (h + 0.8) / 2, z - 1, { seed: i + 1 }); }
const gate = new THREE.Group(); TOWN.add(gate); gate.position.set(37.4, 0, 1.6);
pbox(0.7, 3.2, 0.7, '#9A4A3A', -0.6, 1.6, 0, { to: gate }); pbox(0.7, 3.2, 0.7, '#9A4A3A', 1.9, 1.6, 0, { to: gate }); box(3.2, 0.5, 0.6, toon('#7A3A2E'), { p: [0.65, 3.1, 0], to: gate });
for (let i = 0; i < 7; i++) cyl(0.025, 0.025, 2.4, toon('#1E1A1A'), { p: [-0.15 + i * 0.3, 1.2, 0], to: gate }, 6);
const capStreet = stand(TOWN, captainBackTex('down'), 1.0, 2.0), capUp = captainBackTex('up'), capDown = captainBackTex('down');
const squad = Array.from({ length: 10 }, () => stand(TOWN, solNo, 0.92, 1.84));
// station at x = 80
pbox(14, 0.6, 3.6, '#C8B898', 80, 0.3, 0.6, { seed: 2 });
const train = new THREE.Group(); TOWN.add(train); train.position.set(80, 0, -2.4);
const carTex = (n, col) => paper(512, 300, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); for (const x of [40, 140, 340, 440]) { g.fillStyle = '#F2D9A0'; g.fillRect(x, 50, 70, 80); g.strokeRect(x, 50, 70, 80); } g.fillStyle = '#2A1C16'; g.fillRect(220, 40, 72, 220); g.strokeRect(220, 40, 72, 220); g.fillStyle = GOLD; g.font = `bold 120px ${SERIF}`; g.textAlign = 'center'; g.fillText(n, 256, 190); }, { bg: col, seed: 9, vignette: false });
[['3', '#3E4A3A', -4.6], ['3', '#3E4A3A', 0], ['2', '#6A2430', 4.6]].forEach(([n, c, x]) => { const g = new THREE.Group(); train.add(g); g.position.x = x; const sm = toon(c);
  mesh(new THREE.BoxGeometry(4.3, 2.4, 2.2), [sm, sm, sm, sm, toon('#FFFFFF', { map: carTex(n, c) }), sm], { p: [0, 2.0, 0], to: g }); box(4.5, 0.16, 2.4, toon('#1E1A1A'), { p: [0, 3.25, 0], to: g });
  for (const dx of [-1.4, 1.4]) cyl(0.42, 0.42, 0.1, toon('#1E1A1A'), { p: [dx, 0.62, 1.12], r: [Math.PI / 2, 0, 0], to: g }, 16); });
const booth = new THREE.Group(); TOWN.add(booth); booth.position.set(75.4, 0.6, 1.2); pbox(1.3, 2.4, 1.2, '#E0D2B6', 0, 1.2, 0, { to: booth, seed: 1 }); mesh(new THREE.PlaneGeometry(0.6, 0.45), new THREE.MeshBasicMaterial({ color: 0xF2D9A0 }), { p: [0.66, 1.3, 0], r: [0, Math.PI / 2, 0], to: booth, cast: false }); box(1.6, 0.12, 1.5, toon(RED2), { p: [0, 2.46, 0], to: booth });
for (const x of [74, 78, 82, 86]) cyl(0.07, 0.07, 3.4, toon('#2A2420'), { p: [x, 2.3, 1.8], to: TOWN }, 8);
box(14, 0.12, 2.2, toon(RED2, { map: NP[0] }), { p: [80, 4.0, 1.0], to: TOWN });
const tkTex = paper(128, 64, (g, w, h) => { g.fillStyle = '#E8D48A'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = INK; g.font = `bold 34px ${SERIF}`; g.textAlign = 'center'; g.fillText('III', w / 2, 46); }, { vignette: false });
const tickets = Array.from({ length: 10 }, () => mesh(new THREE.PlaneGeometry(0.24, 0.12), toon('#FFFFFF', { map: tkTex, side: THREE.DoubleSide }), { to: TOWN, cast: false }));
const glints = Array.from({ length: 10 }, () => glow(0xFFFFFF, 0.5, { to: TOWN, a: 0 }));
// inn at x = 120
flatPlane(TOWN, wallTex(8, { low: '#5A3A30', map: 640 }), 8, 4.4, { p: [120, 2.2, -2.0] });
pbox(4.4, 0.06, 1.0, '#F4EFE4', 120, 0.81, -0.2, { seed: 0 }); box(4.2, 0.78, 0.9, toon('#4A2E22'), { p: [120, 0.39, -0.2], to: TOWN });
const plateM = toon('#F6F1E6'), mugM = toon('#C9A14A'), breadM = toon('#B8864A');
for (let i = 0; i < 9; i++) { const x = 118.2 + i * 0.45; cyl(0.13, 0.11, 0.025, plateM, { p: [x, 0.85, -0.05], to: TOWN }, 20); cyl(0.05, 0.05, 0.14, mugM, { p: [x + 0.2, 0.91, -0.35], to: TOWN }, 12); if (i % 2 === 0) sph(0.07, breadM, { p: [x, 0.9, -0.05], s: [1.4, 0.7, 1], to: TOWN }, 12); }
const diners = Array.from({ length: 9 }, (_, i) => { const s = stand(TOWN, solSeat, 0.86, 1.72); s.position.set(118.2 + i * 0.45, 0.05, -0.75); return s; });
Array.from({ length: 6 }, (_, i) => { const r = rifle(TOWN); aimRifle(r, V(117.6 + i * 0.8, 1.72, -1.85), V(0.12, 1, -0.05)); return r; });
function town() {
  sunAt(TL, 0, 2, [-6, 12, 9]);
  carriage.visible = false; capBags.visible = false; capStreet.visible = false; squad.forEach(s => s.visible = false); tickets.forEach(k => k.visible = false); glints.forEach(g => g.material.opacity = 0);
  cashGlow.material.opacity = 0; cashWin.material.opacity = 0; sentries.forEach(s => { s.visible = true; s.position.set(s.userData.home[0], 0, s.userData.home[1]); }); crowd.forEach(s => { s.visible = true; s.position.set(s.userData.home[0], 0, s.userData.home[1]); }); fov(46);
}
const offStage = () => { sentries.forEach(s => s.visible = false); crowd.forEach(s => s.visible = false); };

// ===================================================================================== DESK (the evidence, junk shop and cobbler pop-ups)
const DESK = new THREE.Scene(); DESK.background = new THREE.Color(0x1A1214);
lights(DESK, { sky: 0xFFF1D8, ground: 0x3A2420, hemi: 1.15, sun: 0xFFE3B8, sunI: 2.1, pos: [-6, 14, 8], span: 18 });
box(48, 0.6, 40, woodM(5, 4), { p: [0, -0.3, 0], to: DESK });
const sheet = (x, z, w, d, rz, seed) => flatPlane(DESK, newsprint(seed, 512, 700), w, d, { r: [-Math.PI / 2, 0, rz], p: [x, 0.02, z] });
sheet(0, 0, 6, 8, 0.02, 14);
const outlineTex = cut(512, 680, (g, w, h) => { g.strokeStyle = RED2; g.lineWidth = 10; g.setLineDash([28, 18]); g.strokeRect(14, 14, w - 28, h - 28); g.setLineDash([]); g.fillStyle = 'rgba(122,31,43,0.85)'; g.font = `900 34px Inter`; g.fillText('ARREST WARRANT', 40, 70); g.fillStyle = 'rgba(30,26,23,0.18)'; for (let i = 0; i < 9; i++) g.fillRect(40, 120 + i * 52, w - 80, 8); });
flatPlane(DESK, outlineTex, 1.7, 2.26, { alpha: true, r: [-Math.PI / 2, 0, 0.04], p: [-1.1, 0.03, -1.2] });
const bigRc = paper(768, 510, () => {}, { seed: 44 }); drawReceipt(bigRc.userData.canvas.getContext('2d'), 768, 510, 1); bigRc.needsUpdate = true;
flatPlane(DESK, bigRc, 1.9, 1.26, { r: [-Math.PI / 2, 0, -0.05], p: [1.0, 0.035, 1.1] });
const mag = new THREE.Group(); DESK.add(mag); mesh(new THREE.TorusGeometry(0.75, 0.07, 12, 40), toon('#C9A14A'), { to: mag }); mesh(new THREE.CircleGeometry(0.72, 40), new THREE.MeshBasicMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.16, side: THREE.DoubleSide }), { to: mag, cast: false }); cyl(0.07, 0.09, 1.2, toon('#3A2420'), { p: [0, -1.35, 0], to: mag }, 10); mag.rotation.x = -Math.PI / 2;
const popG = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0.03, z); DESK.add(g); return g; };
const unfold = (g, k) => { g.visible = k > 0.01; g.rotation.x = -(1 - clamp(k)) * Math.PI / 2; };
// junk shop pop-up (x 9)
sheet(9, 0, 6, 8, -0.03, 15);
const shop = popG(9, 0.6);
const shelfTex = paper(1024, 820, (g, w, h) => { g.strokeStyle = INK; g.lineWidth = 8; for (const y of [250, 500, 750]) { g.fillStyle = '#6A4A30'; g.fillRect(0, y, w, 24); g.strokeRect(0, y, w, 24); } const r = rnd(3);
  for (const y of [250, 500, 750]) for (let x = 30; x < w - 80; x += 90 + r() * 60) { const k = r(); g.fillStyle = ['#5A4632', '#2E2A30', '#7A6A58', '#8A2432'][Math.floor(r() * 4)]; if (k < 0.33) { g.beginPath(); g.ellipse(x + 40, y - 30, 46, 14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 40, y - 46, 30, 28, 0, Math.PI, 2 * Math.PI); g.fill(); } else if (k < 0.66) { g.fillRect(x, y - 90, 80, 90); g.strokeRect(x, y - 90, 80, 90); } else { g.beginPath(); g.moveTo(x + 10, y); g.lineTo(x + 14, y - 100); g.lineTo(x + 44, y - 100); g.lineTo(x + 48, y - 30); g.lineTo(x + 80, y - 24); g.lineTo(x + 80, y); g.closePath(); g.fill(); g.stroke(); } }
  g.fillStyle = RED; g.fillRect(260, 20, 504, 90); g.strokeRect(260, 20, 504, 90); g.fillStyle = PAPER; g.font = `bold 60px ${SERIFC}`; g.textAlign = 'center'; g.fillText('OLD CLOTHES', 512, 86); }, { seed: 61, bg: '#D8C8A8' });
flatPlane(DESK, shelfTex, 4.2, 3.36, { to: shop, p: [0, 1.68, -1.2] });
for (const x of [-1.35, 1.35]) cyl(0.04, 0.05, 2.0, toon('#3A3A40'), { p: [x, 1.0, -0.3], to: shop }, 8);
cyl(0.03, 0.03, 2.8, toon('#3A3A40'), { p: [0, 2.0, -0.3], r: [0, 0, Math.PI / 2], to: shop }, 8);
const oldT = [emptyCoatTex('#5A4632', false), emptyCoatTex('#2E2A30', false), emptyCoatTex('#7A6A58', false), emptyCoatTex('#4A3A40', false)];
const rail = [-1.05, -0.55, 0.1, 0.62, 1.08].map((x, i) => { const s = stand(DESK, i === 2 ? emptyCoatTex() : oldT[i % 4], 0.8, 1.6); shop.add(s); s.position.set(x, 0.55, -0.3 + (i === 2 ? 0.08 : 0)); return s; });
const coatGlow = glow(0xFFD86A, 2.2, { to: DESK, a: 0 });
// cobbler pop-up (x -9)
sheet(-9, 0, 6, 8, 0.04, 16);
const cob = popG(-9, 0.6);
const cobWall = paper(1024, 820, (g, w, h) => { g.fillStyle = 'rgba(120,90,60,0.08)'; for (let x = 0; x < w; x += 70) g.fillRect(x, 0, 3, h); g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = '#6A4A30'; g.fillRect(80, 560, 300, 20); g.strokeRect(80, 560, 300, 20);
  for (let i = 0; i < 4; i++) { g.fillStyle = '#3A2A20'; g.beginPath(); g.moveTo(100 + i * 70, 560); g.lineTo(104 + i * 70, 470); g.lineTo(130 + i * 70, 470); g.lineTo(134 + i * 70, 520); g.lineTo(160 + i * 70, 526); g.lineTo(160 + i * 70, 560); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#8A8A90'; g.beginPath(); g.arc(560, 160, 16, 0, 7); g.fill(); g.stroke(); }, { seed: 71, bg: '#DCCBAA' });
flatPlane(DESK, cobWall, 4.2, 3.36, { to: cob, p: [0, 1.68, -1.2] });
const hungCoat = stand(DESK, emptyCoatTex(), 1.0, 2.0); cob.add(hungCoat); hungCoat.position.set(0.2, 0.86, -1.05);
const bench = new THREE.Group(); cob.add(bench); bench.position.set(-0.3, 0, 0.1);
box(1.6, 0.08, 0.6, woodM(1, 1), { p: [0, 0.55, 0], to: bench }); for (const x of [-0.7, 0.7]) for (const z of [-0.24, 0.24]) box(0.07, 0.55, 0.07, toon('#3A2420'), { p: [x, 0.275, z], to: bench });
const last = new THREE.Group(); bench.add(last); last.position.set(-0.25, 0.6, 0); sph(0.13, toon('#B08A5A'), { s: [1.9, 0.8, 0.9], p: [0, 0.08, 0], to: last }); cyl(0.03, 0.03, 0.3, toon('#5A4030'), { p: [0, -0.05, 0], to: last }, 8);
const hammer = new THREE.Group(); bench.add(hammer); hammer.position.set(0.4, 0.6, 0.1); cyl(0.018, 0.018, 0.34, toon('#8A6A44'), { r: [0, 0, Math.PI / 2], p: [0, 0.02, 0], to: hammer }, 8); box(0.06, 0.06, 0.12, toon('#4A4A50'), { p: [0.18, 0.02, 0], to: hammer });
sph(0.1, toon('#2A1C16'), { p: [0.15, 0.68, -0.15], s: [1.8, 1.0, 0.8], to: bench }, 12);
function desk() { [shop, cob].forEach(g => g.visible = false); mag.visible = false; coatGlow.material.opacity = 0; fov(46); }

// ===================================================================================== GEARS (the circle of obedience around an empty coat)
const GEAR = new THREE.Scene(); GEAR.background = new THREE.Color(0x1C1216);
lights(GEAR, { sky: 0xFFF1D8, ground: 0x3A2420, hemi: 0.95, sun: 0xFFE3B8, sunI: 1.9, pos: [-5, 8, 12], span: 8 });
const gw = paper(1024, 1024, (g, w, h) => { columns(g, 20, 20, w - 40, h - 40, 6, 81, { lh: 12 }); g.fillStyle = 'rgba(40,14,20,0.62)'; g.fillRect(0, 0, w, h); }, { seed: 81, bg: '#C8B898' });
flatPlane(GEAR, gw, 18, 18, { p: [0, 0, -0.5] });
function gearGeo(R, n) {
  const s = new THREE.Shape(), ri = R - 0.15, ro = R + 0.11, da = Math.PI * 2 / n;
  for (let i = 0; i < n; i++) { const a0 = i * da; [[ri, a0], [ri, a0 + da * 0.22], [ro, a0 + da * 0.34], [ro, a0 + da * 0.66], [ri, a0 + da * 0.78]].forEach(([r, a], k) => { const x = r * Math.cos(a), y = r * Math.sin(a); if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y); }); }
  s.closePath();
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + 0.3, h = new THREE.Path(); h.absarc(Math.cos(a) * R * 0.58, Math.sin(a) * R * 0.58, R * 0.17, 0, Math.PI * 2, true); s.holes.push(h); }
  return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false, curveSegments: 10 });
}
const gearFace = (col, seed) => { const t = newsprint(seed); t.repeat.set(0.5, 0.5); return toon(col, { map: t }); };
const RS = 1.2, RP = 0.8, NS_ = 18, NP_ = 12;
const sunGear = mesh(gearGeo(RS, NS_), [gearFace('#4A3A3A', 3), toon('#2A1C1C')], { to: GEAR });
const PL = [['SOLDIERS', Math.PI / 2, '#E9DEC6'], ['MAYOR', Math.PI * 7 / 6, '#E9DEC6'], ['POLICE', -Math.PI / 6, '#C9A0A0']].map(([name, a, col], i) => {
  const g = mesh(gearGeo(RP, NP_), [gearFace(col, 5 + i), toon('#7A6A58')], { to: GEAR }); const x = Math.cos(a) * (RS + RP), y = Math.sin(a) * (RS + RP); g.position.set(x, y, 0);
  const hubT = canvasTex(256, 256, (c) => { c.fillStyle = PAPER; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = RED; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(128, 128, 98, 0, 7); c.stroke(); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${name.length > 6 ? 34 : 44}px Inter`; c.fillText(name, 128, 132); });
  mesh(new THREE.CircleGeometry(0.46, 40), toon('#FFFFFF', { map: hubT }), { p: [x, y, 0.2], to: GEAR, cast: false });
  cyl(0.06, 0.06, 0.36, toon('#C9A14A'), { p: [x, y, 0.0], r: [Math.PI / 2, 0, 0], to: GEAR }, 10);
  return { name, a, g, x, y };
});
const PI_ = Object.fromEntries(PL.map(p => [p.name, p]));
cyl(0.1, 0.1, 0.9, toon('#C9A14A'), { p: [0, 0.95, 0.25], r: [Math.PI / 2, 0, 0], to: GEAR }, 10);
const coatM = new THREE.MeshToonMaterial({ map: emptyCoatTex(), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
const gcoat = mesh(new THREE.PlaneGeometry(1.2, 2.4), coatM, { p: [0, 0.05, 0.42], to: GEAR, recv: false }); gcoat.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: coatM.map, alphaTest: 0.35 });
const spot = glow(0xFFE6B0, 3.4, { p: [0, 0.1, 0.3], to: GEAR, a: 0 });
function gearAngle(t) {                     // the sun gear's angle: 0.45 rad/s, up to 1.55 rad/s on the last line, stopping 0.5 s after END
  const a = 0.45, b = 1.55, t1 = 58.1, t2 = 59.0; let th = a * (Math.min(t, END) - 50.9);
  if (t > t1) { const d = Math.min(t, t2) - t1; th += (b - a) * d * d / (2 * (t2 - t1)); }
  if (t > t2) th += (b - a) * (Math.min(t, END) - t2);
  if (t > END) { const d = Math.min(t - END, 0.5); th += b * (d - d * d / (2 * 0.5)); }
  return th;
}
function gears(t) {
  const th = gearAngle(t); sunGear.rotation.z = th;
  PL.forEach(p => { p.g.rotation.z = p.a + Math.PI - (th - p.a + 0.5 * Math.PI * 2 / NS_) * (RS / RP); });
  const lit = ease(seg(t, T(18, 'obedience') - 0.1, T(18, 'obedience') + 0.8)); coatM.color.setScalar(0.3 + 0.7 * lit); spot.material.opacity = 0.55 * lit;
}

// ===================================================================================== OVERLAYS
function masthead(t) {
  if (t < 3.66 || t >= END) return; const a = clamp((t - 3.66) / 0.25);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(46, 120);
  ctx.fillStyle = 'rgba(10,6,6,0.4)'; ctx.fillRect(7, 9, 262, 92); ctx.fillStyle = RED; ctx.fillRect(0, 0, 262, 92); ctx.fillStyle = PAPER; ctx.fillRect(6, 6, 250, 3); ctx.fillRect(6, 83, 250, 3);
  ctx.fillStyle = PAPER; ctx.font = `bold 50px ${SERIF}`; ctx.textBaseline = 'middle'; ctx.fillText('FOOLED', 22, 48);
  ctx.restore(); ctx.save(); ctx.globalAlpha = a; tag('No. 3', 372, 166, { size: 30, rot: 0.03 }); ctx.restore();
}
function headline(t) {                     // frame 0 hook card
  const k = seg(t, 3.4, 3.66); if (k >= 1) return; const y = -ein(k) * 460;
  ctx.save(); ctx.translate(W / 2, 300 + y); ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-470 + 10, -160 + 12, 940, 320); ctx.fillStyle = PAPER; ctx.fillRect(-470, -160, 940, 320);
  ctx.fillStyle = INK; ctx.fillRect(-440, -104, 880, 5); ctx.fillRect(-440, 132, 880, 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = RED; ctx.font = '900 38px Inter'; ctx.fillText('KÖPENICK · 16 OCT 1906', 0, -128);
  ctx.fillStyle = INK; ctx.font = `bold 92px ${SERIFC}`; ctx.fillText('SOLDIERS ARREST', 0, -34); ctx.fillText('THE MAYOR', 0, 66); ctx.restore();
  ctx.save(); ctx.globalAlpha = 1 - k; tag('AS TOLD AT THE 1906 TRIAL', W / 2, 1350, { size: 38, rot: 0.015 }); tag('dramatized', W / 2, 1450, { size: 30, rot: -0.02, weight: 700 }); ctx.restore();
}
const stampCv = document.createElement('canvas'), sg = stampCv.getContext('2d');
function stamp(t, t0, text, x, y, o = {}) {
  const k = seg(t, t0, t0 + 0.16); if (k <= 0) return; const s = lerp(o.from ?? 2.3, 1, eout(k)), size = o.size ?? 96, col = o.color ?? RED2;
  sg.font = `900 ${size}px Inter`; const w = sg.measureText(text).width + 80, h = size * 1.6, cw = Math.ceil(w + 24), ch = Math.ceil(h + 24);
  stampCv.width = cw; stampCv.height = ch; sg.translate(cw / 2, ch / 2); sg.font = `900 ${size}px Inter`;
  sg.strokeStyle = col; sg.lineWidth = Math.max(5, size / 8); sg.fillStyle = 'rgba(242,234,219,0.6)'; sg.beginPath(); sg.roundRect(-w / 2, -h / 2, w, h, 16); sg.fill(); sg.stroke();
  sg.lineWidth = 4; sg.beginPath(); sg.roundRect(-w / 2 + h * 0.12, -h / 2 + h * 0.12, w - h * 0.24, h - h * 0.24, 10); sg.stroke();
  sg.fillStyle = col; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.fillText(text, 0, 6);
  sg.globalCompositeOperation = 'destination-out'; const r = rnd(text.length * 7); const n = Math.round(50 * Math.min(1, size / 96)); for (let i = 0; i < n; i++) { sg.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; sg.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, (4 + r() * 10) * size / 96, (3 + r() * 6) * size / 96); }
  sg.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalAlpha = (o.a ?? 1) * clamp(k * 3); ctx.translate(x + (o.dx ?? 0), y + (o.dy ?? 0)); ctx.rotate(o.rot ?? -0.14); ctx.scale(s * (o.scale ?? 1), s * (o.scale ?? 1)); ctx.drawImage(stampCv, -cw / 2, -ch / 2); ctx.restore();
}
function card(t, t0, x, y, head, lines, o = {}) {   // a paper card with a small red header and serif lines
  const k = eback(seg(t, t0, t0 + 0.3)); if (k <= 0) return; const w = o.w ?? 820, h = o.h ?? 300;
  ctx.save(); ctx.translate(x, y + (1 - k) * 300); ctx.rotate(o.rot ?? -0.02); ctx.globalAlpha = clamp(k * 2) * (o.a ?? 1);
  ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = RED; ctx.fillRect(-w / 2, -h / 2, w, 62); ctx.fillStyle = PAPER; ctx.font = `900 ${o.hs ?? 34}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(head, 0, -h / 2 + 33);
  lines.forEach(([txt, font, col], i) => { ctx.font = font; ctx.fillStyle = col ?? INK; ctx.fillText(txt, 0, -h / 2 + 62 + (h - 62) * (i + 0.5) / lines.length); });
  ctx.restore();
}
// ORDER slips: burgundy, white type, gold key word. They stamp in big, then file into a pile at the top right.
const SLIPS = [];
function slipDraw(x, y, s, rot, head, parts, size = 76, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `900 ${size}px Inter`; let tw = 0; for (const [txt] of parts) tw += ctx.measureText(txt).width; const w = Math.max(380, tw + 90), h = size + 120;
  ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h);
  ctx.fillStyle = RED; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = PAPER; for (let px = -w / 2 + 14; px < w / 2; px += 26) { ctx.beginPath(); ctx.arc(px, -h / 2, 6, 0, Math.PI); ctx.fill(); }
  ctx.strokeStyle = 'rgba(242,234,219,0.75)'; ctx.lineWidth = 3; ctx.strokeRect(-w / 2 + 12, -h / 2 + 14, w - 24, h - 26);
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 30px Inter'; ctx.fillText(head.split('').join(' '), 0, -h / 2 + 44); ctx.fillRect(-90, -h / 2 + 66, 180, 3);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'left'; let cx = -tw / 2; for (const [txt, gold] of parts) { ctx.fillStyle = gold ? GOLD : '#FFFFFF'; ctx.fillText(txt, cx, 24 + size * 0.1); cx += ctx.measureText(txt).width; }
  ctx.restore();
}
function slips(t) {                         // the ORDER slips of the march, filed into a pile from s03 to s08
  let n = 0;
  for (const s of SLIPS) {
    if (t < s.t0) continue; const i = n++; const k = seg(t, s.t0, s.t0 + 0.16), fly = ease(seg(t, s.t0 + s.hold, s.t0 + s.hold + 0.35));
    const sc = lerp(lerp(1.7, 1, eout(k)), 0.42, fly), x = lerp(s.x, 812, fly), y = lerp(s.y, 286 + i * 60, fly), rot = lerp(-0.06, i % 2 ? 0.05 : -0.04, fly);
    slipDraw(x, y, sc, rot, 'ORDER', s.parts, s.size, clamp(k * 3));
  }
}
function arrow2(x0, y0, x1, y1, k, col = GOLD, bend = 80, trim = 0) {      // a curved gold arrow drawn up to fraction k, clear of the hub rims (trim px); returns its curve
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, cx = mx - dy / L * bend, cy = my + dx / L * bend;
  const P0 = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1];
  let u0 = 0, u1 = 1; while (u0 < 0.45 && Math.hypot(P0(u0)[0] - x0, P0(u0)[1] - y0) < trim) u0 += 0.005; while (u1 > 0.55 && Math.hypot(P0(u1)[0] - x1, P0(u1)[1] - y1) < trim) u1 -= 0.005;
  const P = (u) => P0(u0 + (u1 - u0) * u);
  if (k <= 0) return P; const n = 30;
  ctx.save(); ctx.lineCap = 'round';
  for (const [st, lw] of [['rgba(10,6,6,0.5)', 16], [col, 9]]) { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= n * k; i++) { const [x, y] = P(i / n); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  const [ex, ey] = P(k), [px, py] = P(Math.max(0, k - 0.05)); const a = Math.atan2(ey - py, ex - px);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * 26, ey + Math.sin(a) * 26); ctx.lineTo(ex + Math.cos(a + 2.4) * 24, ey + Math.sin(a + 2.4) * 24); ctx.lineTo(ex + Math.cos(a - 2.4) * 24, ey + Math.sin(a - 2.4) * 24); ctx.closePath(); ctx.fill(); ctx.restore();
  return P;
}
function seal(x, y, s = 1, a = 1) {          // the authority stamp passed between the gears
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(10,6,6,0.4)'; ctx.beginPath(); ctx.arc(5, 7, 40, 0, 7); ctx.fill();
  ctx.fillStyle = RED2; ctx.beginPath(); for (let i = 0; i < 24; i++) { const q = i / 24 * Math.PI * 2, r = i % 2 ? 36 : 41; ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } ctx.closePath(); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.stroke(); ctx.fillStyle = GOLD; ctx.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? 7 : 17; ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } ctx.closePath(); ctx.fill(); ctx.restore();
}
function endCard(t) {
  if (t < END) return; const [cx, cy] = project(V(0, 0.1, 0.42), cam);
  stamp(t, END, 'EXPOSED', cx, cy, { size: 150, rot: -0.12 });
  const t1 = END + 1.4; const b = eback(seg(t, t1, t1 + 0.3)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 290 - (1 - b) * 400); ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = PAPER; ctx.fillRect(-330, -70, 660, 140);
    ctx.fillStyle = INK; ctx.fillRect(-310, -52, 620, 4); ctx.fillRect(-310, 48, 620, 4); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold 46px ${SERIF}`; ctx.fillStyle = INK; ctx.fillText('HOAXES EXPOSED: ', -34, 4);
    const f = eback(seg(t, t1 + 0.2, t1 + 0.45)); ctx.save(); ctx.translate(250, 4); ctx.scale(1, t > t1 + 0.2 ? f : 0.01); ctx.fillStyle = RED; ctx.font = `bold 72px ${SERIF}`; ctx.fillText('3', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t1 + 0.15, t1 + 0.5)); if (n > 0) {
    ctx.save(); ctx.translate(W / 2, 1290 + (1 - n) * 700); ctx.rotate(0.015);
    ctx.fillStyle = 'rgba(10,6,6,0.5)'; ctx.fillRect(-470 + 12, -210 + 14, 940, 420); ctx.fillStyle = PAPER; ctx.fillRect(-470, -210, 940, 420); ctx.fillStyle = RED; ctx.fillRect(-470, -210, 940, 70);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAPER; ctx.font = '900 40px Inter'; ctx.fillText('NEXT ON TALEWEND', 0, -174);
    ctx.fillStyle = INK; ctx.font = `bold 96px ${SERIFC}`; ctx.fillText('LAST STOP', 0, -62); ctx.font = `italic 56px ${SERIF}`; ctx.fillText('The Joyita, 1955', 0, 30);
    ctx.fillStyle = RED; ctx.fillRect(-150, 108, 300, 54); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px Inter'; ctx.fillText('SUBSCRIBE', 0, 136); ctx.restore();
  }
}

// ===================================================================================== SHOTS
function s01(t) {        // L1: frame 0: the coffee under two crossed bayonets, the mayor's hand reaching
  office(); rifA.visible = rifB.visible = true; handS.visible = true; mayorF.visible = true; mayorF.position.set(0.22, 0, -0.72);
  const lock = eout(seg(t, -0.2, 0.5));
  aimRifle(rifA, V(lerp(0.24, 0.158, lock), lerp(0.87, 0.835, lock), 0.17), V(1, -0.45, 0)); aimRifle(rifB, V(lerp(-0.14, -0.058, lock), lerp(0.87, 0.835, lock), 0.13), V(-1, -0.45, 0));
  const reach = ease(seg(t, 0, 1.6)) - 0.4 * ease(seg(t, T(1, 'wont'), T(1, 'wont') + 0.4));
  handS.position.set(lerp(0.36, 0.235, reach), 0.885, 0.04); handS.scale.set(-1, 1, 1); handS.rotation.set(0, 0, -0.1);
  cup.userData.steam.forEach((s, i) => { const u = (t * 0.45 + i / 3) % 1; s.position.set(Math.sin(t * 2 + i * 2) * 0.012, 0.09 + u * 0.16, 0); s.material.opacity = (1 - u) * 0.35; s.scale.setScalar(0.05 + u * 0.05); });
  shot(ease(seg(t, 0, 3.66)), V(0.072, 0.93, 0.68), V(0.072, 0.92, 0.6), V(0.072, 0.8, 0.1), V(0.072, 0.803, 0.1)); faceCam(mayorF);
  paint(OFF, cam);
}
function s02(t) {        // L2: out through the window: the town hall, sentries, crowd, the captain upstairs, the cash downstairs
  town(); const k = ease(seg(t, 3.66, 9.6));
  crowd.forEach((c, i) => { c.position.z = c.userData.home[1] - 0.25 * Math.sin(t * 0.8 + i) * seg(t, 4, 9); });
  shot(k, V(1.64, 5.1, 2.4), V(0.6, 3.0, 23.0), V(1.64, 5.1, 0), V(0.2, 3.2, 0)); crowd.forEach(faceCam); sentries.forEach(faceCam);
  const c = seg(t, T(2, 'cash') - 0.1, T(2, 'cash') + 0.4); cashGlow.material.opacity = c * (0.85 + 0.15 * Math.sin(t * 9)); cashWin.material.opacity = c * 0.9;
  paint(TOWN, cam);
  if (t > T(2, 'captain')) { const [x, y] = project(V(1.64, 6.0, 1), cam); tag("THE 'CAPTAIN'", x, y - 50, { size: 38, scale: pop(t, T(2, 'captain')), rot: -0.03 }); }
  if (t > T(2, 'cash')) { const [x, y] = project(V(1.38, 3.2, 1), cam); tag("THE TOWN'S CASH", x + 30, y - 30, { size: 40, scale: pop(t, T(2, 'cash')), bg: GOLD }); }
  if (t > T(2, 'near')) tag('NEAR BERLIN', W / 2, 1450, { size: 40, scale: pop(t, T(2, 'near')) });
}
function s03(t) {        // L3: earlier, Berlin: a squad marches home; the captain stops it. ORDER: HALT
  town(); offStage(); sunAt(TL, 40, -2);
  const ts = T(3, 'stopped'), march = t < ts + 0.1;
  capStreet.visible = true; capStreet.position.set(41.5, 0, 2.8); setTex(capStreet, t > ts - 0.15 ? capUp : capDown);
  const zz = lerp(-9, -3.6, clamp((Math.min(t, ts + 0.1) - 10.2) / 1.5));
  squad.forEach((s, i) => { s.visible = i < 5; setTex(s, solNo); s.position.set(39.2 + i * 0.5, march ? Math.abs(Math.sin(t * 9 + i)) * 0.05 : 0, zz - (i % 2) * 0.15); });
  shot(ease(seg(t, 10.2, 12.75)), V(41.8, 2.0, 7.4), V(41.6, 1.9, 6.9), V(40.0, 1.3, -3), V(40.1, 1.3, -3)); squad.forEach(faceCam); faceCam(capStreet);
  paint(TOWN, cam);
  card(t, 10.22, W / 2, 330, 'EARLIER THAT DAY', [['BERLIN, ABOUT 1 PM', `bold 70px ${SERIFC}`]], { w: 820, h: 200 });
}
function s04(t) {        // L4-5a: the captain's order; a runner fetches a second squad: ten soldiers obey
  town(); offStage(); sunAt(TL, 40, -2);
  capStreet.visible = true; capStreet.position.set(40.9, 0, 0.4); setTex(capStreet, t < 14.4 ? capUp : capDown);
  const out = seg(t, 13.2, 14.0), back = ease(seg(t, 14.3, 16.3)), hop = t > T(5, 'obey') && t < T(5, 'obey') + 0.3 ? Math.sin((t - T(5, 'obey')) / 0.3 * Math.PI) * 0.12 : 0;
  squad.forEach((s, i) => { s.visible = true; setTex(s, solNo); const row = Math.floor(i / 5), c = i % 5;
    if (row === 0) { const r = c === 4 ? out - back : 0; s.position.set(38.9 + c * 0.5 + r * 3.5, hop + (r > 0.02 ? Math.abs(Math.sin(t * 12)) * 0.06 : 0), -2.6 - r * 2); }
    else { const u = clamp(back * 1.15 - c * 0.04); s.position.set(lerp(44.5 + c * 0.6, 39.15 + c * 0.5, u), (u < 1 ? Math.abs(Math.sin(t * 9 + c)) * 0.05 : 0) + hop, lerp(-6.5, -3.4, u)); } });
  shot(ease(seg(t, 12.75, 18.2)), V(42.6, 2.15, 4.6), V(42.3, 2.0, 4.0), V(40.3, 1.2, -2.6), V(40.1, 1.15, -2.8)); squad.forEach(faceCam); faceCam(capStreet);
  paint(TOWN, cam);
  card(t, T(4, 'orders') - 0.15, W / 2, 470, 'FROM TRIAL TESTIMONY, SHORTENED', [['"ORDERS FROM', `bold 70px ${SERIFC}`], ['HIS MAJESTY"', `bold 70px ${SERIFC}`]], { w: 860, h: 260, hs: 32, a: 1 - seg(t, 16.4, 16.7) });
  if (t > T(5, 'ten')) tag('10 SOLDIERS', W / 2, 1440, { size: 64, scale: pop(t, T(5, 'ten')), bg: GOLD });
}
function s05(t) {        // L5b: TICKETS: THIRD CLASS
  town(); offStage(); sunAt(TL, 80, 0);
  const tb = T(5, 'buys') - 0.1;
  squad.forEach((s, i) => { s.visible = true; setTex(s, solNo); s.position.set(78.0 + i * 0.42, 0.6, 0.25 + (i % 2) * 0.12); });
  tickets.forEach((k, i) => { const u = seg(t, tb + i * 0.07, tb + i * 0.07 + 0.45); k.visible = u > 0; const a = V(76.1, 1.9, 1.2), b = V(78.0 + i * 0.42 + 0.18, 1.62, 0.5); const p = vlerp(a, b, u); p.y += Math.sin(u * Math.PI) * 0.6; k.position.copy(p); k.rotation.set(0.2, u * 6, 0.3 * Math.sin(u * 9)); });
  capStreet.visible = true; setTex(capStreet, capDown); capStreet.position.set(lerp(82.0, 82.6, seg(t, 18.2, 19.75)), 0.6, 0.6);
  shot(ease(seg(t, 18.2, 19.75)), V(80.4, 2.5, 8.2), V(80.3, 2.4, 7.6), V(80.1, 1.7, -1.2), V(80.2, 1.7, -1.2)); squad.forEach(faceCam); faceCam(capStreet);
  paint(TOWN, cam);
}
function s06(t) {        // L5c: FIX BAYONETS: ten blades snap on in rhythm
  town(); offStage(); sunAt(TL, 80, 0);
  const tf = T(5, 'fix') + 0.12;
  squad.forEach((s, i) => { s.visible = true; const on = t > tf + i * 0.06; setTex(s, on ? solBay : solNo); const j = on && t < tf + i * 0.06 + 0.15 ? 0.04 : 0; s.position.set(78.0 + i * 0.42, 0.6 + j, 0.25 + (i % 2) * 0.12); });
  shot(ease(seg(t, 19.75, 21.15)), V(79.2, 2.3, 4.6), V(79.5, 2.25, 4.3), V(79.0, 1.75, 0), V(79.4, 1.75, 0)); squad.forEach(faceCam);
  glints.forEach((g, i) => { const u = seg(t, tf + i * 0.06, tf + i * 0.06 + 0.35); g.material.opacity = u > 0 && u < 1 ? (1 - u) * 0.9 : 0; const s = squad[i]; const q = new THREE.Vector3(0.22, 1.84 * 0.93, 0.02).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.rotation.y).add(s.position); g.position.copy(q); g.scale.setScalar(0.35 + u * 0.4); });
  paint(TOWN, cam);
}
function s07(t) {        // L5d: LUNCH at an inn in Köpenick, rifles against the wall
  town(); offStage(); sunAt(TL, 120, 0, [-3, 8, 7]);
  shot(ease(seg(t, 21.15, 22.2)), V(120.4, 1.55, 3.0), V(120.2, 1.5, 2.7), V(120.0, 1.15, -0.6), V(120.0, 1.15, -0.6));
  diners.forEach((d, i) => { d.position.y = 0.05 + Math.abs(Math.sin(t * 7 + i * 1.3)) * 0.02; faceCam(d); });
  paint(TOWN, cam);
}
function s08(t) {        // L6: NOBODY IN OR OUT: sentries at every portal, the crowd pressed back
  town(); const press = ease(seg(t, T(6, 'nobody') - 0.1, T(6, 'nobody') + 0.6));
  crowd.forEach((c) => { const x = c.userData.home[0]; c.position.set(Math.sign(x) * Math.max(Math.abs(x), 1.5), 0, c.userData.home[1] + 0.8 * press); });
  sentries.forEach((s, i) => { if (i < 2) s.position.x = lerp(s.userData.home[0], s.userData.home[0] * 0.55, press); });
  shot(ease(seg(t, 22.2, 24.8)), V(0.9, 6.2, 15.5), V(0.6, 5.8, 14.2), V(0.1, 0.75, 1.0), V(0.0, 0.7, 1.0)); crowd.forEach(faceCam); sentries.forEach(faceCam);
  paint(TOWN, cam);
  if (t > 22.4) tag('KÖPENICK TOWN HALL', W / 2, 1450, { size: 44, scale: pop(t, 22.4) });
}
function s09(t) {        // L7: the mayor (from behind) demands a warrant
  office(); mayorB.visible = true; mayorB.position.set(0.15, 0, -0.75); handFlat.visible = true;
  capO.visible = true; setTex(capO, capFrontDown); capO.position.set(-0.1, 0, 1.75); solO.forEach((s, i) => { s.visible = true; s.position.set(i ? -0.55 : 0.35, 0, 1.55 + i * 0.1); });
  shot(ease(seg(t, 24.8, 26.55)), V(0.55, 1.62, -2.05), V(0.5, 1.58, -1.85), V(-0.15, 1.12, 1.6), V(-0.15, 1.12, 1.6)); [mayorB, capO, ...solO].forEach(faceCam);
  paint(OFF, cam);
  card(t, T(7, 'warrant') - 0.1, W / 2, 420, 'THE MAYOR ASKS FOR', [['A WARRANT?', `bold 84px ${SERIFC}`]], { w: 760, h: 220 });
}
function s10(t) {        // L8: "My soldiers are my credentials"
  office(); capO.visible = true; setTex(capO, t > T(8, 'soldiers') - 0.2 ? capFrontPoint : capFrontDown); capO.position.set(-0.05, 0, 1.45); solO.forEach((s, i) => { s.visible = true; s.position.set(i ? -0.72 : 0.42, 0, 1.9); });
  shot(ease(seg(t, 26.55, 28.9)), V(0.1, 1.32, -1.05), V(0.06, 1.3, -0.82), V(-0.15, 0.98, 1.6), V(-0.15, 0.96, 1.6)); [capO, ...solO].forEach(faceCam);
  paint(OFF, cam);
  card(t, T(8, 'my') - 0.1, W / 2, 1440, 'FROM TRIAL TESTIMONY, SHORTENED', [['"MY SOLDIERS ARE', `bold 70px ${SERIFC}`], ['MY CREDENTIALS"', `bold 70px ${SERIFC}`]], { w: 880, h: 260, hs: 32 });
}
function s11(t) {        // L9: the treasurer refuses until threatened with arrest
  office(); sunAt(OL, 10, 0, [-3, 7, 5]); treasB.visible = true; capC.visible = true; solC.forEach(s => s.visible = true);
  const shake = t > T(9, 'refuses') && t < T(9, 'refuses') + 0.7 ? Math.sin((t - T(9, 'refuses')) * 30) * 0.05 : 0; treasB.position.set(10.5 + shake, 0, 0.85);
  const step = ease(seg(t, T(9, 'threatened') - 0.15, T(9, 'threatened') + 0.35));
  capC.position.set(10.0, 0, -1.35); solC.forEach((s, i) => s.position.set(i ? 10.72 : 9.3, 0, lerp(-1.05, -0.62, step)));
  shot(ease(seg(t, 28.9, 32.15)), V(10.25, 1.75, 2.9), V(10.2, 1.7, 2.6), V(9.95, 1.15, -0.9), V(9.95, 1.15, -0.9)); [treasB, capC, ...solC].forEach(faceCam);
  paint(OFF, cam);
  stamp(t, T(9, 'refuses'), 'REFUSES', W / 2 - 120, 500, { size: 80, rot: -0.1 });
  if (t > T(9, 'threatened')) { const k = seg(t, T(9, 'threatened'), T(9, 'threatened') + 0.16); slipDraw(W / 2 + 40, 330, lerp(1.6, 1, eout(k)), 0.04, 'THREAT', [['OR YOU ARE ', false], ['ARRESTED', true], [' TOO', false]], 54, clamp(k * 3)); }
}
function s12(t) {        // L10: two bags of cash, a 1,000-mark note, seals; a receipt signed with a scrawl
  office(); sunAt(OL, 10, 0, [-3, 7, 5]); bags.forEach(b => b.visible = true);
  const t0 = 32.25;
  flyCoins.forEach((c, i) => { const u = seg(t, t0 + i * 0.06, t0 + i * 0.06 + 0.4); c.visible = u > 0 && u < 1; const b = bags[i % 2].position; const a = V(9.93 + ((i * 7) % 5 - 2) * 0.05, 0.95, -0.18 + ((i * 3) % 3 - 1) * 0.04); const p = vlerp(a, V(b.x, 0.78 + 0.22, b.z), u); p.y += Math.sin(u * Math.PI) * 0.14; c.position.copy(p); c.rotation.set(u * 9, u * 4, 0); });
  boxCoins.forEach((c, i) => c.visible = i >= 26 * seg(t, t0, t0 + 1.2));
  const nk = seg(t, 33.0, 33.45); note.visible = nk > 0 && nk < 1; note.position.set(lerp(9.93, bags[0].position.x, nk), 0.98 + Math.sin(nk * Math.PI) * 0.1, lerp(-0.12, bags[0].position.z, nk)); note.rotation.set(-1.0, 0, 0.3);
  bags.forEach((b, i) => { b.userData.tie.visible = t > 33.6; b.userData.seal.visible = t > 33.75 + i * 0.1; const sq = t > 33.6 && t < 33.8 ? 1 - 0.06 * Math.sin((t - 33.6) / 0.2 * Math.PI) : 1; b.scale.set(0.78, 0.78 * sq, 0.78); });
  const rk = seg(t, T(10, 'signs') - 0.25, T(10, 'signs')); receipt.visible = rk > 0; receipt.position.set(lerp(10.55, 10.08, eout(rk)), 0.786, 0.12); receipt.rotation.set(-Math.PI / 2, 0, 0.06);
  setReceipt(seg(t, T(10, 'signs') + 0.05, T(10, 'receipt') + 0.3));
  keys(t, [[32.15, V(10.12, 1.8, 0.95), V(10.14, 0.78, -0.16)], [33.8, V(10.13, 1.74, 0.92), V(10.15, 0.78, -0.12)], [34.5, V(10.12, 1.64, 1.02), V(10.13, 0.78, 0.07)], [36.95, V(10.12, 1.58, 0.96), V(10.13, 0.78, 0.09)]]);
  paint(OFF, cam);
  if (t > T(10, 'four')) tag('RECEIPT: 4,000.70 MARKS', W / 2, 1440, { size: 54, scale: pop(t, T(10, 'four')), bg: GOLD });
}
function s13(t) {        // L11: the mayor's carriage leaves under guard; the bags leave the other way
  town(); carriage.visible = true; capBags.visible = true;
  const go = ein(seg(t, T(11, 'mayor') - 0.1, 40.2)); carriage.position.set(1.7 + go * 6.0, 0, 2.9); wheels.forEach(w => w.rotation.z = -go * 10);
  horse.position.y = Math.abs(Math.sin(t * 8)) * 0.05 * (go > 0 && go < 1 ? 1 : 0);
  const w = seg(t, T(11, 'captain') - 0.25, 40.75); capBags.position.set(lerp(0.0, -1.9, w), Math.abs(Math.sin(t * 8)) * 0.03 * (w > 0 && w < 1 ? 1 : 0), lerp(1.4, 3.2, w));
  crowd.forEach((c) => { const x = c.userData.home[0]; c.position.set(Math.sign(x) * Math.max(Math.abs(x), 1.5), 0, c.userData.home[1] + 1.2); });
  shot(ease(seg(t, 36.95, 40.75)), V(0.8, 5.6, 14.0), V(0.0, 5.3, 13.2), V(0.6, 0.9, 1.6), V(-0.4, 0.9, 1.8)); crowd.forEach(faceCam); sentries.forEach(faceCam); faceCam(capBags);
  paint(TOWN, cam);
  if (t > T(11, 'guard')) { const [x, y] = project(V(carriage.position.x, 2.6, 3.0), cam); tag('TO THE NEUE WACHE, BERLIN →', clamp(x, 300, 780), y - 40, { size: 38, scale: pop(t, T(11, 'guard')) }); }
  if (t > T(11, 'bags') - 0.1) { const [x, y] = project(V(capBags.position.x, 2.3, capBags.position.z), cam); tag('← THE CASH', x, y - 40, { size: 42, scale: pop(t, T(11, 'bags') - 0.1), bg: GOLD }); }
}
function s14(t) {        // L12: but look at the proof (the lens arrives)
  desk(); mag.visible = true; const m = eout(seg(t, 40.75, 41.6)); mag.position.set(lerp(4.0, -1.1, m), 0.9, lerp(3.4, -1.2, m));
  shot(ease(seg(t, 40.75, 42.3)), V(0.3, 7.6, 3.6), V(0.0, 6.6, 2.6), V(0, 0, -0.3), V(-0.4, 0, -0.6));
  paint(DESK, cam);
}
function s15(t) {        // L13: no warrant; a false name on the receipt
  desk(); mag.visible = true; const mv = ease(seg(t, 43.1, 43.6)); mag.position.set(lerp(-1.1, 0.8, mv), 0.9, lerp(-1.2, 1.45, mv));
  aim(cam, vlerp(V(-0.6, 4.4, 1.2), V(0.6, 4.2, 3.6), mv), vlerp(V(-1.05, 0, -1.0), V(0.75, 0, 1.3), mv));
  paint(DESK, cam);
  const [ox, oy] = project(V(-1.1, 0, -1.2), cam);
  if (t < 43.4 && t > T(13, 'no') - 0.05) { tag('ARREST WARRANT:', ox, oy - 120, { size: 46, scale: pop(t, T(13, 'no') - 0.05) }); stamp(t, T(13, 'no') + 0.1, 'NONE', ox, oy + 40, { size: 110, rot: -0.1 }); }
  const [rx, ry] = project(V(0.8, 0, 1.5), cam);
  if (t > T(13, 'false')) stamp(t, T(13, 'false'), 'FALSE NAME', rx + 170, ry - 70, { size: 62, rot: -0.12 });
}
function s16(t) {        // L14: the coat came from a junk dealer in Potsdam
  desk(); unfold(shop, eback(seg(t, 44.95, 45.55)));
  shot(ease(seg(t, 44.95, 47.45)), V(9.6, 2.5, 6.2), V(9.2, 2.3, 5.0), V(9.0, 1.7, 0.0), V(9.1, 1.65, 0.0));
  rail.forEach((s, i) => { s.lookAt(cam.position.x, s.getWorldPosition(new THREE.Vector3()).y, cam.position.z); s.rotation.z = 0.03 * Math.sin(t * 2 + i); });
  const p = rail[2].getWorldPosition(new THREE.Vector3()); coatGlow.position.set(p.x, p.y + 0.9, p.z - 0.05); coatGlow.material.opacity = 0.55 * seg(t, T(14, 'coat') - 0.1, T(14, 'coat') + 0.4);
  paint(DESK, cam);
  if (t > T(14, 'potsdam')) tag('JUNK DEALER, POTSDAM', W / 2, 1420, { size: 50, scale: pop(t, T(14, 'potsdam')) });
  if (t > T(14, 'dealer')) tag('BOUGHT 8 OCT 1906', W / 2 + 120, 1530, { size: 38, scale: pop(t, T(14, 'dealer')), rot: 0.03 });
}
function s17(t) {        // L15: the empty coat above a cobbler's bench: Wilhelm Voigt, shoemaker, out of prison
  desk(); unfold(cob, eback(seg(t, 47.45, 48.05)));
  hammer.rotation.z = t > 48.6 && t < 49.6 ? -0.5 * Math.abs(Math.sin((t - 48.6) * 9)) : 0;
  shot(ease(seg(t, 47.45, 50.9)), V(-8.6, 2.2, 5.6), V(-8.75, 2.05, 4.6), V(-8.8, 1.45, 0.0), V(-8.8, 1.45, 0.0));
  hungCoat.lookAt(cam.position.x, hungCoat.getWorldPosition(new THREE.Vector3()).y, cam.position.z);
  paint(DESK, cam);
  card(t, T(15, 'wilhelm') - 0.1, W / 2, 330, 'THE "CAPTAIN" WAS', [['WILHELM VOIGT,', `bold 66px ${SERIFC}`], ['SHOEMAKER', `bold 66px ${SERIFC}`, RED]], { w: 820, h: 250 });
  card(t, T(15, 'ex-convict') - 0.05, W / 2, 1420, 'EX-CONVICT', [['OUT OF PRISON FEB 1906', '900 42px Inter'], ['AFTER A 15-YEAR SENTENCE', '900 42px Inter']], { w: 760, h: 190, rot: 0.015 });
}
const hubXY = (p) => project(V(p.x, p.y, 0.2), cam);
function s18(t) {        // L16-18: the circle of obedience: paper gears pass the authority stamp; the empty coat at the centre
  gears(t);
  keys(t, [[50.9, V(-0.9, -0.1, 10.8), V(-0.85, -0.5, 0)], [52.4, V(-0.95, -0.15, 10.4), V(-0.9, -0.52, 0)], [54.0, V(0.9, -0.1, 10.7), V(0.85, -0.5, 0)], [57.4, V(0.8, -0.15, 10.3), V(0.8, -0.52, 0)], [58.3, V(0.3, -0.2, 11.2), V(0.2, -0.55, 0)], [END, V(0, -0.1, 13.6), V(0, -0.55, 0)], [DUR, V(0, -0.1, 14.2), V(0, -0.55, 0)]]);
  paint(GEAR, cam, 1, t > END + 0.1 ? `brightness(${1 - 0.25 * seg(t, END + 0.1, END + 0.4)})` : 'none');
  if (t >= END) return;
  const S = hubXY(PI_.SOLDIERS), M = hubXY(PI_.MAYOR), P = hubXY(PI_.POLICE);
  const mark = (xy, t0, up) => { if (t > t0) stamp(t, t0, 'OBEYED', xy[0] + 10, xy[1] + (up ? -122 : 118), { size: 38, rot: -0.1, from: 1.8 }); };
  const hr = Math.hypot(project(V(PI_.SOLDIERS.x + 0.5, PI_.SOLDIERS.y, 0.2), cam)[0] - S[0], 0) + 6;
  const pass = (A, B, t0, t1, bend) => { const k = seg(t, t0, t1); if (k <= 0) return; const Pq = arrow2(A[0], A[1], B[0], B[1], Math.min(1, k * 1.25), GOLD, bend, hr); if (k < 1) { const [x, y] = Pq(eout(k)); seal(x, y, 0.9); } };
  mark(S, 51.0);
  pass(S, M, 51.55, 52.15, 90); mark(M, 52.15, true);
  const ts = T(17, 'the') + 0.05; pass(S, P, ts, ts + 0.6, -90); mark(P, ts + 0.6, true);
  if (t > T(17, 'prosecutor') - 0.05 && t < T(18, 'obedience') - 0.1) tag('THE PROSECUTOR, 1 DEC 1906', W / 2, 1440, { size: 42, scale: pop(t, T(17, 'prosecutor') - 0.05) });
  const dq = T(17, 'stopped'), land = T(17, 'obeyed') + 0.05;
  if (t > dq && t < land + 0.35) { const a = t < land ? 1 : 1 - seg(t, land, land + 0.35); const s = pop(t, dq) * (t < land ? 1 : 1 + seg(t, land, land + 0.35)); ctx.save(); ctx.globalAlpha = a; tag('?', S[0] + 120, S[1] - 50, { size: 70, scale: s, rot: 0.08, color: RED2 }); ctx.restore(); }
  pass(P, S, land - 0.55, land, -90);
  if (t > land && t < land + 0.5) { ctx.save(); ctx.globalAlpha = 1 - seg(t, land, land + 0.5); ctx.strokeStyle = GOLD; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(S[0], S[1], 70 + 60 * seg(t, land, land + 0.5), 0, 7); ctx.stroke(); ctx.restore(); }
  if (t > 58.25) {                           // the stamp keeps travelling among them, never to the centre
    const ring = [S, M, S, P, S]; const u = (t - 58.25) / 0.55; const i = Math.floor(u) % 4, f = u - Math.floor(u);
    const A = ring[i], B = ring[i + 1], bend = (i % 2 ? -1 : 1) * 80, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / L * bend, cy = my + dx / L * bend, e = ease(f); seal((1 - e) * (1 - e) * A[0] + 2 * (1 - e) * e * cx + e * e * B[0], (1 - e) * (1 - e) * A[1] + 2 * (1 - e) * e * cy + e * e * B[1], 0.8);
  }
  if (t > T(18, 'proof')) { const [cx, cy] = project(V(0, 0.1, 0.42), cam); const k = seg(t, T(18, 'proof'), T(18, 'proof') + 0.5); ctx.save(); ctx.globalAlpha = 0.9 * (1 - 0.4 * k); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.ellipse(cx, cy, 130 + 30 * k, 230 + 30 * k, 0, 0, 7); ctx.stroke(); ctx.restore(); }
}

// ===================================================================================== TIMELINE
for (const [t0, parts, x, y, hold] of [[T(3, 'stopped') - 0.05, [['HALT', true]], W / 2, 560, 1.0], [T(5, 'buys') - 0.05, [['TICKETS: ', false], ['THIRD CLASS', true]], W / 2, 470, 1.05], [T(5, 'fix'), [['FIX ', false], ['BAYONETS', true]], W / 2, 480, 1.0], [T(5, 'lunch') - 0.1, [['LUNCH', true]], W / 2, 520, 0.7], [T(6, 'nobody') - 0.05, [['NOBODY', true], [' IN OR OUT', false]], W / 2, 520, 1.4]])
  SLIPS.push({ t0, parts, x, y, hold, size: parts.map(p => p[0]).join('').length > 14 ? 62 : 76 });
const SHOTS = [[0, s01], [3.66, s02], [10.2, s03], [12.75, s04], [18.2, s05], [19.75, s06], [21.15, s07], [22.2, s08], [24.8, s09], [26.55, s10], [28.9, s11], [32.15, s12], [36.95, s13], [40.75, s14], [42.3, s15], [44.95, s16], [47.45, s17], [50.9, s18]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.16);
  finish(t, { flash: fl, caps: t < END, overlay: () => { if (t < 3.66) headline(t); masthead(t); if (t >= 10.2 && t < 24.8) slips(t); endCard(t); } });
}
window.frame = frame; window.DUR = DUR; window.ready = true;
