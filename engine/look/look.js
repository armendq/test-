// engine/look/look.js: THE PICTURE UPGRADE, one shared module for every series (LEAD PLAN 27d). Free: three.js 0.170 and its own examples only.
// A build adopts it in its core.js (or film.js) with a few lines and a preset name. It changes nothing in how a film is scripted:
//     import { installLook } from './look/look.js';          // path to engine/look (see README.md for the link per series)
//     export const LOOK = await installLook(R, { preset: 'house' });
// installLook wraps R.render: every frame a film paints to the screen goes through the look pipeline instead of straight to the canvas.
//   the scene into a half-float target with depth (opaque first) -> ambient occlusion from depth, multiplied into the opaque picture ->
//   the transparent things on top -> a quarter-size bloom of what is far brighter than white -> ONE final pass: tone map, sRGB, grade,
//   vignette -> depth of field (only when the shot asks: LOOK.dof(cam, { face })) -> SMAA. EffectComposer runs the chain.
// It adds image-based light (PMREM of three's RoomEnvironment), a camera-relative key and fill, a rim on characters, contact shadows
// under characters' feet, and turns flat materials into standard ones with a subtle surface noise (presets decide how much).
// Off switch: ?look=off in the page address, or { preset: 'off' }: R.render stays the plain three.js render (old films never import this).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PRESETS } from './presets.js';
export { PRESETS };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const HOOKS = (globalThis.__LOOK_HOOKS = globalThis.__LOOK_HOOKS || { before: [], look: null });

// ------------------------------------------------------------------ shaders (full-screen quads)
const VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const DEPTH_FN = `
  uniform sampler2D tDepth; uniform mat4 projInv;
  vec3 viewPos(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 c = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vec4 v = projInv * c; return v.xyz / v.w; }`;
// SAO-style ambient obscurance from the depth buffer alone (no second scene render). 4x4 interleaved rotation, removed by the 4x4 blur.
const AO_FRAG = `
  varying vec2 vUv; uniform vec2 texel; uniform float radius, intensity, bias, projScale, maxPx, thick; ${DEPTH_FN}
  #define N 10
  void main() {
    float d0 = texture2D(tDepth, vUv).x; if (d0 >= 0.99999) { gl_FragColor = vec4(1.0); return; }
    vec3 P = viewPos(vUv);
    vec3 Pr = viewPos(vUv + vec2(texel.x, 0.0)), Pl = viewPos(vUv - vec2(texel.x, 0.0)), Pu = viewPos(vUv + vec2(0.0, texel.y)), Pd = viewPos(vUv - vec2(0.0, texel.y));
    vec3 dx = abs(Pr.z - P.z) < abs(P.z - Pl.z) ? Pr - P : P - Pl; vec3 dy = abs(Pu.z - P.z) < abs(P.z - Pd.z) ? Pu - P : P - Pd;
    vec3 n = normalize(cross(dx, dy));
    float rPx = min(radius * projScale / -P.z, maxPx); if (rPx < 1.0) { gl_FragColor = vec4(1.0); return; }
    vec2 ip = mod(floor(gl_FragCoord.xy), 4.0); float phi = (ip.x * 4.0 + ip.y) * 0.3927 + (ip.x * 3.0 + ip.y * 5.0) * 0.618;
    float r2 = radius * radius, sum = 0.0;
    for (int i = 0; i < N; i++) {
      float a = (float(i) + 0.5) / float(N), ang = a * 2.0 * 6.2831853 * 1.25 + phi;
      vec2 uv = vUv + vec2(cos(ang), sin(ang)) * a * rPx * texel;
      vec3 v = viewPos(uv) - P; float vv = dot(v, v), vn = dot(v, n);
      float f = max(r2 - vv, 0.0) * (1.0 - smoothstep(thick * 0.5, thick, v.z)); sum += f * f * f * max((vn - bias) / (0.01 + vv), 0.0);
    }
    float ao = max(0.0, 1.0 - sum * intensity * 5.0 / (r2 * r2 * r2 * float(N)));
    gl_FragColor = vec4(ao, ao, ao, 1.0);
  }`;
const BLUR_FRAG = `varying vec2 vUv; uniform sampler2D tAO; uniform vec2 dir;
  void main() { float s = 0.0; for (int i = 0; i < 4; i++) s += texture2D(tAO, vUv + dir * (float(i) - 1.5)).r; s *= 0.25; gl_FragColor = vec4(s, s, s, 1.0); }`;
// bloom: a bright pass that also shrinks the picture to a quarter, then small separable blurs (linear, before tone mapping)
const BRIGHT_FRAG = `varying vec2 vUv; uniform sampler2D tColor; uniform vec2 texel; uniform float threshold;
  void main() { vec3 c = 0.25 * (texture2D(tColor, vUv + texel * vec2(-1.0, -1.0)).rgb + texture2D(tColor, vUv + texel * vec2(1.0, -1.0)).rgb + texture2D(tColor, vUv + texel * vec2(-1.0, 1.0)).rgb + texture2D(tColor, vUv + texel * vec2(1.0, 1.0)).rgb);
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); gl_FragColor = vec4(c * smoothstep(threshold, threshold * 1.5, l), 1.0); }`;      // only what is far brighter than white paint: lamps, glows, sun glints
const GAUSS_FRAG = `varying vec2 vUv; uniform sampler2D tIn; uniform vec2 dir;
  void main() { vec3 c = texture2D(tIn, vUv).rgb * 0.227 + (texture2D(tIn, vUv + dir * 1.385).rgb + texture2D(tIn, vUv - dir * 1.385).rgb) * 0.316 + (texture2D(tIn, vUv + dir * 3.231).rgb + texture2D(tIn, vUv - dir * 3.231).rgb) * 0.070;
    gl_FragColor = vec4(c, 1.0); }`;
// depth of field, two steps: a half-size disc blur weighted by each tap's circle of confusion, then a full-size mix by the pixel's own circle
const COC = `uniform float focus, aperture, band; float coc(vec2 uv) { float z = -viewPos(uv).z; return clamp(max(abs(z - focus) - band, 0.0) / max(z, 0.001) * aperture, 0.0, 1.0); }`;      // sharp within +-band of the focus distance
const DOFBLUR_FRAG = `varying vec2 vUv; uniform sampler2D tColor; uniform vec2 texel; uniform float maxPx; ${DEPTH_FN} ${COC}
  #define N 18
  void main() {
    float c0 = coc(vUv); vec3 acc = texture2D(tColor, vUv).rgb; float wsum = 1.0;
    for (int i = 0; i < N; i++) { float a = (float(i) + 0.5) / float(N), ang = float(i) * 2.39996; vec2 uv = vUv + vec2(cos(ang), sin(ang)) * sqrt(a) * maxPx * texel;
      float ci = coc(uv); float w = smoothstep(0.0, 1.0, ci * maxPx - sqrt(a) * maxPx + 1.0) + 0.0001; w *= step(c0 * 0.5, ci + 0.05) + 0.01; acc += texture2D(tColor, uv).rgb * w; wsum += w; }
    gl_FragColor = vec4(acc / wsum, c0);
  }`;
const DOFMIX_FRAG = `varying vec2 vUv; uniform sampler2D tColor, tBlur; ${DEPTH_FN} ${COC}
  void main() { vec4 s = texture2D(tColor, vUv); vec3 b = texture2D(tBlur, vUv).rgb; float k = smoothstep(0.08, 0.45, coc(vUv)); gl_FragColor = vec4(mix(s.rgb, b, k), s.a); }`;
// THE FINAL PASS: occlusion and bloom on the linear picture, then tone mapping and sRGB as three's OutputPass, then the series grade and a
// light vignette in display space. One full-size pass for all of it (the renderer here is software: every full-size pass costs).
const GRADE_FRAG = `precision highp float; uniform sampler2D tColor, tAO, tB1, tB2; uniform float aoMix, bloom, expoK, contrast, saturation, vignette;
  uniform vec3 shadowTint, highTint, gain; uniform vec2 aspect; varying vec2 vUv;
  #include <tonemapping_pars_fragment>
  #include <colorspace_pars_fragment>
  void main() {
    vec4 c = texture2D(tColor, vUv);
    #ifdef USE_AO
      c.rgb *= mix(1.0, texture2D(tAO, vUv).r, aoMix);
    #endif
    #ifdef USE_BLOOM
      c.rgb += bloom * (texture2D(tB1, vUv).rgb * 0.7 + texture2D(tB2, vUv).rgb * 0.9);
    #endif
    c.rgb *= expoK;
    #ifdef LINEAR_TONE_MAPPING
      c.rgb = LinearToneMapping(c.rgb);
    #elif defined(REINHARD_TONE_MAPPING)
      c.rgb = ReinhardToneMapping(c.rgb);
    #elif defined(CINEON_TONE_MAPPING)
      c.rgb = CineonToneMapping(c.rgb);
    #elif defined(ACES_FILMIC_TONE_MAPPING)
      c.rgb = ACESFilmicToneMapping(c.rgb);
    #elif defined(AGX_TONE_MAPPING)
      c.rgb = AgXToneMapping(c.rgb);
    #elif defined(NEUTRAL_TONE_MAPPING)
      c.rgb = NeutralToneMapping(c.rgb);
    #endif
    #ifdef SRGB_TRANSFER
      c = sRGBTransferOETF(c);
    #endif
    vec3 g = clamp(c.rgb, 0.0, 1.0); float l = dot(g, vec3(0.2126, 0.7152, 0.0722));
    g = mix(vec3(l), g, saturation);
    g = mix(g, g * g * (3.0 - 2.0 * g), contrast);                       // a soft S curve: contrast 0 = none
    g += shadowTint * (1.0 - smoothstep(0.0, 0.55, l)) + highTint * smoothstep(0.45, 1.0, l);
    g *= gain;
    vec2 d = (vUv - vec2(0.5, 0.47)) * aspect; float v = smoothstep(0.42, 1.05, length(d));
    g *= 1.0 - vignette * v;
    gl_FragColor = vec4(clamp(g, 0.0, 1.0), c.a);
    #ifdef DEBUG_AO
      gl_FragColor = vec4(vec3(texture2D(tAO, vUv).r), 1.0);
    #endif
  }`;
const GRADE_VERT = `precision highp float; uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix; attribute vec3 position; attribute vec2 uv; varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const sm = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });

// ------------------------------------------------------------------ surface noise texture (tileable value noise, made here, no download)
function noiseTexture(size = 256, seed = 7) {
  let s = seed >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const data = new Uint8Array(size * size * 4), acc = new Float32Array(size * size);
  for (const [cells, w] of [[8, 0.5], [16, 0.28], [32, 0.14], [64, 0.08]]) {
    const g = new Float32Array(cells * cells).map(() => r()), cs = size / cells;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const fx = x / cs, fy = y / cs, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const G = (i, j) => g[((j + cells) % cells) * cells + ((i + cells) % cells)];
      acc[y * size + x] += w * ((G(x0, y0) * (1 - sx) + G(x0 + 1, y0) * sx) * (1 - sy) + (G(x0, y0 + 1) * (1 - sx) + G(x0 + 1, y0 + 1) * sx) * sy);
    }
  }
  for (let i = 0; i < size * size; i++) { const v = Math.round(clamp(acc[i]) * 255); data.set([v, v, v, 255], i * 4); }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

// ------------------------------------------------------------------ material helper: flat or toon materials become standard ones; noise and rim are patched in
const STD_FROM = ['MeshLambertMaterial', 'MeshPhongMaterial', 'MeshToonMaterial'];
export function toStandard(mat, o = {}) {
  if (!mat || !STD_FROM.includes(mat.type)) return mat;
  const m = new THREE.MeshStandardMaterial({ color: mat.color, map: mat.map, emissive: mat.emissive, emissiveMap: mat.emissiveMap, emissiveIntensity: mat.emissiveIntensity,
    transparent: mat.transparent, opacity: mat.opacity, side: mat.side, alphaTest: mat.alphaTest, vertexColors: mat.vertexColors, fog: mat.fog, depthWrite: mat.depthWrite, depthTest: mat.depthTest,
    polygonOffset: mat.polygonOffset, polygonOffsetFactor: mat.polygonOffsetFactor, polygonOffsetUnits: mat.polygonOffsetUnits, flatShading: mat.flatShading,
    roughness: o.roughness ?? (mat.type === 'MeshPhongMaterial' ? clamp(1 - (mat.shininess ?? 30) / 120, 0.3, 0.9) : 0.78), metalness: o.metalness ?? 0 });
  m.name = mat.name; m.userData = { ...mat.userData, lookFrom: mat.type }; return m;
}
// patches a MeshStandardMaterial once: world-space surface noise on colour and roughness, and an optional fresnel rim (characters)
function patchMaterial(mat, U) {
  if (mat.userData.lookPatched) return; mat.userData.lookPatched = true;
  const L = mat.userData.look; const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.lkNoise = U.noise; sh.uniforms.lkFreq = U.freq; sh.uniforms.lkAmt = { value: L.noise }; sh.uniforms.lkRimK = { value: L.rim }; sh.uniforms.lkRimCol = U.rimColor;
    sh.vertexShader = 'varying vec3 vLkW; varying vec3 vLkN;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 lkw = vec4(transformed, 1.0); vec3 lkn = objectNormal;
        #ifdef USE_INSTANCING
          lkw = instanceMatrix * lkw; lkn = mat3(instanceMatrix) * lkn;
        #endif
        vLkW = (modelMatrix * lkw).xyz; vLkN = normalize(mat3(modelMatrix) * lkn); }`);
    sh.fragmentShader = 'varying vec3 vLkW; varying vec3 vLkN; uniform sampler2D lkNoise; uniform vec2 lkFreq; uniform float lkAmt, lkRimK; uniform vec3 lkRimCol;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 lkA = abs(vLkN); vec2 lkP = (lkA.x > lkA.y && lkA.x > lkA.z) ? vLkW.zy : ((lkA.y > lkA.z) ? vLkW.xz : vLkW.xy);
        float lkNz = (texture2D(lkNoise, lkP * lkFreq.x).r - 0.5) * 0.7 + (texture2D(lkNoise, lkP * lkFreq.y + 0.37).r - 0.5) * 0.5;
        diffuseColor.rgb *= 1.0 + lkAmt * 2.2 * lkNz;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + lkAmt * 2.0 * lkNz, 0.04, 1.0);`)
      .replace('#include <opaque_fragment>', `{ float lkF = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); outgoingLight += lkRimCol * lkRimK * lkF * lkF * lkF; }
        #include <opaque_fragment>`);
  };
  const pk = mat.customProgramCacheKey.bind(mat), prevKey = prev ? String(prev) : '';
  mat.customProgramCacheKey = () => pk() + prevKey + '|look' + (L.rim > 0 ? 'R' : '') + (L.noise > 0 ? 'N' : '');
  mat.needsUpdate = true;
}

// ------------------------------------------------------------------ contact shadow: a soft dark blob on the floor under a character
let BLOB = null;
function blobTexture() {
  if (BLOB) return BLOB; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 63); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.35, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.7, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); BLOB = new THREE.CanvasTexture(c); return BLOB;
}

// ------------------------------------------------------------------ the pipeline
export async function installLook(R, opts = {}) {
  const q = new URLSearchParams(location.search), name = q.get('look') ?? opts.preset ?? 'house';
  const off = { on: false, preset: 'off', dof() {}, characters() {}, noLook() {}, set() {}, stats: { frames: 0 }, R };
  if (name === 'off' || name === '0') { HOOKS.look = off; return off; }
  const urlSet = Object.fromEntries((q.get('lookset') ?? '').split(',').filter(Boolean).map((kv) => { const [k, v] = kv.split(':'); return [k, v === 'true' ? true : v === 'false' ? false : (isNaN(Number(v)) ? v : Number(v))]; }));      // ?lookset=bloom:0,ao:0 (tests)
  const P = Object.assign({}, PRESETS[name] ?? PRESETS.house, opts.override ?? {}, urlSet), size = R.getDrawingBufferSize(new THREE.Vector2()), W = size.x, H = size.y;
  const raw = R.render.bind(R);
  // image-based light from three's RoomEnvironment (no download)
  const pmrem = new THREE.PMREMGenerator(R); const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; pmrem.dispose();
  // targets: the scene in half float with its depth; occlusion, bloom and depth of field in small 8-bit or half-float buffers;
  // the composer's own buffers are 8-bit because everything after the final pass is display-referred
  const sceneRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: true, samples: P.msaa ?? 0 });
  sceneRT.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
  const aoW = Math.round(W * P.aoScale), aoH = Math.round(H * P.aoScale);
  const aoRT = new THREE.WebGLRenderTarget(aoW, aoH, { depthBuffer: false }), aoRT2 = aoRT.clone();
  const bW = Math.round(W * P.bloomScale / 2), bH = Math.round(H * P.bloomScale / 2), hf = { type: THREE.HalfFloatType, depthBuffer: false };
  const b1 = new THREE.WebGLRenderTarget(bW, bH, hf), b1b = b1.clone(), b2 = new THREE.WebGLRenderTarget(Math.round(bW / 2), Math.round(bH / 2), hf), b2b = b2.clone();
  const dofRT = new THREE.WebGLRenderTarget(Math.round(W / 2), Math.round(H / 2), { depthBuffer: false });
  const projInv = { value: new THREE.Matrix4() }, tDepth = { value: sceneRT.depthTexture };
  const aoMat = sm(AO_FRAG, { tDepth, projInv, texel: { value: new THREE.Vector2(1 / aoW, 1 / aoH) }, radius: { value: P.aoRadius }, intensity: { value: P.ao }, bias: { value: 0.012 }, projScale: { value: 1 }, maxPx: { value: 80 * P.aoScale }, thick: { value: P.aoThick ?? 0.15 } });
  const blurMat = sm(BLUR_FRAG, { tAO: { value: null }, dir: { value: new THREE.Vector2() } });
  const mulMat = sm(`varying vec2 vUv; uniform sampler2D tAO; uniform float aoMix; void main() { gl_FragColor = vec4(vec3(mix(1.0, texture2D(tAO, vUv).r, aoMix)), 1.0); }`, { tAO: { value: aoRT.texture }, aoMix: { value: 1 } });
  Object.assign(mulMat, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const brightMat = sm(BRIGHT_FRAG, { tColor: { value: sceneRT.texture }, texel: { value: new THREE.Vector2(1 / W, 1 / H) }, threshold: { value: P.bloomThreshold } });
  const gaussMat = sm(GAUSS_FRAG, { tIn: { value: null }, dir: { value: new THREE.Vector2() } });
  const focus = { value: 2 }, aperture = { value: 1 }, band = { value: 0.2 };
  const dofBlurMat = sm(DOFBLUR_FRAG, { tColor: { value: null }, tDepth, projInv, focus, aperture, band, texel: { value: new THREE.Vector2(2 / W, 2 / H) }, maxPx: { value: 7 } });
  const dofMixMat = sm(DOFMIX_FRAG, { tColor: { value: null }, tBlur: { value: dofRT.texture }, tDepth, projInv, focus, aperture, band });
  const quad = new FullScreenQuad(null);
  const gradeU = { tColor: { value: sceneRT.texture }, tAO: { value: aoRT.texture }, tB1: { value: b1.texture }, tB2: { value: b2.texture }, aoMix: { value: P.aoMix }, bloom: { value: P.bloom },
    toneMappingExposure: { value: 1 }, expoK: { value: P.exposure }, contrast: { value: P.contrast }, saturation: { value: P.saturation }, vignette: { value: P.vignette },
    shadowTint: { value: new THREE.Vector3(...P.shadowTint) }, highTint: { value: new THREE.Vector3(...P.highTint) }, gain: { value: new THREE.Vector3(...P.gain) }, aspect: { value: new THREE.Vector2(1, H / W * 0.62) } };
  const gradeMat = new THREE.RawShaderMaterial({ vertexShader: GRADE_VERT, fragmentShader: GRADE_FRAG, uniforms: gradeU, depthTest: false, depthWrite: false });
  const gradeQuad = new FullScreenQuad(gradeMat);
  let gradeKey = '';
  const run = (r, mat, target) => { quad.material = mat; r.setRenderTarget(target); quad.render(r); };
  // passes for EffectComposer
  let cur = { scene: null, cam: null, dof: null };
  class LookPass extends Pass {               // scene, occlusion, bloom and the final grade in one composer pass
    constructor() { super(); this.needsSwap = true; }
    render(r, writeBuffer) {
      const { scene, cam } = cur, flat = [], see = [], hid = [], masked = [];
      if (P.hemiCut > 0) scene.traverse((o) => { if ((o.isHemisphereLight || o.isAmbientLight) && o.visible) { flat.push([o, o.intensity]); o.intensity *= 1 - P.hemiCut; } });
      // occlusion darkens only OPAQUE surfaces: pass 1 draws the opaque scene (transparent things still cast their shadows but draw nothing),
      // the occlusion is multiplied into it, pass 2 draws the transparent things (inked cards, glows, rain, glass) on top, untouched by it
      const split = P.ao > 0;
      if (split) scene.traverse((o) => { if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine) || !o.visible) return; if (o.userData.lookDecal) { hid.push(o); return; } const ms = Array.isArray(o.material) ? o.material : [o.material];
        if (o.isSprite || o.isPoints || ms.some((m) => m && m.transparent)) { see.push(o); for (const m of ms) if (m) { masked.push([m, m.colorWrite, m.depthWrite]); m.colorWrite = false; m.depthWrite = false; } } else hid.push(o); });
      r.setRenderTarget(sceneRT);
      try {
        raw(scene, cam);
        if (split) {
          projInv.value.copy(cam.projectionMatrixInverse); aoMat.uniforms.projScale.value = cam.projectionMatrix.elements[5] * aoH * 0.5; run(r, aoMat, aoRT);
          blurMat.uniforms.tAO.value = aoRT.texture; blurMat.uniforms.dir.value.set(1 / aoW, 0); run(r, blurMat, aoRT2);
          blurMat.uniforms.tAO.value = aoRT2.texture; blurMat.uniforms.dir.value.set(0, 1 / aoH); run(r, blurMat, aoRT);
          mulMat.uniforms.aoMix.value = P.aoMix; { const ac = r.autoClear; r.autoClear = false; run(r, mulMat, sceneRT); r.autoClear = ac; }      // in place: no clear
          for (const [m, c, d] of masked) { m.colorWrite = c; m.depthWrite = d; } masked.length = 0;
          if (see.length) {
            for (const o of hid) o.visible = false; const bg = scene.background, au = r.autoClear, su = r.shadowMap.autoUpdate;
            scene.background = null; r.autoClear = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(sceneRT);
            try { raw(scene, cam); } finally { scene.background = bg; r.autoClear = au; r.shadowMap.autoUpdate = su; for (const o of hid) o.visible = true; }
          }
        }
      } finally { for (const [o, i] of flat) o.intensity = i; for (const [m, c, d] of masked) { m.colorWrite = c; m.depthWrite = d; } }
      if (P.bloom > 0) {
        run(r, brightMat, b1);
        gaussMat.uniforms.tIn.value = b1.texture; gaussMat.uniforms.dir.value.set(1 / bW, 0); run(r, gaussMat, b1b);
        gaussMat.uniforms.tIn.value = b1b.texture; gaussMat.uniforms.dir.value.set(0, 1 / bH); run(r, gaussMat, b1);
        gaussMat.uniforms.tIn.value = b1.texture; gaussMat.uniforms.dir.value.set(2 / bW, 0); run(r, gaussMat, b2b);
        gaussMat.uniforms.tIn.value = b2b.texture; gaussMat.uniforms.dir.value.set(0, 2 / bH); run(r, gaussMat, b2);
      }
      const tm = P.toneMapping ?? r.toneMapping, key = tm + '|' + r.outputColorSpace + '|' + (P.ao > 0) + (P.bloom > 0);
      if (key !== gradeKey) { gradeKey = key; const D = {}; if (THREE.ColorManagement.getTransfer(r.outputColorSpace) === THREE.SRGBTransfer) D.SRGB_TRANSFER = '';
        const TM = { [THREE.LinearToneMapping]: 'LINEAR', [THREE.ReinhardToneMapping]: 'REINHARD', [THREE.CineonToneMapping]: 'CINEON', [THREE.ACESFilmicToneMapping]: 'ACES_FILMIC', [THREE.AgXToneMapping]: 'AGX', [THREE.NeutralToneMapping]: 'NEUTRAL' }[tm];
        if (TM) D[TM + '_TONE_MAPPING'] = ''; if (P.debug === 'ao') D.DEBUG_AO = ''; if (P.bloom > 0) D.USE_BLOOM = ''; gradeMat.defines = D; gradeMat.needsUpdate = true; }
      gradeU.toneMappingExposure.value = r.toneMappingExposure; gradeU.aoMix.value = P.aoMix; gradeU.bloom.value = P.bloom;
      r.setRenderTarget(this.renderToScreen ? null : writeBuffer); gradeQuad.render(r);
    }
  }
  class DofPass extends Pass {                // close shots only: a half-size disc blur, then a mix by each pixel's circle of confusion
    constructor() { super(); this.needsSwap = true; }
    render(r, writeBuffer, readBuffer) {
      const d = cur.dof; projInv.value.copy(cur.cam.projectionMatrixInverse); focus.value = d.focus; aperture.value = d.aperture; band.value = d.depth ?? d.focus * 0.12; dofBlurMat.uniforms.maxPx.value = d.maxPx;
      dofBlurMat.uniforms.tColor.value = readBuffer.texture; run(r, dofBlurMat, dofRT);
      dofMixMat.uniforms.tColor.value = readBuffer.texture; run(r, dofMixMat, this.renderToScreen ? null : writeBuffer);
    }
  }
  const composer = new EffectComposer(R, new THREE.WebGLRenderTarget(W, H, { depthBuffer: false })); composer.setPixelRatio(1); composer.setSize(W, H);
  const lookPass = new LookPass(), dofPass = new DofPass();
  composer.addPass(lookPass); composer.addPass(dofPass);
  // anti-aliasing: 'smaa' (three's SMAAPass, 8-bit buffers), 'fxaa' (three's FXAA shader, one pass), or msaa samples on the scene buffer
  if (P.aa === 'smaa') {
    const smaa = new SMAAPass(W, H); smaa.edgesRT.texture.type = smaa.weightsRT.texture.type = THREE.UnsignedByteType; composer.addPass(smaa);
    await Promise.all([smaa.areaTexture.image, smaa.searchTexture.image].map((im) => (im.complete ? 0 : new Promise((ok) => { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); }))));
    smaa.areaTexture.needsUpdate = smaa.searchTexture.needsUpdate = true;
  } else if (P.aa === 'fxaa') { const fx = new ShaderPass(FXAAShader); fx.uniforms.resolution.value.set(1 / W, 1 / H); composer.addPass(fx); }

  // ---------------- the light rig and the per-scene setup
  const U = { noise: { value: noiseTexture() }, freq: { value: new THREE.Vector2(P.noiseFreq, P.noiseFreq * 4.3) }, rimColor: { value: new THREE.Color(P.rimColor) } };
  const CHARS = new Map();          // root Object3D -> { o, decals: Map(scene -> mesh), w, own: Set }
  const NOLOOK = new WeakSet(), rigs = new WeakMap(), convMap = new Map();
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  function rig(scene) {
    let g = rigs.get(scene); if (g) return g;
    const key = new THREE.DirectionalLight(P.keyColor, 0), fill = new THREE.DirectionalLight(P.fillColor, 0);
    scene.add(key, key.target, fill, fill.target); g = { key, fill }; rigs.set(scene, g); if (!scene.environment) scene.environment = envTex; return g;
  }
  function dayness(scene) {
    const b = scene.background; if (b && b.isColor) { const l = 0.2126 * b.r + 0.7152 * b.g + 0.0722 * b.b; return smooth(0.012, 0.3, l); }
    return P.texDay ?? 1;
  }
  function isChar(o) { for (let p = o; p; p = p.parent) if (CHARS.has(p)) return true; return false; }
  function prepare(scene) {
    scene.traverse((o) => {
      if (!(o.isMesh || o.isSprite || o.isPoints) || o.userData.lookDecal) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material]; if (mats.every((m) => !m || m.userData.lookSeen)) return;
      const ch = isChar(o); let changed = false;
      const out = mats.map((m) => {
        if (!m || m.userData.lookSeen) return m;
        let n = m;
        if (P.convert && STD_FROM.includes(m.type) && !(m.type === 'MeshToonMaterial' && !P.convertToon)) { n = convMap.get(m) ?? toStandard(m, { roughness: P.roughness }); convMap.set(m, n); changed = changed || n !== m; }
        if (n.blending === THREE.AdditiveBlending && P.glow !== 1 && n.color && !n.userData.lookGlow) { n.userData.lookGlow = true; n.color.multiplyScalar(P.glow); }      // additive glows add before tone mapping here: keep their old strength
        if (n.isMeshStandardMaterial && !n.userData.lookPatched && !NOLOOK.has(n)) {
          const mapped = !!n.map || n.transparent; n.userData.look = { noise: mapped ? 0 : (ch ? P.noiseChar : P.noise), rim: ch && !n.map ? P.rim : 0 };
          if (n.userData.look.noise > 0 || n.userData.look.rim > 0) patchMaterial(n, U);
        }
        n.userData.lookSeen = true; if (n !== m) m.userData.lookSeen = false; return n;
      });
      if (changed) o.material = Array.isArray(o.material) ? out : out[0];
    });
  }
  function inScene(o, scene) { let v = true; for (let p = o; p; p = p.parent) { if (!p.visible) v = false; if (p === scene) return v; } return false; }
  function contacts(scene, cam) {
    if (!P.contact) return; let did = false; ray.camera = cam;
    for (const [root, c] of CHARS) {
      let d = c.decals.get(scene); const here = inScene(root, scene);
      if (!here) { if (d) d.visible = false; continue; }
      if (!did) { scene.updateMatrixWorld(); did = true; }
      if (!d) { d = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTexture(), color: 0x000000, transparent: true, depthWrite: false, opacity: P.contact, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
        d.userData.lookDecal = true; d.renderOrder = 1; d.castShadow = d.receiveShadow = false; scene.add(d); c.decals.set(scene, d);
        if (!c.w) { const b = new THREE.Box3().setFromObject(root), s = b.getSize(new THREE.Vector3()); c.w = Math.max(0.2, Math.min(s.x, s.z > 0.05 ? s.z * 1.6 : s.x, 1.4)); c.h = s.y; } }
      root.getWorldPosition(tmp); const feet = c.feet ? c.feet() : tmp;
      ray.set(tmp2.copy(feet).add(new THREE.Vector3(0, 0.25, 0)), down); ray.far = 6;
      const hits = ray.intersectObjects(scene.children, true).filter((h) => h.object.isMesh && !h.object.userData.lookDecal && !c.own.has(h.object) && !isChar(h.object) && h.object.visible && !(h.object.material && h.object.material.transparent));
      if (!hits.length) { d.visible = false; continue; }
      const gy = hits[0].point.y, lift = Math.max(0, feet.y - gy), k = clamp(1 - lift / Math.max(0.3, c.h * 0.6));
      const s = c.w * (1 + lift * 0.8) * c.scale; d.scale.set(s * 1.25, 1, s * 0.85); d.position.set(feet.x, gy + 0.004, feet.z);
      const rq = root.getWorldQuaternion(new THREE.Quaternion()); d.rotation.set(0, new THREE.Euler().setFromQuaternion(rq, 'YXZ').y, 0);
      d.material.opacity = P.contact * k * dayness(scene) ** 0.3; d.visible = k > 0.02;
    }
  }
  const camDir = new THREE.Vector3(), camRight = new THREE.Vector3(), camUp = new THREE.Vector3();
  function placeRig(scene, cam) {
    const g = rig(scene), day = dayness(scene);
    scene.environmentIntensity = P.env * (P.night + (1 - P.night) * day);
    cam.getWorldDirection(camDir); camRight.crossVectors(camDir, cam.up).normalize(); camUp.crossVectors(camRight, camDir).normalize();
    const tgt = cam.position.clone().addScaledVector(camDir, 4);
    g.key.intensity = P.key * (0.35 + 0.65 * day); g.key.position.copy(tgt).addScaledVector(camDir, -4).addScaledVector(camRight, -3).addScaledVector(camUp, 3.2); g.key.target.position.copy(tgt);
    g.fill.intensity = P.fill * (0.35 + 0.65 * day); g.fill.position.copy(tgt).addScaledVector(camDir, -4).addScaledVector(camRight, 4).addScaledVector(camUp, -0.5); g.fill.target.position.copy(tgt);
    g.key.target.updateMatrixWorld(); g.fill.target.updateMatrixWorld();
  }
  const stats = { frames: 0, ms: 0 };
  let busy = false;
  R.render = function (scene, cam) {
    if (busy || R.getRenderTarget() !== null || !scene || !scene.isScene || !cam || !cam.isCamera || NOLOOK.has(scene) || (scene.background == null && R.getClearAlpha() < 1 && !P.alphaOK)) return raw(scene, cam);
    busy = true; const t0 = performance.now();
    try {
      for (const h of HOOKS.before) h(scene, cam);
      prepare(scene); placeRig(scene, cam); contacts(scene, cam);
      cur.scene = scene; cur.cam = cam; cam.updateMatrixWorld(); cam.updateProjectionMatrix && cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const d = cam.userData.lookDof; cur.dof = d ? { focus: d.focus, depth: d.depth, aperture: d.aperture ?? P.dofAperture, maxPx: d.maxPx ?? P.dofMaxPx } : null; dofPass.enabled = !!cur.dof;
      const ac = R.autoClear; R.autoClear = true; composer.render(); R.autoClear = ac;
    } finally { busy = false; cam.userData.lookDof = null; }
    stats.frames++; stats.ms += performance.now() - t0; return undefined;
  };
  const LOOK = {
    on: true, preset: name, P, R, stats, composer, envTex,
    // depth of field for THIS paint only (a close shot calls it every frame before paint): at = a Vector3 to keep sharp (a face), or focus = distance
    // o.face = a block figure (focus on the front of its face), o.at = a world point, o.focus = a distance; o.depth = how far in front of and
    // behind the focus stays sharp (world units, default 12% of the distance): give it room for a prop or a hand that must read
    dof(cam, o = {}) { const at = o.face ? (o.face.mouthPos ? o.face.mouthPos() : o.face.headPos()) : o.at; const f = at ? cam.position.distanceTo(at) : (o.focus ?? 2); cam.userData.lookDof = { focus: f, depth: o.depth, aperture: o.aperture, maxPx: o.maxPx }; },
    // register characters: contact shadows under their feet, a rim on their standard materials. o.feet() may return the feet point.
    characters(...objs) { for (let o of objs.flat()) { if (!o) continue; const root = o.root ?? o; if (CHARS.has(root)) continue; const own = new Set(); root.traverse((m) => own.add(m));
      CHARS.set(root, { o, decals: new Map(), own, w: o.contactW ?? 0, h: o.h ?? 1.6, scale: o.contactScale ?? 1, feet: o.feet }); } },
    // keep a scene or a material out of the look (a scene painted with a 2D filter, a sign that must stay flat)
    noLook(...xs) { xs.flat().forEach((x) => x && NOLOOK.add(x)); },
    set(k, v) { P[k] = v; const g = { exposure: 'expoK', vignette: 'vignette', contrast: 'contrast', saturation: 'saturation' }[k]; if (g) gradeU[g].value = v; },
  };
  HOOKS.look = LOOK; if (HOOKS.figs) LOOK.characters(HOOKS.figs); return LOOK;
}
