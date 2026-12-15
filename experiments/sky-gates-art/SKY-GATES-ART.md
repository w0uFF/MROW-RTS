# Sky Gates · Kenney visual prototype

This is a Defold GUI presentation module, not a released arcade build. It
does not include or modify Sky Gates simulation, scoring, audio, input, or netcode.
The current private Windows build is not its integration base.

- **Tappy Plane:** three-frame yellow biplane and blue rival.
- **Background Elements Remastered:** muted clouds, mountains and foothills.
- **UI Pack – Sci-fi:** cropped/recolored gate caps. All three are Kenney CC0.

Register `/art/sky_gates_kenney.atlas` as `sky_gates_kenney` in the host GUI.
Initialize the view with the game's box-node factory, playable bounds
`{l,b,r,t}` in GUI units, and maximum simultaneous visible gate count.
Pass `{time, gates, plane, rival}` to the view update. A gate is
`{l,r,b,t}` with the upper/lower bounds of its **opening**; the graphics
use those exact limits rather than defining their own collision sizes.
Each displayed plane is `{x,y,w,h}`, or nil when absent.
Use the same GUI coordinates and current transforms as the host game.

To reproduce the art and preview, use Pillow and an existing Kenney archive:

```sh
python tools/prepare_sky_art.py "Kenney Game Assets All-in-1.zip"
texlua tests/sky_gates_kenney_gui_test.lua --preview
python tools/preview_sky.py
```

The test checks atlas references, an unchanged node count and 401 gate
positions including clipping at screen edges. The PNG is drawn from those GUI
nodes with a fixture instead of a running game. Defold render, controls and
live Duo behavior are not validated by this prototype.
