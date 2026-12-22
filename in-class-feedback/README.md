# Cockpit Sequencer

**NMED 3203 · In Class Assignment · Premise 03 Feedback**

[Open the project](https://alibicakcioglu.github.io/in-class-feedback/) · [Notes and comparison](https://alibicakcioglu.github.io/in-class-feedback/notes.html)

## What I made

A night drive that makes one hidden state readable: how long the car has been on the wrong tyre.

- **Right now:** sparks, water, dust or stones, each with its own sound. They stop as soon as the right tyre is on.
- **In total:** chips, cracks and dirt on the windscreen. They stay until a new drive.
- **Next:** an amber lamp announces the ground ahead.

There is no damage meter on purpose. The annotated before/after comparison is in `notes.html`.

The rule is in `rules.js`: `tireMatches()`, `advanceDrive()` and `getFrame()`. `view.js` draws, `sound.js` plays, `main.js` connects them.

## How to use it

1. Choose **A** (the car reacts at once) or **B** (the reaction builds up) and press **Start engine**.
2. Match the tyre to the ground with keys `1`–`4` or by tapping. The order of the grounds changes every drive.
3. Finish two laps before you spend 10 seconds on the wrong tyre. The end card shows where you lost them.

Space pauses, `R` resets.

## Test

I had other people try it on 22 December 2026. They said two things: it was not clear which weather stood for what, and they wanted to change tyres with keys. In this version every tyre button names its ground (Rain is for wet road, Off-road for sand), the amber lamp names the ground that comes next, and keys `1`–`4` change the tyre. They liked the new view from the driver's seat a lot.

## AI note

- **ChatGPT:** wrote the first version of the project with me.
- **Claude (Anthropic), 22 December 2026:** rebuilt the drive in 3D with three.js, made the sound, and wrote this README and `notes.html`.
- **What I changed:** I was happy with the idea of the first version but not with how it looked. The rule and the two conditions stayed; I had the whole view from the driver's seat made again.

## Credits

- Ali Eren Bıçakçıoğlu
- Premise and brief: Interactive Media Applications lab., Mert Seven, PhD
- three.js (MIT) and Space Grotesk (OFL), see `licenses/`
