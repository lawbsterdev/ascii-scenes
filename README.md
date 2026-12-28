# ASCII Scenes

Ten animated backdrops for the Claude Code desktop app, drawn live with text characters. They follow your cursor, answer your clicks, and change with what Claude is doing: tool calls, errors, subagents and how full the context is.

![A green spider walks across her web to the cursor](media/spider.webp)

## Install

In the desktop app:

1. Click **+** next to the prompt box, then **Plugins**.
2. Choose **Add marketplace** and enter `lawbsterdev/ascii-scenes`.
3. Choose **Add plugin** on ASCII Scenes.

Or at the prompt of a terminal session, where Claude Code asks you to confirm the marketplace and pick a scope:

```
/plugin install ascii-scenes --marketplace lawbsterdev/ascii-scenes
```

Then open a session in the desktop app. If the backdrop has not changed, start a new session.

## Use

Type `/scene` and a name to switch, or `/scene` alone for the next one. Your choice is kept for later sessions.

```
/scene kraken
```

| | |
| --- | --- |
| <img src="media/spider.webp" width="400" alt="Spider"><br>`/scene spider` | <img src="media/sea.webp" width="400" alt="Deep sea"><br>`/scene sea` |
| <img src="media/wheat.webp" width="400" alt="Wheat field"><br>`/scene wheat` | <img src="media/snake.webp" width="400" alt="Giant snake"><br>`/scene snake` |
| <img src="media/kraken.webp" width="400" alt="Kraken"><br>`/scene kraken` | <img src="media/forest.webp" width="400" alt="Night forest"><br>`/scene forest` |
| <img src="media/koi.webp" width="400" alt="Koi pond"><br>`/scene koi` | <img src="media/hole.webp" width="400" alt="Black hole"><br>`/scene hole` |
| <img src="media/city.webp" width="400" alt="Neon city"><br>`/scene city` | <img src="media/rex.webp" width="400" alt="T. rex"><br>`/scene rex` |

## What moves them

You:

| Scene | Cursor | Click |
| --- | --- | --- |
| `spider` | The web bends and she runs over to you | A ripple runs through the web |
| `sea` | The shoal circles you, then the anglerfish comes | The fish scatter and the anglerfish snaps |
| `wheat` | Nothing, it is the calm one | Nothing |
| `snake` | She slides over, rears up and spreads her hood | She strikes |
| `kraken` | Its eyes follow you and its arms reach for you | Spray, a swell, and every arm lunges |
| `forest` | The stag watches you | Rings spread over the water |
| `koi` | The koi gather around you | You drop food and they rush to it |
| `hole` | Space bends around the cursor | A ring of bent light runs out |
| `city` | Searchlights and the billboard eye follow you, and the whale drifts over | A ring of light runs out |
| `rex` | She follows you while you move and snaps if you come close | She roars |

Claude:

| Scene | Tool call | Failed tool call | Subagent | Context fills up |
| --- | --- | --- | --- | --- |
| `spider` | More thread in the web | A torn red thread | A small spider on a thread | The marks on her back light up |
| `sea` | Bubbles | A fish skeleton on the sea floor | A small jellyfish | Less daylight |
| `wheat` | A gust of wind | A red poppy | A crow | The wheat turns from green to gold |
| `snake` | Light runs down her body | A glowing crack in the wall | A small blue snake | She grows longer |
| `kraken` | Lightning | A burning wreck | One more arm | The head rises from the water |
| `forest` | Light runs through the tree | Some leaves turn red | A drifting light | The water and mist rise |
| `koi` | A drop falls on the water | A red maple leaf | A small koi | Day turns to dusk |
| `hole` | The jets flare | A red comet | A small world in orbit | The black hole grows |
| `city` | Windows switch on and off | A red warning sign | A drone | More windows are lit |
| `rex` | A burst of lava and lightning | A red falling star | A flying reptile | The lava lake rises |

Failed calls stay in the scene until you clear the conversation or resume another one. A subagent leaves when its work is done. Up to six of each are drawn.

## Good to know

- The scenes run on the graphics card and need a fairly fast one. Where they run too slowly, the app shows a still picture of the scene instead.
- With reduced motion turned on, and in the mobile app, you also get the still picture. A terminal draws no backdrop.
- `kraken` and `rex` have lightning, which shows as short flashes. Pick another scene if flashes bother you.
- The scenes are dark, so the plugin sets dark colors for the app too, with an accent color for each scene.

## What it reads

The plugin counts tool calls and failed ones, and reads the session status, the number of subagents and the percentage of context in use. It does not look at your prompts, your files or Claude's replies. It stores one thing, the name of the scene you picked, and sends nothing anywhere.

## Contributing

Ideas, fixes and new scenes are welcome as issues and pull requests.

Each scene is one file in `hooks/`, named after its command. `hooks/register.tsx` counts the signals and picks the scene, and `hooks/stills.ts` holds the still pictures. Check a change with:

```
claude plugin validate .
claude plugin test .
```

## License

[MIT](LICENSE). The color helper, `hooks/make-colors.js` and its types, comes from Claude Code's plugin authoring kit and is not covered by this license.

This is a personal project. It is not made or endorsed by Anthropic.
