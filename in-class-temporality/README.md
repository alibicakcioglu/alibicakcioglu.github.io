# Arka Direğe!

**NMED 3203 · In Class Assignment · Premise 04 Temporality**

[Open the project](https://alibicakcioglu.github.io/in-class-temporality/) · [Notes and diagram](https://alibicakcioglu.github.io/in-class-temporality/notes.html)

## What I made

A two-round football game. In round one you take a corner; in round two the game replays it on the same clock and you run to score from it. The recorded kick happens with your first step, so the only time you have is the flight you chose earlier. The timing diagram is in `notes.html`, and the project page draws it live.

The rule is in `game.js`: `cross()` stores the history, `replay()` restarts the clock, `ballAt()` reads the history.

## How to use it

Press on the pitch, drag to aim, release to cross. Then run with W A S D (or tap) and shoot with Space or the button.

## Test

I had other people try it on 22 December 2026. They moved the target with W A S D before the cross, and that time was added to the run, so reaching the ball was too easy. I had noticed it too. Now the clock is stopped while you aim, and the kick and the first step happen together.

## AI note

- **ChatGPT:** wrote the project’s code with me.
- **What I changed:** in the first version the controls were outside the pitch. I had them moved onto a larger pitch, and the corner and the run now start directly with your first click or key.
- **Claude (Anthropic), 22 December 2026:** prepared this folder from my existing project, wrote this README and `notes.html`, and took the screenshots.

## Credits

- Ali Eren Bıçakçıoğlu
- Premise and brief: Interactive Media Applications lab., Mert Seven, PhD
