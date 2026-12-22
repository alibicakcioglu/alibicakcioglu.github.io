# Cockpit Sequencer

**NMED 3203 · In Class Assignment · Premise 03 Feedback**

[Open the project](https://alibicakcioglu.github.io/in-class-feedback/) · [Notes and diagram](https://alibicakcioglu.github.io/in-class-feedback/notes.html)

## What I made

A driving task that makes one hidden state readable: how long the car has been on the wrong tyre. Spray, smoke, dust or stones show the mismatch right now; cracks in the windscreen show the total. The annotated before/after comparison is in `notes.html`.

The rule is in `script.js`: `tireMatches()`, `advanceDrive()`, `getFrame()` and the `DESIGN` object.

## How to use it

Choose condition A (immediate) or B (gradual) and press **Start engine**. Match the tyre to the road with keys 1–4 or by tapping. R resets.

## AI note

- **ChatGPT:** wrote the project’s code with me.
- **What I changed:** in the first version the scene did not fill the screen and the terrains were not different enough. I had it changed so each terrain has its own landscape, the cockpit fills the window and the next surface is announced by a separate warning lamp.
- **Claude (Anthropic), 22 December 2026:** prepared this folder from my existing project, wrote this README and `notes.html`, and took the screenshots.

## Credits

- Ali Eren Bıçakçıoğlu
- Premise and brief: Interactive Media Applications lab., Mert Seven, PhD
