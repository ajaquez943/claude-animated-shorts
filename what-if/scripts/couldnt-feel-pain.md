# What If You Couldn't Feel Pain? (Crazy Theory #1, script v4)
Simple version: no trivia, just what would happen to you. 150 words; narration 45.4 s, every line checked word-perfect. Power kind: `body` (eyes + aura `#6cf08a`).
**Captions only, no voice** (the voice takes in `voice/` are kept but unused). The `## Captions` section below is what
appears on screen; `## Script` is the same story as plain sentences. Timing comes from `templates/captions.py`.

## Script
What would happen if you couldn't feel any pain?
You wake up Saturday with zero pain. Not less. Zero.
A bullet ant stings you. Nothing.
You tear your Achilles playing basketball, and finish the game.
A grizzly bear attacks you on a camping trip. You keep roasting your marshmallow.
You give birth to twins, and ask the nurse when it's going to start.
You're basically unbreakable.
Then the bank gets robbed while you're in line, and the lady behind you asks why there's a hole in your arm.
Here's the catch.
Pain is your body's alarm. Without it, nothing tells you to stop.
You'd chew your own tongue without noticing.
You'd walk around on a broken leg for days.
You'd lean on a hot stove until someone else smelled the burning.
Every injury becomes a surprise you find out about later.
And one day... you'd die without feeling a thing.

## Captions
What would happen
if you couldn't feel
*ANY* pain? {hold=0.6}
---
You wake up Saturday...
zero pain.
Not less.
*ZERO.* {hold=0.3}
---
A bullet ant stings you.
*Nothing.* {hold=0.2}
---
You tear your Achilles
playing basketball...
and finish the game.
---
A grizzly bear attacks you.
You keep roasting
your marshmallow.
---
You give birth to twins...
and ask the nurse
when it's going to start.
---
You're basically
*UNBREAKABLE.* {hold=0.4}
---
Then the bank gets robbed...
and the lady behind you asks
why there's a hole in your arm. {hold=0.3}
---
!Here's! !the! !catch.! {hold=0.6}
---
Pain is your body's !alarm.!
Without it,
nothing tells you to stop.
---
You'd chew your own tongue
without noticing.
---
You'd walk on a broken leg
for days.
---
You'd lean on a hot stove
until someone *smelled* the burning.
---
Every injury is a surprise
you find out about later. {hold=0.3}
---
And one day... {hold=0.6}
you'd !die! {hold=0.4}
without feeling a thing. {hold=1.2}

## Fact check (only what the script states)
- Congenital insensitivity to pain is real. People with it often bite their tongue and lips without noticing, and
  injuries such as fractures and burns go unnoticed (Nagasako, Oaklander & Dworkin, *Pain* 101, 2003; Cox et al.,
  *Nature* 444, 2006).
- Everything in the first half (bullet ant, Achilles, bear, twins, the bank) is a "what would happen" scenario played
  for laughs, not a claim.

## Why it works
- **The hook is the question itself**, said slow and quiet: chills, not screaming.
- **Five absurd wins in a row**, one line each: ant → Achilles → bear → twins → shot in a bank queue. Each is faster and
  bigger than the last, with no facts slowing it down.
- **The catch is a quick montage** of what really happens without the alarm: tongue, broken leg, hot stove.
- **The ending lands the chill:** "And one day... you'd die without feeling a thing." Said slow and quiet, like the hook.

## Keep it YouTube-safe
- Gunshot: cartoon robber with a toy-like pistol, a muffled "pop", a neat hole in the sleeve. No blood.
- Bear: a round cartoon bear chomping the sleeve. No claws or blood; it gives up, confused.
- Birth: hospital bed, phone in hand, a nurse holding two swaddled babies. Nothing below the blanket line.
- Ending: no body, no injury shown. The aura and eye glow fading to black carries it.
- Catch montage: gentle cartoon icons (a small tongue bandage, an x-ray crack, a smoking stove). No realistic injuries.
- Thumbnail: no gun.

## Shot plan (frames at 30 fps; refine against words.json)
| Shot | ≈ time (s) | Light | Picture | Camera | Eyes / aura |
|---|---|---|---|---|---|
| S1 hook | 0.0-3.4 | night-blue | Dark set, You standing still, head down; eyes open glowing green on "pain", aura breathes in | very slow push-in, low bass hit on "pain" | 0 → 1 |
| S2 wake | 3.4-6.5 | day | Bedroom. You sit up on "Zero" | push-in on "Zero" | 1 → 0.5 |
| S3 ant | 6.5-8.6 | day | Giant cartoon bullet ant stings your hand; the pain wire spark fizzles; You blink, `neutral` | macro CU, DOF 15 | 0.5 |
| S4 Achilles | 8.6-12.0 | day (court) | Jump, `fxPuff` at the heel; limp-dribble, sink the shot | low side glide | 0.5 |
| S5 bear | 12.0-16.5 | golden (campfire) | Bear chomps your sleeve and shakes; You calmly turn a marshmallow | MS, flip-kicks on the shakes | 0.5 |
| S6 twins | 16.5-20.0 | day (hospital) | You in bed scrolling a phone; the nurse holds up two swaddled babies | slow push, comic hold | 0.5 |
| S7 unbreakable | 20.0-21.6 | day | Hero pose, full aura flare | slow push, 4° roll | **1** |
| S8 bank | 21.6-27.0 | day (bank) | Robber bursts in; flash; the lady behind points at your sleeve; You look down at a neat hole | glide door → queue, kick on the shot | 1 |
| S9 CATCH | 27.0-28.2 | golden | **Hard cut** CU You `shock`, catch sting, `fxRing` | flip-shake 7 f, then creep | **flicker 18 f**, then 0.25 |
| S10 alarm | 28.2-31.5 | golden | Pain-wire view: sparks fire everywhere and all hit closed gates | glide along a nerve | 0.25 |
| S11 tongue | 31.5-33.4 | golden | You chewing gum… it's not gum; a tiny bandage pops onto your tongue (cartoon) | CU, comic | 0.25 |
| S12 leg | 33.4-35.4 | golden | You walking to school; x-ray flash shows a crack in the shin; You keep walking | side tracking | 0.25 |
| S13 stove | 35.4-38.6 | golden | Hand resting on a glowing stove ring; a friend in the doorway sniffs, eyes go wide | push from the friend to the hand | 0.25 |
| S14 surprise | 38.6-41.3 | golden | Quick-cut montage of "!" bubbles over bandaged spots as You find each one | 4 snap cuts | 0.25 |
| S15 ending | 41.3-45.0 | night-blue | Back to the dark hook set: You standing still. On "die", the aura fades out and the eyes dim to nothing; the frame slowly goes black on "thing" | very slow pull-out | 0.25 → 0 |

New cards needed (flat, plum ink): bullet ant, basketball + hoop, grizzly bear, campfire + marshmallow stick, hospital
bed + nurse + two swaddled babies, bank counter + queue, robber + toy-like pistol, muzzle flash, sleeve-hole decal,
pain-wire overlay (nerves, red spark, closed gate), tongue bandage, x-ray shin, stove ring, "!" bubble.

## Sound notes
- Hook: near-silence, then one low bass hit (sub drop) on "pain".
- Catch sting on "Here's the catch." (series cue). The gunshot is a muffled cartoon "pop".
- The music turns minor for the catch montage, then drops out completely before "And one day…": silence, then one low hit on "thing".

## Upload
- **Title:** What If You Couldn't Feel Pain?
- **Thumbnail:** You with the green aura, `neutral`, a grizzly chomping your sleeve. One word: "NOTHING."
