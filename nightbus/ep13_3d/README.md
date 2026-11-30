# 3D build: The Night Bus ep 13 (model for later 3D Night Bus episodes)

Same engine and steps as whereitgoes/ep14_3d/README.md, with these differences:

- Voice af_bella at 0.95. No caps.py: the captions are full sentences in the series style (Crimson Text, top band, gold on lines 1, 3, 7 and the last line), drawn by drawCap in film.js from timing.json `lines`. Build timing.json from words.json and lines.json with the short snippet in the 2026-11-30 STATE notes.
- Characters: Otto (badger driver, blue coat, navy cap with a gold band) and the passenger are canvas cards in film.js (class Otto, class Gnome). The bus (makeBus: yellow N1 NIGHT, door at x 1.6 between the wheels), bench, bus stop sign, lantern with a point light, tufts, trees, the oak and the mushroom house are toon-shaded meshes. The cabin scene I holds the souvenir board (drawBoard, one item per passenger, episodes 1 to 13) and the back seat.
- Ending: the passenger gets home, then one clue to the next passenger, shown and spoken, and the film holds on the clue picture. No guess call in the voice or on screen (YouTube turns comments off for made for kids).
