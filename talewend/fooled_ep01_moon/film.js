// FOOLED, episode 1: the Moon hoax of 1835 (Talewend). window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, glow, canvasTex, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, GOLD } from './core.js';
import { SERIF, SERIFC, paper, columns, newsprint, cut, readerTex, bisonTex, goatTex, beaverTex, hutTex, batBodyTex, batWingTex, silhouetteTex, stand, flatPlane } from './fworld.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const DUR = TM.dur;
const cam = camera(46);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k));
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const tag3 = (t, v, txt, t0, o = {}) => { const s = pop(t, t0); if (s <= 0) return; const [x, y] = project(v, cam); tag(txt, x + (o.dx ?? 0), y + (o.dy ?? 0), Object.assign({ scale: s }, o)); };

// ===================================================================================== CITY (night, 1835 New York in printed paper)
const CITY = new THREE.Scene(); CITY.background = new THREE.Color(0x121626); CITY.fog = new THREE.Fog(0x121626, 30, 90);
lights(CITY, { sky: 0x8A9AC8, ground: 0x2A2030, hemi: 0.9, sun: 0xE8E4FF, sunI: 1.4, pos: [8, 16, -6], span: 12 });
const moonTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#EFE6CF'; g.fillRect(0, 0, w, h); const r = rnd(8); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(150,135,110,${0.15 + r() * 0.25})`; g.beginPath(); g.arc(r() * w, r() * h, 8 + r() * 40, 0, 7); g.fill(); } });
const moon = mesh(new THREE.SphereGeometry(7, 40, 30), new THREE.MeshBasicMaterial({ map: moonTex }), { cast: false, recv: false, p: [12, 20, -45], to: CITY });
glow(0xFFF4D8, 34, { p: [12, 20, -46], to: CITY, a: 0.55 });
const starG = new THREE.BufferGeometry(); const sr = rnd(3); const sp = []; for (let i = 0; i < 500; i++) sp.push((sr() - 0.5) * 160, 8 + sr() * 70, -60 - sr() * 20); starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
CITY.add(new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xF2EADB, size: 0.35, sizeAttenuation: true })));
const NP = [newsprint(1), newsprint(2), newsprint(3), newsprint(4)];
box(16, 0.4, 12, toon('#FFFFFF', { map: NP[0] }), { p: [0, -0.2, 0], to: CITY });                             // the rooftop
box(16.4, 0.5, 0.4, toon('#5A4A44'), { p: [0, 0.25, 6], to: CITY }); box(0.3, 1.2, 0.3, toon('#5A4A44'), { p: [-7.6, 0.6, 6], to: CITY });
const br = rnd(11);
for (let i = 0; i < 26; i++) {                                                                                     // the paper skyline
  const x = -30 + i * 2.4 + (br() - 0.5), z = -8 - br() * 22, h = 4 + br() * 12, w = 1.8 + br() * 1.6;
  const tex = NP[i % 4].clone(); tex.needsUpdate = true; tex.repeat.set(w / 3, h / 3);
  box(w, h, 1.8 + br() * 2, toon(br() < 0.5 ? '#E9DEC6' : '#D8CBB0', { map: tex }), { p: [x, h / 2 - 6, z], to: CITY, cast: false });
  for (let k = 0; k < 4; k++) if (br() < 0.6) mesh(new THREE.PlaneGeometry(0.35, 0.5), new THREE.MeshBasicMaterial({ color: 0xFFD27A }), { cast: false, recv: false, p: [x + (br() - 0.5) * w * 0.6, h - 6 - 1 - k * 1.6, z + 1.05], to: CITY });
}
const chimneys = [[-5, 3], [5.5, -3.5]].map(([x, z]) => box(0.8, 1.6, 0.8, toon('#7A4A3A'), { p: [x, 0.8, z], to: CITY }));
const readerUp = readerTex(true), readerDown = readerTex(false);
const reader = stand(CITY, readerUp, 1.7, 3.4); reader.position.set(-0.45, 0, 1.6);
const printTex = paper(512, 640, (g, w, h) => {                       // a lithograph sold with the story: winged people
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(16, 16, w - 32, h - 32);
  g.fillStyle = '#C9D3DE'; g.fillRect(28, 28, w - 56, 380); g.fillStyle = '#7E8F6A'; g.beginPath(); g.moveTo(28, 408); g.lineTo(28, 330); g.quadraticCurveTo(200, 280, 484, 340); g.lineTo(484, 408); g.closePath(); g.fill();
  const wing = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#3A2C2A'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-70, -30); g.lineTo(-55, 10); g.lineTo(-30, 0); g.lineTo(-20, 30); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, 0); g.lineTo(70, -30); g.lineTo(55, 10); g.lineTo(30, 0); g.lineTo(20, 30); g.closePath(); g.fill(); g.fillStyle = '#C9965A'; g.beginPath(); g.arc(0, -18, 10, 0, 7); g.fill(); g.fillStyle = '#8A6A4A'; g.fillRect(-7, -8, 14, 34); g.restore(); };
  wing(150, 150, 1.4); wing(330, 110, 1.0); wing(380, 240, 1.2); wing(230, 280, 0.8);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = `bold 34px ${SERIF}`; g.fillText('LUNAR INHABITANTS', w / 2, 470); g.font = `italic 26px ${SERIF}`; g.fillText('as described in The Sun', w / 2, 512); columns(g, 40, 540, w - 80, 70, 3, 5, { lh: 8 });
});
const print = flatPlane(CITY, printTex, 1.25, 1.56, { p: [0.75, 1.55, 3.3], r: [0, -0.3, 0.05], recv: false });
// imagined winged people crossing the Moon (shot 5b)
const flyers = Array.from({ length: 5 }, () => { const g = new THREE.Group(); CITY.add(g); const b = flatPlane(g, batBodyTex(), 0.5, 1.0, { alpha: true, to: g }); const wl = flatPlane(g, batWingTex(), 1.0, 0.8, { alpha: true, to: g }), wr = flatPlane(g, batWingTex(), 1.0, 0.8, { alpha: true, to: g }); wl.position.set(-0.5, 0.15, -0.01); wr.position.set(0.5, 0.15, -0.01); wr.scale.x = -1; g.userData = { wl, wr }; g.visible = false; g.scale.setScalar(2.6); return g; });

// ===================================================================================== DESK (the giant front page and the evidence)
const DESK = new THREE.Scene(); DESK.background = new THREE.Color(0x1A1214);
const DL = lights(DESK, { sky: 0xFFF1D8, ground: 0x3A2420, hemi: 1.15, sun: 0xFFE3B8, sunI: 2.1, pos: [-6, 14, 8], span: 14 });
const wood = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3A2420'; g.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 50; i++) { g.strokeStyle = `rgba(20,10,8,${0.2 + r() * 0.3})`; g.lineWidth = 1 + r() * 3; g.beginPath(); const y = r() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 5); g.stroke(); } }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(4, 3);
box(40, 0.6, 28, toon('#FFFFFF', { map: wood }), { p: [0, -0.3, 0], to: DESK });
const frontTex = paper(1024, 1450, (g, w, h) => {
  g.fillStyle = INK; g.textAlign = 'center';
  g.font = `bold 150px ${SERIF}`; g.fillText('THE SUN.', w / 2, 175);
  g.fillRect(40, 205, w - 80, 4); g.font = `24px ${SERIF}`; g.fillText('NEW-YORK, TUESDAY, AUGUST 25, 1835.                         PRICE ONE CENT.', w / 2, 238); g.fillRect(40, 252, w - 80, 2);
  g.font = `bold 58px ${SERIFC}`; g.fillText('GREAT ASTRONOMICAL', w / 2, 330); g.fillText('DISCOVERIES', w / 2, 395);
  g.font = `bold 34px ${SERIF}`; g.fillText('LATELY MADE', w / 2, 445); g.fillText('BY SIR JOHN HERSCHEL, L.L.D. F.R.S. &c.', w / 2, 490);
  g.font = `italic 28px ${SERIF}`; g.fillText('At the Cape of Good Hope.', w / 2, 532);
  g.font = `italic 26px ${SERIF}`; g.fillText('[From Supplement to the Edinburgh Journal of Science.]', w / 2, 580); g.fillRect(40, 600, w - 80, 2);
  columns(g, 40, 625, w - 80, h - 670, 5, 21, { lh: 13 });
}, { seed: 9 });
const PAGE_W = 6, PAGE_H = 8.5;
const page = flatPlane(DESK, frontTex, PAGE_W, PAGE_H, { r: [-Math.PI / 2, 0, 0], p: [0, 0.02, 0] });
const pages2 = [1, 2, 3].map(i => flatPlane(DESK, newsprint(30 + i, 512, 700), PAGE_W * 0.98, PAGE_H * 0.98, { r: [-Math.PI / 2, 0, 0.06 * i - 0.1], p: [0.1 * i, 0.012 - 0.003 * i, 0.08 * i] }));
// pop-ups on the page (each a group that unfolds from flat)
const popG = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0.03, z); DESK.add(g); g.visible = false; return g; };
const unfold = (g, k) => { g.visible = k > 0.01; g.rotation.x = -(1 - clamp(k)) * Math.PI / 2; };
// telescope with mount and a faceless astronomer
const scope = popG(0.4, -1.6); scope.scale.setScalar(0.72);
const tube = new THREE.Group(); tube.position.set(0, 1.6, 0); tube.rotation.z = 0.75; scope.add(tube);
cyl(0.32, 0.38, 3.4, toon('#C9A14A'), { r: [0, 0, 0], to: tube }, 24); cyl(0.42, 0.42, 0.25, toon('#8A6A2A'), { p: [0, 1.6, 0], to: tube }, 24); cyl(0.27, 0.27, 0.6, toon('#8A6A2A'), { p: [0, -1.8, 0], to: tube }, 16);
[[-0.6, 0.6], [0.6, 0.6], [0, -0.7]].forEach(([x, z]) => cyl(0.05, 0.05, 1.8, toon('#4A3424'), { p: [x * 0.6, 0.8, z * 0.6], r: [z * 0.35, 0, -x * 0.35], to: scope }, 8));
const astro = stand(DESK, silhouetteTex(), 0.6, 1.2); scope.add(astro); astro.position.set(-1.3, 0, 0.6);
// creatures
const bisons = [0, 1, 2].map(i => { const g = popG(-2.1 + i * 0.7, -0.2 + (i % 2) * 0.45); const s = stand(DESK, bisonTex(), 1.3, 0.81); g.add(s); s.position.set(0, 0, 0); return g; });
const goat = popG(1.7, 0.2); { const s = stand(DESK, goatTex(), 1.1, 0.99); goat.add(s); }
const hut = popG(1.4, 1.5); { const s = stand(DESK, hutTex(), 1.4, 1.12); hut.add(s); }
const fire = glow(0xFF9A3C, 0.9, { p: [1.4, 0.25, 1.65], to: DESK, a: 0 });
const beaver = popG(0.2, 1.7); { const s = stand(DESK, beaverTex(), 0.62, 1.0); beaver.add(s); }
// winged people rising from the page
const bats = [0, 1, 2].map(i => { const g = new THREE.Group(); DESK.add(g); g.visible = false; const b = flatPlane(g, batBodyTex(), 0.45, 0.9, { alpha: true, to: g, cast: true }); const wl = flatPlane(g, batWingTex(), 0.95, 0.76, { alpha: true, to: g }), wr = flatPlane(g, batWingTex(), 0.95, 0.76, { alpha: true, to: g }); wl.position.set(-0.47, 0.12, -0.01); wr.position.set(0.47, 0.12, -0.01); wr.scale.x = -1; g.userData = { wl, wr }; return g; });
// stacks of reprinted papers
const stacks = Array.from({ length: 14 }, (_, i) => { const r = rnd(40 + i); const h = 0.6 + r() * 1.8; const m = box(1.5, h, 2.0, toon('#FFFFFF', { map: NP[i % 4] }), { p: [(i % 2 ? -1 : 1) * (3.6 + r() * 1.8), h / 2, -5 + (i >> 1) * 1.55 + r() * 0.3], r: [0, r() * 0.6 - 0.3, 0], to: DESK }); m.userData = { h, t: i * 0.12 }; m.visible = false; return m; });
// the evidence on the desk: a letter with a quill, the journal, the author card, the sea chart, the 1837 letter
const letterTex = paper(640, 820, (g, w, h) => { g.strokeStyle = 'rgba(40,30,60,0.75)'; g.lineWidth = 3; const r = rnd(4); for (let y = 90; y < h - 60; y += 46) { g.beginPath(); let x = 50; g.moveTo(x, y); while (x < w - 60) { const s = 10 + r() * 16; g.quadraticCurveTo(x + s / 2, y - 8 - r() * 10, x + s, y + (r() - 0.5) * 3); x += s; } g.stroke(); }
  g.fillStyle = 'rgba(255,250,240,0.85)'; g.fillRect(40, 360, w - 80, 120); g.fillStyle = '#2A2040'; g.textAlign = 'center'; g.font = `italic 44px ${SERIF}`; g.fillText('"...for forty eight hours"', w / 2, 435); }, { bg: '#EFE4CC', seed: 6 });
const letter = flatPlane(DESK, letterTex, 2.6, 3.3, { r: [-Math.PI / 2, 0, 0.12], p: [-9, 0.03, 1.5] });
const quill = new THREE.Group(); quill.position.set(-7.9, 0.1, 2.6); quill.rotation.set(0, 0.7, 0); DESK.add(quill);
cyl(0.025, 0.01, 1.6, toon('#E8DCC4'), { r: [0, 0, Math.PI / 2], to: quill }, 6); flatPlane(DESK, cut(256, 64, (g) => { g.fillStyle = '#F4EEE2'; g.beginPath(); g.ellipse(128, 32, 124, 26, 0, 0, 7); g.fill(); g.strokeStyle = '#9A8E78'; g.lineWidth = 2; g.beginPath(); g.moveTo(4, 32); g.lineTo(252, 32); g.stroke(); }), 1.4, 0.36, { alpha: true, to: quill, p: [0.1, 0.03, 0], r: [-Math.PI / 2, 0, 0] });
const journalTex = paper(640, 860, (g, w, h) => { g.fillStyle = '#2E4A3A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#C9A14A'; g.lineWidth = 6; g.strokeRect(30, 30, w - 60, h - 60); g.fillStyle = '#E9D9A8'; g.textAlign = 'center'; g.font = `bold 52px ${SERIF}`; g.fillText('THE', w / 2, 200); g.fillText('EDINBURGH', w / 2, 270); g.fillText('JOURNAL', w / 2, 340); g.font = `bold 40px ${SERIF}`; g.fillText('OF SCIENCE', w / 2, 400); g.font = `italic 28px ${SERIF}`; g.fillText('Supplement', w / 2, 470); }, { vignette: false });
const journal = flatPlane(DESK, journalTex, 2.4, 3.2, { r: [-Math.PI / 2, 0, -0.1], p: [9, 0.03, -3] });
const authorTex = paper(640, 300, (g, w, h) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = `italic 34px ${SERIF}`; g.fillText('the eyewitness, by The Sun\'s account:', w / 2, 90); g.font = `bold 64px ${SERIF}`; g.fillText('Dr. Andrew Grant', w / 2, 180); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(20, 20, w - 40, h - 40); });
const author = flatPlane(DESK, authorTex, 2.6, 1.22, { r: [-Math.PI / 2, 0, 0.05], p: [9, 0.03, 2.2], alpha: true });
const dR = rnd(77); const dust = Array.from({ length: 70 }, (_, i) => { const m = box(0.04, 0.015, 0.04, toon(INK), { to: DESK, cast: false }); m.userData = [dR() - 0.5, dR() - 0.5, dR(), dR()]; m.visible = false; return m; });
const chartTex = paper(1000, 1200, (g, w, h) => {
  g.fillStyle = '#C9D6DC'; g.fillRect(20, 20, w - 40, h - 40); g.strokeStyle = 'rgba(40,70,90,0.35)'; g.lineWidth = 2; for (let y = 60; y < h; y += 40) { g.beginPath(); for (let x = 20; x < w - 20; x += 20) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 4); g.stroke(); }
  g.fillStyle = '#D9C9A0'; g.strokeStyle = INK; g.lineWidth = 4;
  g.beginPath(); g.moveTo(20, 60); g.lineTo(330, 60); g.lineTo(300, 260); g.lineTo(380, 330); g.lineTo(330, 520); g.lineTo(420, 700); g.lineTo(470, 900); g.lineTo(420, 1180); g.lineTo(20, 1180); g.closePath(); g.fill(); g.stroke();      // the Americas
  g.beginPath(); g.moveTo(980, 120); g.lineTo(700, 150); g.lineTo(620, 330); g.lineTo(640, 520); g.lineTo(780, 600); g.lineTo(830, 820); g.lineTo(860, 1000); g.lineTo(900, 1060); g.lineTo(980, 1000); g.closePath(); g.fill(); g.stroke();   // Africa
  g.setLineDash([16, 14]); g.strokeStyle = RED; g.lineWidth = 7; g.beginPath(); g.moveTo(330, 250); g.bezierCurveTo(560, 420, 520, 820, 880, 1040); g.stroke(); g.setLineDash([]);
  const pin = (x, y, s) => { g.fillStyle = RED; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); g.fillStyle = INK; g.font = `bold 40px ${SERIF}`; g.textAlign = 'center'; g.fillText(s, x, y - 30); };
  pin(330, 250, 'NEW YORK'); g.fillStyle = RED; g.beginPath(); g.arc(880, 1040, 16, 0, 7); g.fill(); g.fillStyle = INK; g.font = `bold 40px ${SERIF}`; g.textAlign = 'right'; g.fillText('CAPE OF', 850, 1100); g.fillText('GOOD HOPE', 850, 1148);
});
const chart = flatPlane(DESK, chartTex, 5.0, 6.0, { r: [-Math.PI / 2, 0, 0], p: [-1, 0.025, -11] });
const envelope = flatPlane(DESK, paper(160, 110, (g, w, h) => { g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.beginPath(); g.moveTo(4, 4); g.lineTo(w / 2, h / 2); g.lineTo(w - 4, 4); g.stroke(); g.fillStyle = RED; g.beginPath(); g.arc(w / 2, h / 2, 12, 0, 7); g.fill(); }), 0.5, 0.34, { r: [-Math.PI / 2, 0, 0], p: [0, 0.05, 0] });
const letter37Tex = paper(760, 900, (g, w, h) => { g.strokeStyle = 'rgba(40,30,60,0.7)'; g.lineWidth = 3; const r = rnd(12); for (let y = 80; y < h - 60; y += 44) { if (y > 330 && y < 600) continue; g.beginPath(); let x = 50; g.moveTo(x, y); while (x < w - 60) { const s = 10 + r() * 16; g.quadraticCurveTo(x + s / 2, y - 8 - r() * 10, x + s, y + (r() - 0.5) * 3); x += s; } g.stroke(); }
  g.fillStyle = '#2A2040'; g.textAlign = 'center'; g.font = `italic 44px ${SERIF}`; ['"I have been pestered', 'from all quarters with', 'that ridiculous hoax', 'about the moon"'].forEach((s, i) => g.fillText(s, w / 2, 380 + i * 58)); g.font = `italic 30px ${SERIF}`; g.fillText('Postscript, 1837', w / 2, 860); }, { bg: '#EFE4CC', seed: 13 });
const letter37 = flatPlane(DESK, letter37Tex, 2.8, 3.3, { r: [-Math.PI / 2, 0, -0.08], p: [9, 0.03, 7.5] });
// magnifying glass
const mag = new THREE.Group(); DESK.add(mag); mesh(new THREE.TorusGeometry(1.1, 0.09, 12, 40), toon('#C9A14A'), { to: mag }); mesh(new THREE.CircleGeometry(1.05, 40), new THREE.MeshBasicMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.25, side: THREE.DoubleSide }), { to: mag, cast: false }); cyl(0.09, 0.11, 1.6, toon('#3A2420'), { p: [0, -1.9, 0], to: mag }, 10); mag.rotation.x = -Math.PI / 2; mag.visible = false;
// observatory with the giant lens
const obs = popG(-0.6, 0.4);
cyl(1.1, 1.1, 1.2, toon('#E6DCC8', { map: NP[2] }), { p: [0, 0.6, 0], to: obs }, 28); mesh(new THREE.SphereGeometry(1.15, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon('#9AA3AA'), { p: [0, 1.2, 0], to: obs });
const lens = new THREE.Group(); lens.position.set(1.8, 1.6, 0.6); obs.add(lens); mesh(new THREE.TorusGeometry(0.55, 0.08, 10, 30), toon('#C9A14A'), { to: lens }); mesh(new THREE.CircleGeometry(0.52, 30), new THREE.MeshBasicMaterial({ color: 0xBFE6FF, transparent: true, opacity: 0.45, side: THREE.DoubleSide }), { to: lens, cast: false }); lens.rotation.y = -0.9;
const beam = mesh(new THREE.ConeGeometry(0.5, 2.0, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFF2B0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), { cast: false, recv: false, to: obs });
beam.position.set(0.9, 1.25, 0.3); beam.rotation.set(0, 0, Math.PI / 2 + 0.5);
const flames = Array.from({ length: 7 }, (_, i) => glow(i % 2 ? 0xFF7A2A : 0xFFC04A, 0.8, { p: [0.4 + (i % 3) * 0.3, 0.3 + (i % 4) * 0.3, 0.9], to: obs, a: 0 }));

function desk(t) {
  [scope, ...bisons, goat, hut, beaver, obs].forEach(g => g.visible = false); fire.material.opacity = 0; bats.forEach(b => b.visible = false);
  stacks.forEach(s => s.visible = false); mag.visible = false; dust.forEach(d => d.visible = false); author.visible = true; author.material.opacity = 1; envelope.visible = false;
  beam.material.opacity = 0; flames.forEach(f => f.material.opacity = 0); fov(46);
}
function city(t, up = true) { reader.userData.m.material.map = up ? readerUp : readerDown; flyers.forEach(f => f.visible = false); print.visible = true; fov(46); }
const flap = (g, t, ph = 0) => { const a = 0.5 * Math.sin(t * 14 + ph); g.userData.wl.rotation.y = a; g.userData.wr.rotation.y = -a; };

// ===================================================================================== OVERLAYS
function masthead(t) {
  const a = 1 - seg(t, 58.8, 59.05); if (a <= 0 || t < 3.0) return;
  ctx.save(); ctx.globalAlpha = a * clamp((t - 3.0) / 0.25); ctx.translate(46, 120);
  ctx.fillStyle = 'rgba(10,6,6,0.4)'; ctx.fillRect(7, 9, 262, 92); ctx.fillStyle = RED; ctx.fillRect(0, 0, 262, 92); ctx.fillStyle = PAPER; ctx.fillRect(6, 6, 250, 3); ctx.fillRect(6, 83, 250, 3);
  ctx.fillStyle = PAPER; ctx.font = `bold 50px ${SERIF}`; ctx.textBaseline = 'middle'; ctx.fillText('FOOLED', 22, 48);
  ctx.restore(); ctx.save(); ctx.globalAlpha = a * clamp((t - 3.0) / 0.25); tag('No. 1', 372, 166, { size: 30, rot: 0.03 }); ctx.restore();
}
function headline(t) {                     // frame 0 hook card
  const k = seg(t, 2.85, 3.15); if (k >= 1) return; const y = -ein(k) * 420;
  ctx.save(); ctx.translate(W / 2, 300 + y); ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-470 + 10, -150 + 12, 940, 300); ctx.fillStyle = PAPER; ctx.fillRect(-470, -150, 940, 300);
  ctx.fillStyle = INK; ctx.fillRect(-440, -126, 880, 5); ctx.fillRect(-440, 120, 880, 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = RED; ctx.font = '900 34px Inter'; ctx.fillText('NEW YORK, AUGUST 1835', 0, -92);
  ctx.fillStyle = INK; ctx.font = `bold 92px ${SERIFC}`; ctx.fillText('WINGED PEOPLE', 0, -14); ctx.fillText('ON THE MOON', 0, 78); ctx.restore();
  ctx.save(); ctx.globalAlpha = 1 - k; tag('dramatized reader', 230, 1430, { size: 34, rot: 0.02 }); ctx.restore();
}
function stamp(t, t0, text, x, y, o = {}) {
  const k = seg(t, t0, t0 + 0.16); if (k <= 0) return; const s = lerp(o.from ?? 2.3, 1, eout(k));
  ctx.save(); ctx.globalAlpha = (o.a ?? 1) * clamp(k * 3); ctx.translate(x + (o.dx ?? 0), y + (o.dy ?? 0)); ctx.rotate(o.rot ?? -0.14); ctx.scale(s * (o.scale ?? 1), s * (o.scale ?? 1));
  ctx.font = `900 ${o.size ?? 96}px Inter`; const w = ctx.measureText(text).width + 80, h = (o.size ?? 96) * 1.6;
  ctx.strokeStyle = o.color ?? RED2; ctx.lineWidth = 12; ctx.fillStyle = 'rgba(242,234,219,0.15)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 10); ctx.stroke();
  ctx.fillStyle = o.color ?? RED2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6);
  if (o.sub) { ctx.font = `800 ${(o.size ?? 96) * 0.36}px Inter`; ctx.fillText(o.sub, 0, h / 2 + 34); }
  ctx.globalCompositeOperation = 'destination-out'; const r = rnd(text.length * 7); for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; ctx.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, 4 + r() * 10, 3 + r() * 6); }
  ctx.restore();
}
function endCard(t) {
  const t0 = 59.05; if (t < t0) return;
  stamp(t, t0, 'EXPOSED', W / 2, 640, { size: 150, rot: -0.12 });
  const b = eback(seg(t, t0 + 0.45, t0 + 0.75)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 290 - (1 - b) * 400); ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = PAPER; ctx.fillRect(-330, -70, 660, 140);
    ctx.fillStyle = INK; ctx.fillRect(-310, -52, 620, 4); ctx.fillRect(-310, 48, 620, 4); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold 52px ${SERIF}`; ctx.fillStyle = INK; ctx.fillText('HOAXES EXPOSED: ', -40, 4);
    const f = eback(seg(t, t0 + 0.9, t0 + 1.15)); ctx.save(); ctx.translate(250, 4); ctx.scale(1, t > t0 + 0.9 ? f : 0.01); ctx.fillStyle = RED; ctx.font = `bold 72px ${SERIF}`; ctx.fillText('1', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t0 + 0.95, t0 + 1.35)); if (n > 0) {
    ctx.save(); ctx.translate(W / 2, 1230 + (1 - n) * 700); ctx.rotate(0.015);
    ctx.fillStyle = 'rgba(10,6,6,0.5)'; ctx.fillRect(-460 + 12, -160 + 14, 920, 320); ctx.fillStyle = PAPER; ctx.fillRect(-460, -160, 920, 320); ctx.fillStyle = RED; ctx.fillRect(-460, -160, 920, 66);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAPER; ctx.font = '900 40px Inter'; ctx.fillText('NEXT EDITION', 0, -126);
    ctx.fillStyle = INK; ctx.font = `bold 62px ${SERIFC}`; ctx.fillText('A STONE GIANT', 0, -30); ctx.fillText('DUG UP ON A FARM', 0, 40); ctx.font = `italic 42px ${SERIF}`; ctx.fillText('Cardiff, New York, 1869', 0, 110); ctx.restore();
  }
}

// ===================================================================================== SHOTS
function s01(t) {        // L1: the reader, the Moon, the print of winged people
  city(t); const k = ease(seg(t, 0, 3.1));
  shot(k, V(0.5, 1.7, 7.6), V(0.4, 1.8, 6.9), V(0.6, 3.1, -4), V(0.6, 3.3, -4)); fov(52);
  reader.rotation.y = 0.05; print.rotation.set(0, -0.35 + 0.03 * Math.sin(t * 2), 0.06);
  paint(CITY, cam);
}
function s02(t) {        // L2: The Sun's front page, August 1835
  desk(t); const k = ease(seg(t, 3.1, 7.35));
  shot(k, V(0, 6.4, -1.4), V(0, 9.6, 0.4), V(0, 0, -2.4), V(0, 0, -1.7)); fov(46);
  paint(DESK, cam);
  tag3(t, V(-1.6, 0, -0.6), 'August 25, 1835', 3.6, { size: 46 });
}
function s03(t) {        // L3: a giant telescope in South Africa, a famous astronomer
  desk(t); const k = ease(seg(t, 7.35, 13.25));
  shot(k, V(5.4, 4.2, 7.0), V(4.2, 3.9, 6.2), V(0, 1.0, -1.2), V(0, 1.1, -1.4)); fov(46);
  unfold(scope, eback(seg(t, 7.6, 8.3)));
  paint(DESK, cam);
  tag3(t, V(-0.6, 1.3, -1.2), 'a real astronomer', T(3, 'herschel') + 0.1, { size: 44 });
  tag3(t, V(1.2, 2.6, -1.6), 'South Africa', T(3, 'south') - 0.1, { size: 46 });
}
function s04(t) {        // L4: bison, one-horned goats, beavers with fire
  desk(t); scope.visible = true; scope.rotation.x = 0; const k = ease(seg(t, 13.25, 21.85));
  shot(k, V(-3.4, 3.6, 7.0), V(3.2, 3.4, 6.8), V(0, 0.5, 0.4), V(0.3, 0.5, 0.6)); fov(46);
  bisons.forEach((b, i) => unfold(b, eback(seg(t, T(4, 'herds') - 0.2 + i * 0.12, T(4, 'herds') + 0.3 + i * 0.12))));
  unfold(goat, eback(seg(t, T(4, 'blue') - 0.15, T(4, 'blue') + 0.35)));
  unfold(hut, eback(seg(t, T(4, 'beavers') - 0.25, T(4, 'beavers') + 0.25))); unfold(beaver, eback(seg(t, T(4, 'beavers') - 0.1, T(4, 'beavers') + 0.4)));
  beaver.position.x = 0.2 + 0.5 * seg(t, T(4, 'walking'), T(4, 'with')); beaver.position.y = 0.03 + 0.05 * Math.abs(Math.sin(t * 9)) * (t > T(4, 'walking') && t < T(4, 'with')) * 1;
  fire.material.opacity = seg(t, T(4, 'fire') - 0.2, T(4, 'fire') + 0.2) * (0.8 + 0.2 * Math.sin(t * 20));
  paint(DESK, cam);
  tag3(t, V(-1.4, 1.2, 0.0), 'day 2', T(4, 'herds'), { size: 46 });
  tag3(t, V(0.8, 1.9, 1.6), 'day 3', T(4, 'beavers'), { size: 46 });
}
function s05(t) {        // L5a: day four, winged people peel off the page
  desk(t); [scope, ...bisons, goat, hut, beaver].forEach(g => { g.visible = true; g.rotation.x = 0; }); fire.material.opacity = 0.8;
  const k = ease(seg(t, 21.85, 24.6));
  shot(k, V(0.4, 2.6, 7.0), V(0.2, 4.2, 6.8), V(0, 1.0, 0.6), V(0, 3.0, 0.2)); fov(50);
  bats.forEach((b, i) => { const t0 = T(5, 'people') - 0.4 + i * 0.25, f = seg(t, t0, t0 + 2.2); b.visible = t > t0; b.position.set(-1.3 + i * 1.3 + Math.sin(t * 2 + i) * 0.2, 0.2 + ease(f) * 3.4, 0.9 + i * 0.3); b.rotation.set(-0.2, 0, 0); flap(b, t, i); });
  paint(DESK, cam);
  tag3(t, V(-1.8, 2.4, 0.9), 'day 4', T(5, 'day') + 0.05, { size: 46 });
}
function s05b(t) {       // L5b: the reader looks up, imagined winged people cross the Moon
  city(t); const k = ease(seg(t, 24.6, 26.1));
  shot(k, V(-2.2, 1.2, 5.4), V(-2.0, 1.1, 5.0), V(4, 9, -30), V(5, 10, -30)); fov(46);
  flyers.forEach((f, i) => { f.visible = true; const x = lerp(-6, 30, seg(t, 24.4 + i * 0.12, 27.0 + i * 0.12)); f.position.set(x - i * 2.4, 17 + Math.sin(i * 1.7) * 3 + Math.sin(t * 3 + i) * 0.4, -40); flap(f, t, i); });
  paint(CITY, cam);
}
function s06(t) {        // L6: reprints everywhere, the Sun's claim of sales
  desk(t); [scope, ...bisons, goat, hut, beaver].forEach(g => { g.visible = true; g.rotation.x = 0; }); const k = ease(seg(t, 26.1, 29.9));
  shot(k, V(0, 8.0, 10.5), V(0, 10.5, 12.0), V(0, 0.5, 0), V(0, 0.5, -0.5)); fov(56);
  stacks.forEach(s => { const f = eback(seg(t, 26.15 + s.userData.t * 0.8, 26.45 + s.userData.t * 0.8)); s.visible = f > 0.02; s.scale.set(1, Math.max(0.02, f), 1); s.position.y = s.userData.h * Math.max(0.02, f) / 2; });
  paint(DESK, cam);
  tag3(t, V(0, 0.5, 4.6), 'The Sun: "sales jumped"', T(6, 'sales') - 0.1, { size: 44 });
}
function s07(t) {        // L7: the astronomer's wife: forty-eight hours
  desk(t); const k = ease(seg(t, 29.9, 34.35));
  shot(k, V(-9.2, 4.2, 4.6), V(-9.0, 3.6, 3.9), V(-9, 0, 1.4), V(-9, 0, 1.4)); fov(46);
  quill.position.set(-7.9 + 0.1 * Math.sin(t * 3), 0.12, 2.6);
  paint(DESK, cam);
  tag3(t, V(-9, 0.1, -0.3), "the astronomer's wife, 1836", T(7, 'wife') - 0.05, { size: 42 });
}
function s08(t) {        // L8: but look at the proof
  desk(t); const k = ease(seg(t, 34.35, 35.75));
  shot(k, V(0, 6.2, 2.4), V(0, 5.6, 1.6), V(0, 0, -1.6), V(0, 0, -1.6)); fov(46);
  mag.visible = true; const m = eout(seg(t, 34.35, 35.1)); mag.position.set(lerp(4, 0.4, m), 0.9, lerp(1, -1.6, m));
  paint(DESK, cam);
}
function s09(t) {        // L9: the journal had stopped publishing under that name
  desk(t); const k = ease(seg(t, 35.75, 40.95));
  shot(k, V(9.2, 5.2, 0.9), V(9.1, 4.6, 0.3), V(9, 0, -2.5), V(9, 0, -2.5)); fov(46);
  paint(DESK, cam);
  stamp(t, T(9, 'stopped') - 0.05, 'STOPPED', W / 2 + 40, 1010, { size: 84, sub: 'UNDER THAT NAME, 1833', rot: -0.1 });
}
function s10(t) {        // L10: the eyewitness was invented
  desk(t); const k = ease(seg(t, 40.95, 42.85));
  shot(k, V(9.0, 5.0, 5.0), V(9.0, 4.6, 4.6), V(9, 0, 2.0), V(9, 0, 2.0)); fov(46);
  const c = seg(t, T(10, 'invented') - 0.35, T(10, 'invented') + 0.5); author.material.transparent = true; author.material.opacity = 1 - c;
  dust.forEach(d => { const [x, z, s, u] = d.userData; d.visible = c > 0 && c < 1; d.position.set(9 + x * 2.4 + x * c * 1.2, 0.05 + c * (0.4 + u * 1.4), 2.2 + z * 1.1 - c * u * 0.6); d.rotation.set(c * 5 * s, c * 3, 0); });
  paint(DESK, cam);
  stamp(t, T(10, 'invented') + 0.05, 'INVENTED', W / 2, 760, { size: 120 });
}
function s11(t) {        // L11: real, and too far away to deny
  desk(t); const k = ease(seg(t, 42.85, 46.45));
  shot(k, V(-1, 9.0, -6.5), V(-1, 8.2, -7.6), V(-1, 0, -11), V(-1, 0, -11)); fov(46);
  envelope.visible = true; const f = seg(t, 43.0, 46.4) * 0.35; const u = f;
  const p0 = [-1 - 1.7, -11 - 2.0], p3 = [-1 + 1.9, -11 + 2.5];
  envelope.position.set(lerp(p3[0], p0[0], u), 0.06, lerp(p3[1], p0[1], u) + Math.sin(u * 6) * 0.3);
  paint(DESK, cam);
  tag3(t, V(-1, 0.1, -12.4), 'too far away to deny', T(11, 'too') - 0.1, { size: 46 });
}
function s12(t) {        // L12: the paper said the lens set the observatory on fire
  desk(t); const k = ease(seg(t, 46.45, 50.6));
  shot(k, V(4.6, 3.8, 6.8), V(3.8, 3.4, 6.0), V(-0.2, 0.9, 0.3), V(-0.3, 0.9, 0.3)); fov(46);
  unfold(obs, eback(seg(t, 46.5, 47.2)));
  beam.material.opacity = 0.45 * seg(t, T(12, 'lens') - 0.2, T(12, 'lens') + 0.3);
  flames.forEach((f, i) => { const a = seg(t, T(12, 'fire') - 0.6 + i * 0.05, T(12, 'fire') + i * 0.05); f.material.opacity = a * (0.7 + 0.3 * Math.sin(t * 22 + i)); f.scale.setScalar((0.7 + 0.5 * a) * (1 + 0.15 * Math.sin(t * 17 + i))); });
  paint(DESK, cam);
  tag3(t, V(-0.6, 2.8, 0.4), 'inside the story', T(12, 'claimed') - 0.05, { size: 44 });
}
function s13(t) {        // L13: pestered from all quarters
  desk(t); const k = ease(seg(t, 50.6, 54.35));
  shot(k, V(9.0, 4.6, 10.6), V(9.0, 4.1, 9.9), V(9, 0, 7.5), V(9, 0, 7.5)); fov(46);
  paint(DESK, cam);
  tag3(t, V(9, 0.1, 5.6), 'Herschel, 1837', T(13, 'herschel'), { size: 44 });
}
function s14(t) {        // L14: never printed a retraction
  desk(t); const k = ease(seg(t, 54.35, 56.6));
  shot(k, V(0, 7.6, 3.2), V(0, 7.9, 3.4), V(0, 0, -0.4), V(0, 0, -0.4)); fov(46);
  paint(DESK, cam);
  const s0 = T(14, 'retraction') - 0.35, f = seg(t, s0, s0 + 0.7);
  if (f > 0) { ctx.save(); ctx.globalAlpha = 1 - seg(t, s0 + 0.55, s0 + 0.9); ctx.translate(W / 2 + 40 + f * 260, 700 + ein(f) * 900); ctx.rotate(-0.2 + f * 1.4); stamp(1, 0, 'RETRACTION', 0, 0, { size: 90, rot: 0, from: 1 }); ctx.restore(); }
  tag3(t, V(0, 0.1, 3.4), 'never retracted', T(14, 'never'), { size: 46 });
}
function s15(t) {        // L15: the reader lowers the spyglass. The Moon is just the Moon.
  city(t, t < T(15, 'lies')); const k = ease(seg(t, 56.6, 59.05));
  shot(k, V(0.4, 2.0, 6.4), V(0.2, 2.6, 7.6), V(0.0, 3.2, -4), V(0.8, 4.4, -6)); fov(50);
  paint(CITY, cam);
}
function s16(t) {        // end: EXPOSED, the tally, the next edition
  desk(t); const k = ease(seg(t, 59.05, DUR));
  shot(k, V(0, 9.4, 1.2), V(0, 9.0, 1.0), V(0, 0, -0.2), V(0, 0, -0.2)); fov(46);
  paint(DESK, cam, 1, 'brightness(0.8)');
}

// ===================================================================================== TIMELINE
const SHOTS = [[0, s01], [3.1, s02], [7.35, s03], [13.25, s04], [21.85, s05], [24.6, s05b], [26.1, s06], [29.9, s07], [34.35, s08], [35.75, s09], [40.95, s10], [42.85, s11], [46.45, s12], [50.6, s13], [54.35, s14], [56.6, s15], [59.05, s16]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.18);
  finish(t, { flash: fl, overlay: () => { if (t < 3.15) headline(t); masthead(t); endCard(t); } });
}
window.frame = frame; window.DUR = DUR; window.ready = true;
