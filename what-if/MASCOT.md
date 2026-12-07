# "You": the What If mascot

![mascot sheet](mascot_sheet.png)

"You" stands in for the viewer. Same outfit every episode, so a viewer spots the channel from one frame.
The vibe is a cool anime lead: messy dark hair, a dark jacket, glowing eyes when the power kicks in. The design is
our own and must stay that way (see SKILL.md, "Never").

## Design
| Part | Value | Why |
|---|---|---|
| Head | house bean head, seed 42, skin `SKINS[0]` (`#ffe2c2`) | A person, not a silhouette. Fits the parent cast |
| Hair | midnight navy `#1d1b2b`, irregular swept spikes, jagged fringe (`hat: "spiky"`) | The main shape at thumbnail size |
| Eyes | house deadpan lidded eyes; **glow** in `POWER[kind]` when the power is on | The power meter (see below) |
| Jacket | slate `#33384f`, open front with a lapel V, plain panels | The dark block that holds the frame |
| Tee | white `#f3f1ec` (`shirt`) | A bright strip that reads against dark sets |
| Jeans | charcoal `#2a2c36` | Dark base, like the parent cast |
| Sneakers | white `#f4f1ea` | Reads on every floor colour |

Everything is drawn by `toon.ts` (`bodyFront` / `bodySide`) through the optional `Outfit` fields
`hat: "spiky"`, `hair`, `shirt`, `eyeGlow`, `glow`. The bridge cast doesn't use them, and its drawing is pixel-identical.

## Power colours (`POWER` in mascot.ts)
| Kind | Colour | Premises |
|---|---|---|
| `size` | `#5fd6ff` ice blue | shrink, grow, density |
| `mind` | `#b78cff` violet | memory, mind reading, talk to animals |
| `time` | `#ffc94d` amber | stop time, never sleep, immortal |
| `body` | `#6cf08a` green | speed, strength, night vision, gills, no pain |
| `world` | `#ff6f9c` pink | everyone else changes, gravity / Moon / last person |

## Rules
- Never change the outfit for a premise. Add props in their hands or at their feet instead (a lab coat is a prop, not a new outfit).
- Expressions come from the house set: `neutral smile grin laugh shock nervous dazed pained relief smile_closed`.
  The power-on look is `neutral` + glowing eyes (cool, calm). Normal moments use `smile`; comedy beats use `shock`/`nervous`.
- Supporting characters use the parent `townsfolk()` / `soldier()` style builders with new outfits, never the mascot's colours.
- Use `you(kind, glow, flickerFrame)` for every frame. Don't set `glow` by hand in `cast.ts`.

## Power aura (`drawYouAura` / `drawYouPowered` in mascot.ts)
While a power is on, "You" gets an animated aura in the power colour. From back to front:
1. A ground light pool.
2. A wide soft glow.
3. Flickering flame tongues rising off the silhouette.
4. The body.
5. A hot rim light on the hair, head and torso.
6. Rising sparks.

- Strength `k` follows the GLOW track (0 = plain body), and `t` is seconds (frame / 30).
- `drawYouPowered(g, power, t, k)` is the hero pose: `neutral` face, a −3° head tilt, glowing eyes, and the aura.
- See `mascot_aura.png` (all five colours) and `mascot_aura.mp4` (power-up and colour changes).
- Use the full aura on the hook and the power-up beats. In wins shots, keep `k` at 0.4-0.6 so the set stays readable. On "Here's the catch.", flicker it with the eyes, then cut it to 0.
