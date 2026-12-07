# What If You Couldn't Feel Pain? (Aura Theory #1, script v2)
Format: What If You…? (see ../FORMAT.md). 239 words ≈ 65 s at 3.7 words/s. "Here's the catch." lands at ~48 %.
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
3. **Gympie-gympie** (*Dendrocnide moroides*), an Australian stinging tree.
   - Its sting causes severe pain that can last days to weeks, and some people report flare-ups for months.
   - Toxins identified in Gilding E.K. et al., *Science Advances* (2020).
   - If you'd rather not rely on the "months" reports, change the line to "can hurt for weeks".
4. **Kidney stones.** Renal colic is routinely described as one of the most severe pains people experience (urology
   literature, patient surveys). Phrase it as "one of the worst", never "the worst".
5. **Self-injury, unnoticed fractures.** Children with CIP often bite their tongue, lips and fingertips. Fractures and
   joint damage go unnoticed, and people keep walking on them.
   - Nagasako, Oaklander & Dworkin, *Pain* 101 (2003). Also the Cox 2006 case notes.
6. **No pain, no smell.** *SCN9A* loss-of-function CIP also causes congenital anosmia (no sense of smell).
   - Weiss J. et al., *Nature* 472, 186-190 (2011).
   - The script says "often", because this applies to the SCN9A form, not every type of CIP.
7. **Painkiller research.** Nav1.7 became a major painkiller target because losing it removes pain.
   - Results so far are mixed, so the script only says scientists "study people like you". Don't claim a drug exists.
8. **Jokes (not claims):**
   - Wearing two gloves, gympie leaves as tissues, and passing a kidney stone mid-test are exaggerations.
   - "Get shot and not even notice" is the premise: no pain signal means no alarm. It's played for shock, not presented as a statistic.

## Script
If you couldn't feel pain, you could get shot and not even notice.
You wake up Saturday with zero pain. Not less. Zero.
Bullet ants have the most painful sting ever measured. In the Amazon, some boys wear gloves full of them as a coming-of-age test. You wear two.
Next, an Australian tree called the gympie-gympie, whose sting can hurt for months. You use the leaves as tissues.
Then a kidney stone, one of the worst pains humans get. You pass it mid-math-test without looking up.
You're basically unbreakable.
Then the bank gets robbed while you're in line, and the lady behind you asks why there's a hole in your arm.
Here's the catch.
Pain isn't the problem. Pain is the alarm. It's your body yelling "stop!" before the damage gets serious.
Ever had a smoke alarm go off over burnt toast? Annoying. But a house with no alarm doesn't stay safe. It burns quietly.
People born like this really live that way. As babies, many chew their own tongues and fingers. Some break bones and keep walking on them.
And it gets weirder. Often, the same broken gene that blocks pain also blocks smell.
So you didn't feel the bullet, and you can't even smell the gunsmoke.
The good news? Scientists study people like you to build better painkillers.
So you might never feel pain again, but you could be the reason everyone else feels less of it.

## Why it holds attention
- **Hook = shock:** "you could get shot and not even notice." It's true to the condition, and the viewer has to know how.
- **The wins are real record-holders:** the worst insect sting ever measured, a tree whose sting lingers for weeks, one of
  the worst pains in medicine. Each one is a fact viewers will repeat to friends.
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
| S1 hook | 0.0-3.8 | golden | Flash-forward: You in the bank line, `fxBurst` flash behind, a puff at the sleeve. You keep scrolling a phone, `neutral` | low MS, push 0.6 %/f on "notice", 4° roll | ignite on "pain" (`fxBurst` green), aura 1 |
| S2 wake | 3.8-7.0 | day | Bedroom. You sit up, eyes snap open glowing green on "Zero" | push-in on "Zero" | 1 → 0.5 |
| S3 bullet ants | 7.0-15.5 | day (rainforest set) | Giant ant close-up (it looks proud), then You wearing two woven ant-gloves like oven mitts, ants biting, `smile_closed`. **Pain-wire view:** spark, gate, fizzle | macro CU ant (DOF 15), then MS | 0.5 |
| S4 gympie | 15.5-21.5 | day (rainforest set) | Heart-shaped fuzzy leaves; You blow your nose on one; a koala card watches, horrified | side glide 24 f | 0.5 |
| S5 kidney stone | 21.5-27.0 | day (classroom) | You at a desk, test paper, a tiny "tink" (`fxStars`) under the desk; classmates turn, You keep writing | slow push, comic hold | 0.5 |
| S6 unbreakable | 27.0-28.6 | day | Hero pose, full aura flare, wind in the hair | slow push, 4° roll | **1** |
| S7 the bank | 28.6-34.5 | day (bank interior) | Robber card bursts in (cartoon); flash; the lady behind points at your sleeve (`shock`); You look down: neat hole, pain wire fizzles | glide from the door to the queue, kick on the shot | 1 |
| S8 CATCH | 34.5-35.6 | golden | **Hard cut** CU You `shock`, catch sting, `fxRing` | flip-shake 7 f, then creep | **flicker 18 f**, then 0.25 |
| S9 alarm | 35.6-40.5 | golden | Pain-wire view of the whole body: sparks firing everywhere and all hitting closed gates | glide along a nerve to the brain | 0.25 |
| S10 smoke alarm | 40.5-46.5 | day (kitchen-table set) | Toaster smoking under a shrieking alarm (red flash, rings). Then the same house, no alarm, smoke pouring quietly from a window | glide in, DOF 12; then wide, DOF 0 | 0.25 |
| S11 real people | 46.5-53.0 | golden | Gentle storybook inset: baby card with a bandaged finger; a person walking with a glowing x-ray crack in a shin | slow creeps; kind, not gory | 0.25 |
| S12 smell | 53.0-58.5 | golden | Back at the bank, a smoke wisp drifts past; You sniff, `neutral`, nothing. The nose wire's gate closes | push-in on the face | 0.25 |
| S13 twist | 58.5-65.0 | day | Lab: scientists (lab-coat townsfolk cards) study a glowing green DNA strand; You in the middle, the aura relights, `smile` | slow pull-out to the last word | **back to 1** |

New cards needed (flat, plum ink, house style): bullet ant, woven ant-glove, gympie leaf, koala, kidney-stone "tink",
school desk + test paper, bank counter + queue rope, robber (cartoon) + toy-like pistol, muzzle flash, sleeve-hole decal,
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
