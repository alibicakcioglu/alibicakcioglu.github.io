# Arka Direğe!

**NMED 3203 · In Class Assignment · Premise 04 Temporality**

[Open the project](https://alibicakcioglu.github.io/in-class-temporality/) · [Notes and diagram](https://alibicakcioglu.github.io/in-class-temporality/notes.html)

## What I made

A football game against your own past. You take a corner, time rewinds, and you run as the striker to score from that same cross.

- **Stored history:** the path of your cross. Your past self at the corner is ice blue.
- **Present action:** your run and your shot, in orange. The past kicks with your first step, so the only time you have is the flight you chose earlier.
- **Replay offset:** after each goal the past is 0.1 seconds further ahead of you.
- **Seeing it arrive:** a ring closes around the landing point and meets the inner ring when the ball is there.

The timing diagram is in `notes.html`, and two bars at the bottom of the game draw it live.

The rule is in `rules.js`: `record()` stores the history, `ballAt()` reads it, `begin()` starts past and present together, `aheadOf()` is the offset. `view.js`, `pitch.js` and `player.js` draw, `sound.js` plays, `main.js` connects them.

## How to use it

1. Press on a target, hold, release. The longer you hold, the longer the ball stays in the air. The defender gets that time too.
2. Time rewinds and stands still. Run to the ring with W A S D, the arrow keys, a click or your finger.
3. Shoot with Space or the button when the rings meet.

`N` takes a new cross. TR | EN changes the language.

## Test

I had other people try it on 22 December 2026. They moved the target with W A S D before the cross, and that time was added to the run, so reaching the ball was too easy. I had noticed it too. Now the clock is stopped while you aim, and the kick and the first step happen together.

## AI note

- **ChatGPT:** wrote the first version of the project with me. In it the controls were outside the pitch; I had them moved onto a larger pitch.
- **Claude (Anthropic), 22 December 2026:** fixed the clock, rebuilt the game in 3D with three.js, made the sound, and wrote this README and `notes.html`.
- **What I changed:** the idea stayed, but I was not happy with how the game looked and with the extra running time. I had both changed after people tried it.

## Credits

- Ali Eren Bıçakçıoğlu
- Premise and brief: Interactive Media Applications lab., Mert Seven, PhD
- three.js (MIT) and Space Grotesk (OFL), see `licenses/`
