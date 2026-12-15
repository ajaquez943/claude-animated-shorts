# What If You…? format

> **Read HOOK.md and LOOK.md first.** HOOK.md's first-10-seconds rules override the hook row below; LOOK.md's 35-55 s length and set-detail rules override the shape below.


## Shape (55-65 s, 200-235 words, ~3.7 words/s, voice from frame 1, ends on the last word)
| # | Beat | Share of runtime | Rules |
|---|---|---|---|
| 1 | **Hook** | 0-6 % | "If you ___, you could ___." The best win stated as a fact, ≤ 18 words. The eyes ignite on the power word. |
| 2 | **Drop-in** | 6-14 % | Second person, present tense, a concrete everyday moment ("It's Monday morning…"). One number that shows the new scale. |
| 3 | **Wins ×3** | 14-45 % | Three escalating wins, each one shot plus one joke. Each win is a real effect of the power, not a fantasy. |
| 4 | **Turn** | ~45 % | A 3-5 word line that tips it over ("Then you get thirsty."). The music thins. |
| 5 | **"Here's the catch."** | 45-55 % | Fixed words, its own sentence. Catch sting, eye flicker, light shift. |
| 6 | **Catch** | 50-75 % | The real mechanism in one plain sentence, with the term named once ("called surface tension"). |
| 7 | **Analogy** | 65-85 % | "Ever ___?" plus one everyday object staged literally on screen. |
| 8 | **Twist** | last 10 % | 1-2 short sentences that turn the catch back on the hook. Deadpan. The video ends on the last word. |

## Voice and writing
- One steady narrator, plain spoken English with contractions. Sentences of ~8-16 words.
- **Always "you":** the viewer is the hero. Never a named character in the lead.
- Jokes come from real numbers and real effects ("ten times your weight"), as in the parent skill's rule.
- Never describe what the viewer already sees. The picture shows the spider, so the line says how *you* react.
- One "it gets worse" or "and that's not even the bad part" allowed per episode, before the second half of the catch.
- No CTA, no "subscribe", no intro or outro. No captions in the video (house rule).

## Visual language
- **Scale is the star.** Every win shot shows the power against something familiar: a desk edge, a crumb, a skyline, a bus.
  - Small-scale premises: low camera, cInf 15-16 (macro look), 35-40 mm equivalent FOV, props scaled up 50-500×.
  - Large-scale premises: wides/aerials, DOF 0, the town from `build.ts` at toy scale under the mascot.
- **Light by beat:**
  - Hook and wins: `day`.
  - "Here's the catch.": hard cut plus kick, then `golden` (or a cool dusk preset), with the sky going one step darker.
  - Twist: hold the catch light, or snap back to `day` if the twist is upbeat.
- **The eyes are the power meter:**
  - Off: the normal ink eyes.
  - On: the power colour, with a soft halo on the face.
  - Flicker: 6-frame strobe pattern for 18 f on "catch".
  - Explanation: dim (0.25).
  - The only rule: the eye glow always matches the story.
- **Effects:** `fxBurst` in the power colour on activation, `fxStars` and `fxPuff` on impacts, and `fxRing` for the catch sting.
- **Analogy shots** cut to a clean "kitchen-table" set: one object, big, lit by `day`, with the mascot reacting beside it.
  It's the same set every episode, so it becomes a recurring place.

## Beat → shot defaults (adapt per premise)
| Beat | Shot | Camera | Mascot expr |
|---|---|---|---|
| Hook | MS of You, burst behind | push 0.6 %/f on the power word, 4° roll | `grin` |
| Drop-in | establishing wide of the new scale | 30 f glide, DOF 0 | `shock` → `smile` |
| Win 1-3 | MS / low angle, prop in foreground | glides 18-30 f, creep on holds | `grin`, `laugh`, `smile` |
| Turn | CU | slow creep | `neutral` |
| Catch | hard cut, CU, kick | flip-shake 7 f, then creep | `shock` / `nervous` |
| Analogy | kitchen-table insert | glide in, DOF 12 | `nervous` → `neutral` |
| Twist | wide, You small in frame | slow pull-out | `dazed` or `smile_closed` |
