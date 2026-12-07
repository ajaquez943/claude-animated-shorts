# What If You Couldn't Feel Pain? (Aura Theory #1, script v3)
Format: What If You…? (see ../FORMAT.md). 236 words; narration 67.8 s (Chatterbox, cloned from a Kokoro am_puck clip; hook = take "H", slow and hushed). "Here's the catch." lands at ~48 %.
Power kind: `body` (eyes + aura `#6cf08a`).

## Facts (verify each before recording)
1. **The condition is real.** Congenital insensitivity to pain (CIP) is rare. One well-studied form comes from
   loss-of-function mutations in *SCN9A*, the gene for the Nav1.7 sodium channel that pain nerves need to fire.
   - Cox J.J. et al., *Nature* 444, 894-898 (2006).
   - That paper's first family was traced from a boy in Pakistan who did street stunts, like walking on burning coals.
2. **Bullet ants.** The bullet ant (*Paraponera clavata*) tops entomologist Justin O. Schmidt's Sting Pain Index (4.0+).
   - Schmidt, *The Sting of the Wild* (2016). The pain can last up to about a day.
   - The Sateré-Mawé people of the Brazilian Amazon have a coming-of-age ritual: boys wear woven gloves filled with
     bullet ants. It's widely reported (e.g. National Geographic); cite a source in the description.
3. **Torn Achilles tendon.** People who rupture it often describe a sudden feeling of being kicked or hit in the back
   of the ankle, and many turn around to see who did it.
   - NHS, "Achilles tendon rupture" (symptoms page).
4. **Childbirth and bear attacks** are played as jokes, not claims. Labour is famously one of the most intense pains
   people go through (it ranks near the top on the McGill Pain Questionnaire, Melzack 1984). You can say that in the
   description, but the script makes no number claim.
5. **Self-injury, unnoticed fractures.** Children with CIP often bite their tongue, lips and fingertips. Fractures and
   joint damage go unnoticed, and people keep walking on them.
   - Nagasako, Oaklander & Dworkin, *Pain* 101 (2003). Also the Cox 2006 case notes.
6. **No pain, no smell.** *SCN9A* loss-of-function CIP also causes congenital anosmia (no sense of smell).
   - Weiss J. et al., *Nature* 472, 186-190 (2011).
   - The script says "often", because this applies to the SCN9A form, not every type of CIP.
7. **Painkiller research.** Nav1.7 became a major painkiller target because losing it removes pain.
   - Results so far are mixed, so the script only says scientists "study people like you". Don't claim a drug exists.
8. **Jokes (not claims):**
   - Napping in two ant gloves, finishing the game on a torn Achilles, the marshmallow during a bear attack, and the twins
     line are exaggerations of what having no pain signal would mean.
   - "Get shot and not even notice" is the premise: no pain signal means no alarm. It's played for shock, not presented as a statistic.

## Script
What would happen if you couldn't feel any pain?
You wake up Saturday with zero pain. Not less. Zero.
Bullet ants have the most painful sting ever measured. In the Amazon, some boys wear a glove full of them as a coming-of-age test. You put one on each hand and take a nap.
At basketball, you tear your Achilles tendon. It feels like getting kicked from behind. You finish the game.
On a camping trip, a grizzly bear attacks you. You keep roasting your marshmallow.
Then you give birth to twins, and ask the nurse when it's going to start.
You're basically unbreakable.
Then the bank gets robbed while you're in line, and the lady behind you asks why there's a hole in your arm.
Here's the catch.
Pain isn't the problem. Pain is the alarm. It's your body yelling "stop!" before real damage.
Ever had a smoke alarm go off over burnt toast? Annoying. But a house with no alarm doesn't stay safe. It burns quietly.
People born like this really exist. As babies, many chew their own tongues. Some walk on broken bones.
And it gets weirder. Often, the same broken gene that blocks pain also blocks smell.
So you didn't feel the bullet, and you can't even smell the gunsmoke.
The good news? Scientists study people like you to build better painkillers.
So you might never feel pain again, but you could be the reason everyone else feels less of it.

## Why it holds attention
- **Hook = the question itself:** "What would happen if you couldn't feel any pain?" Plain and instantly clear; the
  picture does the shock work (a flash-forward of the bank shot).
- **The wins are the pains everyone has heard of:** the worst insect sting ever measured, the injury athletes dread,
  a grizzly bear, and childbirth. Each gets a one-line deadpan reaction, and they escalate from weird to absurd.
- **The turn pays off the hook:** the gunshot happens and the character doesn't notice. Someone else has to point it out.
- **Two-step catch:** the smoke-alarm idea first, then the stranger fact that they can't smell either. "Can't even smell
  the gunsmoke" ties it back to the hook.
- **Upbeat twist:** the power ends up helping everyone.

## Keep it YouTube-safe (the gunshot beat)
YouTube limits ads on videos with realistic gun violence and graphic injury. Keep it cartoon:
- The robber is a flat card with a chunky, toy-like pistol.
- The shot is a `fxBurst` flash and a small "pff" puff, then a neat cartoon hole in the jacket sleeve. No blood, no wound.
- The lady behind points; You look down, `neutral`, and keep holding your place in line.
- The x-ray "pain wire" shows the spark fizzling at the closed gate. That shows the injury as information, not gore.
- **Bear attack:** the bear is a big round cartoon card. It chomps the jacket sleeve and shakes; no claws or blood.
  You keep turning the marshmallow on a stick, `neutral`. End with the bear giving up, confused.
- **Giving birth:** hospital room, You in the bed holding a phone, a nurse holding two swaddled babies. Nothing below
  the blanket line; it's a joke about the reaction, not the process.
- The S12 "real people" inset stays gentle: a bandaged baby finger, an x-ray crack. Never realistic injuries.
- Thumbnail: no gun pointed at the viewer. See Upload below.

## Recurring visual device: the pain wire
An x-ray "nerve view": the body goes semi-transparent, and nerves show as thin lines to the brain.
- A normal hit sends a **red spark** racing up the wire to the brain, which flashes an "OUCH" icon, not text.
- For You, the spark hits a **closed gate** (the broken channel) and fizzles.
- Use it 3 times: the bullet-ant glove (introduce it), the bank (the spark fizzles at the arm), and the smell beat
  (a nose wire with its gate closed).

## Shot plan (frames at 30 fps; refine against words.json)
| Shot | ≈ time (s) | Light | Picture | Camera | Eyes / aura |
|---|---|---|---|---|---|
| S1 hook | 0.0-3.8 | golden | Flash-forward teaser: You in the bank line, `fxBurst` flash behind, a puff at the sleeve; You keep scrolling a phone, `neutral` | low MS, push 0.6 %/f on "notice", 4° roll | ignite on "pain" (`fxBurst` green), aura 1 |
| S2 wake | 3.8-7.0 | day | Bedroom. You sit up, eyes snap open glowing green on "Zero" | push-in on "Zero" | 1 → 0.5 |
| S3 bullet ants | 7.0-15.5 | day (rainforest set) | Giant ant close-up (it looks proud), then You wearing a woven ant-glove on each hand, ants biting, dozing off in a hammock, `smile_closed`. **Pain-wire view:** spark, gate, fizzle | macro CU ant (DOF 15), then MS | 0.5 |
| S4 Achilles | 15.5-20.0 | day (outdoor court) | You land a jump; a `fxPuff` at the heel; pain-wire spark fizzles; You keep dribbling with a slight limp and sink the shot | low side glide, kick on the landing | 0.5 |
| S5 bear | 20.0-24.0 | golden (campfire) | Grizzly card chomps your sleeve and shakes; You calmly rotate a marshmallow over the fire; the bear gives up, confused | MS, small flip-kicks on each shake | 0.5 |
| S5b birth | 24.0-27.0 | day (hospital room) | You in the bed scrolling a phone, `neutral`; the nurse holds up two swaddled babies; You: "…started?" face (`smile`) | slow push, comic hold | 0.5 |
| S6 unbreakable | 27.0-28.6 | day | Hero pose, full aura flare, wind in the hair | slow push, 4° roll | **1** |
| S7 the bank | 28.6-34.5 | day (bank interior) | Robber card bursts in (cartoon); flash; the lady behind points at your sleeve (`shock`); You look down: neat hole, pain wire fizzles | glide from the door to the queue, kick on the shot | 1 |
| S8 CATCH | 34.5-35.6 | golden | **Hard cut** CU You `shock`, catch sting, `fxRing` | flip-shake 7 f, then creep | **flicker 18 f**, then 0.25 |
| S9 alarm | 35.6-40.5 | golden | Pain-wire view of the whole body: sparks firing everywhere and all hitting closed gates | glide along a nerve to the brain | 0.25 |
| S10 smoke alarm | 40.5-46.5 | day (kitchen-table set) | Toaster smoking under a shrieking alarm (red flash, rings). Then the same house, no alarm, smoke pouring quietly from a window | glide in, DOF 12; then wide, DOF 0 | 0.25 |
| S11 real people | 46.5-53.0 | golden | Gentle storybook inset: baby card with a bandaged finger; a person walking with a glowing x-ray crack in a shin | slow creeps; kind, not gory | 0.25 |
| S12 smell | 53.0-58.5 | golden | Back at the bank, a smoke wisp drifts past; You sniff, `neutral`, nothing. The nose wire's gate closes | push-in on the face | 0.25 |
| S13 twist | 58.5-65.0 | day | Lab: scientists (lab-coat townsfolk cards) study a glowing green DNA strand; You in the middle, the aura relights, `smile` | slow pull-out to the last word | **back to 1** |

New cards needed (flat, plum ink, house style): bullet ant, woven ant-glove, basketball + hoop, grizzly bear, campfire + marshmallow stick,
hospital bed + nurse + two swaddled babies, bank counter + queue rope, robber (cartoon) + toy-like pistol, muzzle flash, sleeve-hole decal,
toaster, smoke alarm, smoke column, pain-wire overlay (nerve lines, red spark, closed gate), baby card, x-ray shin, DNA strand.

## Sound notes
- Catch sting on "Here's the catch." (series cue).
- The gunshot is a short, muffled cartoon "pop" (filtered noise burst, -12 dB), not a realistic gun sound.
- The smoke alarm in S10 is two short synthesized bursts, ducked under the voice.
- S12 smell beat: room tone drops almost to silence. The music returns in a major key for the S13 twist.

## Upload
- **Title:** What If You Couldn't Feel Pain?
- **Thumbnail:** You, glowing green aura, `neutral`, wearing a bullet-ant glove crawling with giant ants. One word: "NOTHING."
  (Keep the gun out of the thumbnail: it's the most likely thing to cost ads.)
- **Description:** "What if you could…? This time, you can't feel pain. Sources:" followed by facts 1-7 above.
