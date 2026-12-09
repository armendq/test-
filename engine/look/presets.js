// engine/look/presets.js: one preset per series. Each keeps its series' palette and signature; the look only adds light, depth and finish.
// Numbers: exposure (multiplier before tone mapping), contrast (0 = none, a soft S curve), saturation (1 = none), vignette (0..1 at the corners),
// shadowTint / highTint (added in display space, about +-0.03), gain (per channel), env (image-based light), night (env share kept in a dark scene),
// key / fill (camera-relative lights, no shadows), rim (fresnel rim on characters), ao (strength), aoMix (how much of it reaches the picture),
// aoRadius (world units), aoScale (size of the occlusion buffer), bloom / bloomThreshold / bloomScale, aa ('smaa', 'fxaa' or 'none'), msaa (samples on the scene buffer), convert (flat
// Lambert or Phong materials to standard), convertToon (toon materials too), roughness (for converted materials), noise / noiseChar (surface
// noise on sets and on characters), noiseFreq, contact (contact shadow darkness), dofAperture / dofMaxPx (close shots that ask for it),
// glow (additive glows are multiplied by this: they add before tone mapping in the look), toneMapping (only to override the renderer's: 7 = three's Neutral), hemiCut (share of the scene's hemisphere and ambient light the
// image-based light replaces during the look's render: keeps the light budget, so nothing washes out), aoThick (occluders further in front
// than this, in world units, do not darken: no halos round flat cards or foreground figures).
const base = {
  exposure: 1, contrast: 0.1, saturation: 1.04, vignette: 0.08, shadowTint: [0, 0, 0], highTint: [0, 0, 0], gain: [1, 1, 1],
  env: 0.45, night: 0.25, hemiCut: 0, aoThick: 0.15, key: 0.45, fill: 0.2, keyColor: 0xFFF1DC, fillColor: 0xD4E2FF, rim: 0.3, rimColor: 0xFFF0D8,
  ao: 1.0, aoMix: 0.75, aoRadius: 0.24, aoScale: 0.4, bloom: 0.14, bloomThreshold: 2.5, bloomScale: 0.5, aa: 'smaa', msaa: 0,
  convert: true, convertToon: false, roughness: 0.8, noise: 0.045, noiseChar: 0.015, noiseFreq: 1.6, contact: 0.42, dofAperture: 1.4, dofMaxPx: 7, glow: 1.8,
};
export const PRESETS = {
  // Talewend house stories: warm daylight rooms (and its blue nights), amber lamps, soft shadows. ACES stays the kit's.
  house: { ...base, exposure: 1.0, contrast: 0.14, saturation: 1.06, vignette: 0.05, shadowTint: [0.01, 0.003, -0.006], highTint: [0.01, 0.005, -0.005],
    env: 0.18, night: 0.22, hemiCut: 0.35, key: 0, fill: 0, keyColor: 0xFFE4C2, rim: 0.25, rimColor: 0xFFDDB0, ao: 0.8, aoMix: 0.55, aoRadius: 0.18, aoScale: 0.5, bloom: 0.14, bloomThreshold: 3.0 },
  // Crowdstoon's town: bright saturated daylight, clean colours, no haze.
  town: { ...base, exposure: 1.0, contrast: 0.14, saturation: 1.08, vignette: 0.04, shadowTint: [-0.004, 0.0, 0.008], highTint: [0.006, 0.004, 0.0],
    env: 0.18, night: 0.4, hemiCut: 0.35, key: 0, fill: 0, rim: 0.22, ao: 0.8, aoMix: 0.55, aoRadius: 0.18, aoScale: 0.5, bloom: 0.1, bloomThreshold: 3.0, noise: 0.035 },
  // Odd Postcards: cinematic, teal in the shadows, warm paper in the highlights. Its toon sets stay toon unless convertToon is set.
  postcard: { ...base, exposure: 1.0, contrast: 0.16, saturation: 1.0, vignette: 0.14, shadowTint: [-0.018, 0.008, 0.022], highTint: [0.026, 0.014, -0.012],
    env: 0.5, key: 0.0, fill: 0.0, rim: 0.0, aoMix: 0.5, aoThick: 0.1, bloom: 0.12, bloomThreshold: 1.3, toneMapping: 7, noise: 0.05 },
  // CutSignal, Where It Goes: clean, bright, white and grey daylight with its yellow tape. The lightest touch.
  wig: { ...base, exposure: 1.02, contrast: 0.08, saturation: 1.04, vignette: 0.04, env: 0.5, key: 0.0, fill: 0.0, rim: 0.0, ao: 0.9, aoMix: 0.6, aoScale: 0.35,
    bloom: 0, toneMapping: 7, noise: 0.03 },
};
