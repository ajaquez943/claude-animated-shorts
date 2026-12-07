# What If You Couldn't Feel Pain? (Aura Theory #1, script v1)
Format: What If You…? (see ../FORMAT.md). 233 words ≈ 63 s at 3.7 words/s. "Here's the catch." lands at ~44 %.
Power kind: `body` (eyes + aura `#6cf08a`).

## Facts (verify each before recording)
1. **The condition is real.** Congenital insensitivity to pain (CIP) is rare. One well-studied form comes from
   loss-of-function mutations in the gene *SCN9A*, which makes the Nav1.7 sodium channel that pain nerves need to fire.
   - Cox J.J. et al., "An SCN9A channelopathy causes congenital inability to experience pain", *Nature* 444, 894-898 (2006).
   - That paper starts from a boy in northern Pakistan who performed street stunts, including standing on burning coals.
     This is where the hook's "hot coals" comes from.
2. **Self-injury in babies, unnoticed fractures.** Children with CIP often bite their tongue, lips and fingertips once
   their teeth come in. Fractures and joint damage can go unnoticed, and people keep walking on them.
   - Reviews: Nagasako E.M., Oaklander A.L., Dworkin R.H., "Congenital insensitivity to pain: an update", *Pain* 101 (2003).
   - Also the Cox 2006 case descriptions.
   - Keep "some walk around on broken bones for days" only if a source supports "days". Otherwise say "without knowing".
3. **No pain, also no smell.** People with *SCN9A* loss-of-function CIP were found to be unable to smell (congenital anosmia).
   - Weiss J. et al., "Loss-of-function mutations in sodium channel Nav1.7 cause anosmia", *Nature* 472, 186-190 (2011).
   - The script says "in many of them", because this applies to the SCN9A form, not every type of CIP.
4. **Painkiller research.** Because losing Nav1.7 removes pain, Nav1.7 became a major target for new painkillers.
   - Many reviews cover this, e.g. on Nav1.7 inhibitors in drug development.
   - Results so far are mixed, so the script only says scientists "study people like you to build better painkillers".
     Don't claim a drug exists.
5. **Jokes (not claims):**
   - The dentist passing out, apple-juice hot sauce and face-first dodgeball are exaggerations.
   - Hot-sauce burn and impact pain both travel on pain nerves, so they fit the premise.

## Script
If you couldn't feel pain, you could walk across hot coals and smile the whole way.
It's Saturday morning, and you wake up with zero pain. Not less. Zero.
So you test it. You stomp on a LEGO, barefoot. Nothing.
At the dentist, you skip the numbing shot, and the dentist is the one who passes out.
At lunch, you drink a whole bottle of the world's hottest sauce like it's apple juice.
In dodgeball, you stop every single ball with your face.
You're basically a superhero.
Then your friend points at your hand. It's been resting on the stove.
Here's the catch.
Pain isn't the problem. Pain is the alarm. It's your body yelling "move!" before the damage gets serious.
Ever had a smoke alarm go off over burnt toast? Annoying. But a house with no alarm doesn't stay safe. It just burns quietly.
People born with this really live like that. As babies, many chew their own tongues and fingers without noticing. Some walk around on broken bones for days.
And it gets weirder. In many of them, the same broken gene that blocks pain also blocks smell.
So you can't feel the stove, and you can't smell the smoke either.
The good news? Scientists study people like you to build better painkillers.
So you might never feel pain again, but you could be the reason everyone else feels less of it.

## Why it holds attention
- **Hook:** an impossible image (hot coals, smiling), stated as fact and true for real people.
- **Wins escalate:** LEGO (relatable) → dentist (role reversal) → hot sauce (absurd) → dodgeball (slapstick).
- **The turn is a visual gut-punch:** the hand on the stove. Viewers feel the pain the character can't.
- **Two-step catch:** first the smoke-alarm idea (the "aha"), then a stranger true fact, that they can't smell either.
  The smoke callback ("can't smell the smoke") ties both together.
- **Upbeat twist:** the power ends up helping everyone. This is a good ending to share, and better for a first video than a dark one.

## Recurring visual device for this episode: the pain wire
An x-ray "nerve view": the body goes semi-transparent, and nerves show as thin lines from the hands and feet to the brain.
- Normal people: a hit sends a **red spark** racing up the wire to the brain, which flashes "OUCH" as an icon, not text.
- You: the spark starts, hits a **closed gate** (the broken channel) and fizzles.
- Use it 3 times: the LEGO (introduce it), the stove (the spark fizzles while the hand smokes), and the smell beat
  (a second wire from the nose, with the same gate closed).

## Shot plan (frames at 30 fps; refine against words.json)
| Shot | ≈ time (s) | Light | Picture | Camera | Eyes / aura |
|---|---|---|---|---|---|
| S1 hook | 0.0-4.5 | golden | You stroll across a long bed of glowing coals, hands in pockets, `smile`. Heat shimmer, embers rise | low side-tracking glide, 4° roll | ignite on "pain" (`fxBurst` green), aura 1 |
| S2 wake | 4.5-8.5 | day | Bedroom. You sit up, eyes snap open glowing green on "zero" | push-in 0.6 %/f on "Zero" | 1 → 0.5 |
| S3 LEGO | 8.5-11.5 | day | Bare foot stomps a giant LEGO brick. **Pain-wire view:** spark, gate, fizzle. You shrug | CU foot, then tilt up to the face | 0.5 |
| S4 dentist | 11.5-16.0 | day | You in the dentist chair holding a huge drill near your own mouth, `smile_closed`. The dentist (townsfolk card) faints behind, `dazed` | MS, kick on the faint | 0.5 |
| S5 hot sauce | 16.0-20.0 | day | Cafeteria. You chug a bottle with a skull label; classmates stare, sweating | low angle, crowd foreground | 0.5 |
| S6 dodgeball | 20.0-22.6 | day | Gym. Three balls bounce off your face in a row, `fxStars`; you don't blink | whip pan with each ball, flip kicks | 0.5 |
| S7 superhero | 22.6-24.0 | day | Hero pose, full aura flare, wind in hair | slow push, 4° roll | **1** |
| S8 turn | 24.0-27.5 | day | Kitchen. Friend points (`shock`); push down to your hand flat on a glowing stove ring, smoke curling | glide down from faces to hand, 30 f | 1 |
| S9 CATCH | 27.5-28.6 | golden | **Hard cut** CU, catch sting, `fxRing`, You `shock` | flip-shake 7 f, then creep | **flicker 18 f**, then 0.25 |
| S10 alarm | 28.6-34.0 | golden | Pain-wire view of the burning hand: the spark keeps hitting the closed gate | glide along the nerve to the brain | 0.25 |
| S11 smoke alarm | 34.0-41.0 | day (kitchen-table set) | Toaster smoking, ceiling smoke alarm going off (red flash, rings). Then the same house wide with the alarm missing, smoke pouring quietly from a window | glide in, DOF 12; second half wide, DOF 0 | 0.25 |
| S12 real people | 41.0-48.5 | golden | Soft "storybook" inset: a baby card with a bandaged finger; a person walking on a leg with a glowing x-ray crack | slow creeps, gentle; keep it kind, not gory | 0.25 |
| S13 smell | 48.5-55.0 | golden | Pain-wire view adds a nose wire, and the gate closes there too. You sniff the smoking stove, `neutral`: nothing | push-in on the face | 0.25 |
| S14 twist | 55.0-63.0 | day | Lab: scientists (townsfolk cards in lab coats) study a glowing green strand of DNA; You in the middle, aura relights, `smile` | slow pull-out to the last word | **back to 1** |

New cards needed (flat, plum ink, house style): coal bed + embers, LEGO brick, dentist chair + drill, skull hot-sauce
bottle, dodgeball, stove ring, toaster, smoke alarm, smoke puff column, pain-wire overlay (nerve lines, red spark,
closed gate), baby card, x-ray leg, DNA strand.

## Sound notes
- Catch sting on "Here's the catch." (series cue).
- The smoke-alarm beep in S11 is synthesized, two short bursts only, ducked under the voice.
- The S13 smell beat: room tone drops to near-silence, so the absence is felt.
- The music returns in a major key for the S14 twist.

## Upload
- **Title:** What If You Couldn't Feel Pain?
- **Thumbnail:** You, glowing green, `smile`, hand flat on a red-hot stove ring; one word: "NOTHING?"
- **Description:** "What if you could…? This time, you can't feel pain. Sources:" followed by facts 1-4 above.
