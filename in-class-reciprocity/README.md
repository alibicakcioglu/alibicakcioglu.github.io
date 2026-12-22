# Slow Light

**NMED 3203 · In Class Assignment · Premise 02 Reciprocity**

[Open the project](https://alibicakcioglu.github.io/in-class-reciprocity/) · [Notes and diagram](https://alibicakcioglu.github.io/in-class-reciprocity/notes.html)

## What I made

A night forest where six owls answer the way you move a lantern. It is a remix of the lab’s Eye Field. New response state: **curious**.

- **Entry rule:** the lantern moves slowly for 1.2 seconds.
- **Visible behaviour:** the boldest owl tilts its head, asks “hoo?” and flies to a nearer branch. The others follow.
- **Next turn:** stop, and it lands on your lantern. Rush, and they all leave.

They remember. After a scare the same slow light needs 1.4 seconds more, and wary owls do not blink back. Each landing repairs one scare. If you do nothing, one of them calls you. **Good night** ends the talk.

The rule is in `rules.js`: `gestureOf()`, `slowNeeded()`, `step()`, `scare()`, `blink()`. `main.js` measures the lantern, `view.js`, `owl.js` and `forest.js` draw, `sound.js` plays.

## How to use it

1. Press **Light the lantern**. Move the mouse, or drag with a finger.
2. Move slowly until an owl comes closer. Then stop and wait.
3. Click or tap to blink the light. Then rush once, and try the same slow light again.

W A S D or the arrow keys move the lantern: hold a key calmly for a slow light, hit the keys fast one after another to rush. Space blinks, `G` says good night, `R` resets.

## Test

I had other people try it on 22 December 2026. They liked it a lot. One thing they noticed: with W A S D the lantern could never rush, however fast they went back and forth. Now hitting the keys fast counts as rushing.

## AI note

- **ChatGPT:** wrote Cyber Flora with me, my first answer to this premise. It is still at [/cyber-flora/](https://alibicakcioglu.github.io/cyber-flora/).
- **Claude (Anthropic), 22 December 2026:** coded Slow Light from the lab’s brief (rule, owls, forest, sound) and wrote this README and `notes.html`.
- **What I rejected:** Cyber Flora. It did not make sense for this premise, so I had it replaced with a piece built on the lab’s task “Add a curious mood for slow movement”.

## Credits

- Ali Eren Bıçakçıoğlu
- Premise, brief and the Eye Field example: Interactive Media Applications lab., Mert Seven, PhD
- three.js (MIT) and Space Grotesk (OFL), see `licenses/`
