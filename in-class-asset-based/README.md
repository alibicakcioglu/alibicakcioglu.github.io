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
5. Held it for too long? You must pass. (`mustPass`, 1 second by default)

Every player also has a **speed** and a **shot** rating out of 100. Shot 82 means 82 of 100 shots are on target; for goalkeepers it is the share of shots saved.

Change the first rule from "the nearest one" to "everyone" and a team that passes turns into a crowd.

## How I used the assets

- Ten character recipes became two teams: striped shirts, scarves in the team colour, empty hands.
- The lighthouse, the beach umbrella and chair, and the town square's lamps and flags were combined on one new island.
- Six more characters are the crowd.
- The pitch, goals, ball and rules are new. See `island.js`.

## How to use it

- Choose who runs to the ball, and move the **personal space** slider.
- Switch **must pass** on or off and choose the number of seconds.
- Open **PLAYERS** to change each islander's ratings.
- Click the pitch to drop a new ball. **Lines** shows the shape teammates make.
- Keys: `1` everyone, `2` nearest, `←` `→` space, `P` must pass, `L` lines, Esc restart.

## AI note

- **Claude (Anthropic), 22 December 2026:** suggested the idea, wrote the code, this README and `notes.html`, and ran the test matches in the notes.
- **What I changed:** in Claude's first version all players were equal and could keep the ball as long as they liked. I asked for a must-pass time limit that is on by default, and for speed and shot ratings out of 100 for each player. I also made "the nearest one" the opening rule, so the match starts with the lines and the passing shape visible.

## Credits

- Ali Eren Bıçakçıoğlu
- Interactive Media Applications lab., Mert Seven, PhD (characters, places, engine)
- three.js (MIT) and fonts (OFL), see `licenses/`
