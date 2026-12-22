# Island Derby

**NMED 3203 · In Class Assignment · Asset Based · Premise 07 Emergence**

[Open the project](https://alibicakcioglu.github.io/in-class-asset-based/) · [Notes and comparison](https://alibicakcioglu.github.io/in-class-asset-based/notes.html)

**Design decision:** the participant cannot move anyone; they can only change the rule all players share.

## What I made

A new island where the lab's characters play football by themselves. No formation or passing plan is written anywhere. Each player only follows local rules (`rules.js`):

1. Should I run to the ball? (`runsToBall`)
2. Is a teammate too close? Then move away. (`keepSpace`)
3. Not running? Stay within reach of the ball. (`stayUseful`)
4. Got the ball? Shoot, pass or dribble. (`touch`)

Change the first rule from "everyone" to "the nearest one" and a crowd turns into a team that passes.

## How I used the assets

- Ten character recipes became two teams: striped shirts, scarves in the team colour, empty hands.
- The lighthouse, the beach umbrella and chair, and the town square's lamps and flags were combined on one new island.
- Six more characters are the crowd.
- The pitch, goals, ball and rules are new. See `island.js`.

## How to use it

- Choose who runs to the ball, and move the **personal space** slider.
- Click the pitch to drop a new ball. **Lines** shows the shape teammates make.
- Keys: `1` everyone, `2` nearest, `←` `→` space, `L` lines, Esc restart.

## AI note

- **Claude (Anthropic), 22 December 2026:** suggested the idea, wrote the code, this README and `notes.html`, and ran the test matches in the notes.

## Credits

- Ali Eren Bıçakçıoğlu
- Interactive Media Applications lab., Mert Seven, PhD (characters, places, engine)
- three.js (MIT) and fonts (OFL), see `licenses/`
