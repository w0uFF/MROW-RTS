# Pocket Putt: course art study

Presentation prototype checked against the archived 0.8.9 source. This work is not integrated into 0.9.40. The import scripts use local Kenney All-in-1 archives; no binaries or art archive are included in Git.

1. Run `python tools/import_putt_kenney_props.py <3d-assets-zip>` from the game checkout to import the flags and landmarks (requires Pillow).
2. Run `python tools/compose_putt_bunkers.py <2d-assets-zip>` to bake the three bunker textures (requires Pillow and NumPy).
3. The included integration diff targets 0.8.9 only. Rebase the UI changes against the intended source before building.

The course geometry, scoring and ball physics are unchanged. The bunker boundary matches the same ellipse as the rolling drag; the bunker labels are removed.

Art sources: [Kenney Minigolf Kit](https://kenney.nl/assets/minigolf-kit), [Kenney Mini Forest](https://kenney.nl/assets/mini-forest), and `Retro Textures Fantasy/PNG/floor_ground_sand.png` from the Kenney pack.
