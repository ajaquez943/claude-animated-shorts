# House look and length (mandatory for every new episode)

These rules come from the channel's analytics and from the user's direct feedback. They override older numbers in FORMAT.md and SKILL.md.

## Length: 35–55 s
- Analytics on the 85–95 s episodes: 70% viewed vs. swiped away, but only about 65% average viewed. Long videos stall around 1,000 views.
- Write about 9–10 lines (about 110–140 words). Use 0.3 s gaps between lines all the way through.
- **Loop the ending.** No fade to black: set `FADE_AT = 9999` and end the video 0.5 s after the last word. The last line should flow back into line 1.
- Reference episode: `src/videos/ai-jobs/` (41 s).

## Detail level: every set is dressed
The user asked for "more details to background" and approved the AI jobs episode as the standard. A set is never just walls, a floor and the main props. Use `src/videos/ai-jobs/decor.ts`:

| Where | Minimum dressing |
|---|---|
| Any sky | `city()` windowed buildings (some windows lit, rooftop vents and antennas) plus `clouds()` |
| Streets and roads | sidewalks, `tree()`, `streetLamp()`, `bench()`, shop fronts with `awning()` and doors, `pottedPlant()` |
| Offices and rooms | colored side walls, 2–3 `poster()`s, `shelf()`, `wallClock()`, `pendant()` lamps, `rug()`, a plant, small desk props (`deskMug`, `deskPlant`) |
| Hospitals, kitchens, special rooms | 5+ props that say what the room is (monitor with a live line, IV stand, curtain / fridge, stove, fruit, pans) |
| Dark or abstract sets | stars or `motes()` so the background is never empty |

Rules:
- **Hide clutter that blocks the story.** For example, pendant lamps are hidden in the overhead office shot.
- Keep the backgrounds vivid, but keep the characters and captions the most readable things in the frame.
- Check every set in a stills contact sheet before the full render.

## Pipeline
- **Default: Remotion + three.js,** rendered in the cloud, and the MP4 is delivered directly.
- **Blender (`blender/`)** is only for when the user asks for it, or when an episode needs something Remotion can't do.
