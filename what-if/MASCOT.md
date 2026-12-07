# "You": the What If mascot

![mascot sheet](mascot_sheet.png)

"You" stands in for the viewer. Same outfit every episode, so a viewer spots the channel from one frame.

## Design
| Part | Value | Why |
|---|---|---|
| Head | house bean head, seed 42, skin `SKINS[1]` (`#f5c9a0`) | A person, not a silhouette. Fits the parent cast |
| Beanie | tomato knit `#e0473c`, folded ribbed cuff, ribs | The main shape at thumbnail size |
| Pom-pom | cream `#f4efe2` off; `POWER[kind]` + halo when on | The power meter (see below) |
| Glasses | round, gold `#c9962a`, ink rims | Curious and nerdy. The house deadpan eyes stay readable behind them |
| Vest | mustard puffer `#f2b23e`, quilt lines, centre zip | The warm colour block that holds the frame |
| Shirt | cream long-sleeve `#efe6d2` (sleeves + strip) | Keeps the vest legible against any background |
| Jeans | navy `#2f3c6e` | Dark base, like the parent cast |
| Sneakers | white `#f4f1ea` | Reads on every floor colour |

Everything is drawn by `toon.ts` (`bodyFront` / `bodySide`) through the optional `Outfit` fields
`hat: "beanie"`, `pom`, `glow`, `glasses`, `vest`. The bridge cast doesn't use them, and its drawing is pixel-identical.

## Power colours (`POWER` in mascot.ts)
| Kind | Colour | Premises |
|---|---|---|
| `size` | `#7fe0ff` ice blue | shrink, grow, density |
| `mind` | `#c89bff` violet | memory, mind reading, talk to animals |
| `time` | `#ffd166` amber | stop time, never sleep, immortal |
| `body` | `#8cf08c` green | speed, strength, night vision, gills, no pain |
| `world` | `#ff8fb1` pink | everyone else changes, gravity / Moon / last person |

## Rules
- Never change the outfit for a premise. Add props in their hands or at their feet instead (a lab coat is a prop, not a new outfit).
- Expressions come from the house set: `neutral smile grin laugh shock nervous dazed pained relief smile_closed`.
  The house face is `smile` (friendly). Avoid a smug or villain look as the default.
- Supporting characters use the parent `townsfolk()` / `soldier()` style builders with new outfits, never the mascot's colours.
- Use `you(kind, glow, flickerFrame)` for every frame. Don't set `glow` by hand in `cast.ts`.
