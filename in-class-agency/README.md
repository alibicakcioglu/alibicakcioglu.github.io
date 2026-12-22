# Wake the Band

**NMED 3203 · In Class Assignment · Premise 01 Agency**

[Open the project](https://alibicakcioglu.github.io/in-class-agency/) · [Notes and diagram](https://alibicakcioglu.github.io/in-class-agency/notes.html)

## What I changed

A mapping variation of **Key Orchestra**, from the lab's task "Let the participant choose which musician a key controls."

- **Input:** press a key and click a musician.
- **Rule:** that key now belongs to the musician you chose (`give()` and `ruleFor()` in `script.js`).
- **Response:** the musician wakes up, shows your letter and plays.

In the original, every key already has a musician. Here all twelve are asleep and no key works until the player decides. **Space** switches to "system decides" so the two rules can be compared.

## How to use it

1. Press any letter or number, then click the musician it should wake. You can also click first and press after.
2. Press the same key again to play.
3. Click an awake musician and press another key to move them. If that key is taken, the two swap.
4. On a phone, use the keys on the screen.
5. Open **CODE** to change the settings live. Esc starts again.

## Test

I had other people try it on 22 December 2026. They found it easy to understand. They said it is easier when you can press the keys, so a letter can be given from the keyboard: press it, then click the musician it should wake.

## AI note

- **Claude (Anthropic), 22 December 2026:** wrote the code, this README and `notes.html`, based on the choices I made in our conversation.
- **One thing I rejected:** Claude first suggested a football crowd where vowels chant and consonants drum. I did not want it. I kept the idea of a key waking a person, and asked for a clear version that stays close to the lab's own brief and does not mix with another premise.

## Credits

- Ali Eren Bıçakçıoğlu
- Built on Key Orchestra. Characters, stage and engine: Interactive Media Applications lab., Mert Seven, PhD
- three.js (MIT) and fonts (OFL), see `licenses/`
