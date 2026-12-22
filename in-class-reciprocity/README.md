# Cyber Flora

**NMED 3203 · In Class Assignment · Premise 02 Reciprocity**

[Open the project](https://alibicakcioglu.github.io/in-class-reciprocity/) · [Notes and diagram](https://alibicakcioglu.github.io/in-class-reciprocity/notes.html)

## What I made

A motherboard whose chips answer your attention. New response state: **thermal lockout**.

- **Entry rule:** a chip reaches 100% load (3 seconds of attention from empty).
- **Visible behaviour:** it turns red and holds your cursor and focus for 4 seconds.
- **Next turn:** it lets go, turns grey and empties. If you leave before 100%, it keeps the load and cools slowly.

The rule is in `engine.mjs`: `tick()`, `_release()`, `ABSORPTION_MS`, `LOCK_MS`, `FADE_MS`.

## How to use it

Hover over a chip, use Tab, or press and hold on a phone. Leave before 100% to let it cool. Esc releases you early. Switch between **Infinite Capacity** and **Overload Trap** to compare.

## AI note

- **ChatGPT:** wrote the project’s code with me.
- **What I changed:** in the first version a chip forgot me as soon as I left, and every chip had a label. I had it changed so a chip keeps its load, cools slowly while I am away and continues where I left off. The labels were removed, so you learn a chip by touching it.
- **Claude (Anthropic), 22 December 2026:** prepared this folder from my existing project, wrote this README and `notes.html`, and took the screenshots.

## Credits

- Ali Eren Bıçakçıoğlu
- Premise and brief: Interactive Media Applications lab., Mert Seven, PhD
- Google Fonts (system fonts are used if they do not load)
