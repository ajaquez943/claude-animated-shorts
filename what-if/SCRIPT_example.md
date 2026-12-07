# What If You Shrank to the Size of an Ant? (example script v1)
Format: What If You…? (see FORMAT.md). 206 words ≈ 56 s at 3.7 words/s. Power kind: `size` (eye glow `#5fd6ff`).

## Facts (verify each before recording)
- Small animals survive falls from any height: air resistance grows with surface area, weight with volume.
  J.B.S. Haldane, *On Being the Right Size* (1926): "You can drop a mouse down a thousand-yard mine shaft; and, on
  arriving at the bottom, it gets a slight shock and walks away."
- Surface tension is a deadly force at insect scale. Haldane (same essay): an insect going for a drink is in as great
  danger as a man leaning out over a precipice; once wetted by water it may be held fast.
- Small muscles are strong for their size (square-cube law): many ants carry 10-50× their body mass (commonly cited;
  e.g. Nguyen et al., *J. Biomechanics* 2014, on Allegheny mound ants' neck joints).
- Small warm-blooded bodies lose heat fast (more surface per volume). The smallest mammals, shrews, have to eat
  roughly their body weight or more each day (commonly cited for *Sorex* shrews; check a zoology source).
  An ant-sized warm-blooded human is far below any real mammal's size limit, which is why "nonstop" is no exaggeration.
- Ants are ectotherms (cold-blooded), so they don't burn food to stay warm.

## Script
If you shrank to the size of an ant, you could jump off a skyscraper and walk away.
It's Monday morning, you're two millimetres tall, and your bedroom is suddenly the size of a country.
First, the good news.
At your size, air pushes back harder than gravity pulls, so falling is basically floating. You step off the desk like it's a curb.
You pick up a crumb ten times your weight, because tiny muscles are ridiculously strong for how little they carry.
A spider walks past, and for once, you're not the one who screams.
Then you get thirsty.
You find one drop of water on the counter, lean in for a sip, and the drop grabs your face.
Here's the catch.
Every drop has a skin, called surface tension. To us it's nothing. To you, it's glue stronger than your arms.
And it gets worse. Ever notice crushed ice melts way faster than one big cube? Small things lose heat fast, and now you're the crushed ice.
To stay warm, you'd have to eat nonstop, all day, every day.
Ants skip that problem by being cold-blooded. You're not.
So congratulations. You're the strongest, most fall-proof creature in the kitchen, and the hungriest one too.

## Shot plan (for story.ts; frames at 30 fps, refine against words.json)
| Shot | ≈ time | Light | Picture | Camera | Eyes |
|---|---|---|---|---|---|
| S1 hook | 0.0-4.6 | day | You on a skyscraper ledge-sized **desk edge**, a huge pencil cup behind, `fxBurst` ice blue on "shrank" | low MS, push 0.6 %/f on "walk away", 4° roll | 0 → 1 on "shrank" |
| S2 drop-in | 4.6-9.8 | day | Aerial over a bedroom floor as a landscape: rug "fields", a sock "hill", the bed a cliff | 36 f glide down, DOF 0 | 1 |
| S3 win: fall | 9.8-17.5 | day | You step off the desk and drift down like a leaf, `fall` pose, landing in `stand` with `fxPuff` | tilt down following You, kick on landing | 1 |
| S4 win: crumb | 17.5-23.0 | day | You hoist a cookie crumb 10× their size overhead, `grin` | low angle, crumb in foreground | 1 |
| S5 win: spider | 23.0-27.0 | day | Spider card crosses frame; You `smile_closed`, unbothered. The spider looks nervous | side glide 24 f | 1 |
| S6 turn | 27.0-28.6 | day | CU You, `neutral`, licks lips | creep | 1 |
| S7 the drop | 28.6-33.5 | day | Huge glossy water drop on the counter; You lean in, the face sticks, `shock` | slow push | 1 |
| S8 CATCH | 33.5-34.6 | golden | **Hard cut**, CU, kick 7 f, catch sting, `fxRing` | flip-shake then creep | flicker 18 f |
| S9 surface tension | 34.6-40.5 | golden | Side view: the drop's skin bends like a trampoline as You tug; arrows-free, purely visual | glide 30 f, DOF 13 | 0.25 |
| S10 analogy | 40.5-47.5 | day (kitchen-table set) | One big ice cube next to a pile of crushed ice; the pile melts into a puddle faster; You beside it, `nervous` | glide in, DOF 12 | 0.25 |
| S11 eat nonstop | 47.5-51.0 | golden | You sitting in a crumb pile, eating, cheeks full, `pained` | creep | 0.25 |
| S12 ants | 51.0-53.2 | golden | Ant column marches past, unbothered; one ant glances at You | glide along the column | 0.25 |
| S13 twist | 53.2-56.0 | golden | Wide pull-out: You, tiny, on the counter, a crumb in each hand, `smile_closed` | slow pull-out to the last word | 1 (still the strongest) |

New effect cards needed (`toon.ts` effect style, flat, plum ink):
`fxDrop` (glossy water drop, two highlight arcs), `fxCrumb`, `fxIce` (cube / crushed pile with a melt parameter),
`ant` and `spider` cards (flat, 6 stick legs or 8, house faces). Kitchen-counter and desk sets in `build.ts` at 100× scale.
