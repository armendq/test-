// THE LEAGUE: the six racers (CONCEPT.md L6). Their look and running style are drawn by the renderer only and never touch the physics:
// in the simulation every racer has the same body. k: the town cast entry (talewend/house_pilot/town/kit/town.js TOWNCAST, read only).
// stride: metres per running cycle (two footfalls), used by film.js for the legs and by audio.py for the footsteps.
export const RACERS = [
  { bib: 1, k: 'dill', who: 'the clerk with glasses', style: { arm: 0.55, elbow: 1.55, lean: 0.07, bounce: 0.02, stride: 2.0, wide: 0.08 } },
  { bib: 2, k: 'n2', who: 'the woman with the braid', style: { arm: 1.0, elbow: 1.25, lean: 0.17, bounce: 0.03, stride: 2.2, wide: 0.1 } },
  { bib: 3, k: 'dad', who: 'the bearded dad', style: { arm: 1.3, elbow: 1.1, lean: 0.12, bounce: 0.055, stride: 2.1, wide: 0.16 } },
  { bib: 4, k: 'n1', cap: 1, who: 'the man in the cap', style: { arm: 1.1, elbow: 1.35, lean: 0.24, bounce: 0.03, stride: 2.35, wide: 0.1 } },
  { bib: 5, k: 'n3', who: 'the woman with the bun', style: { arm: 0.9, elbow: 1.4, lean: 0.15, bounce: 0.04, stride: 1.75, wide: 0.12 } },
  { bib: 6, k: 'pell', baker: 1, who: 'the baker in her white cap', style: { arm: 1.05, elbow: 0.7, lean: 0.1, bounce: 0.045, stride: 1.9, wide: 0.42 } },
];
