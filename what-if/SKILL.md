---
name: what-if-short
description: Make a ~55-65 s vertical "What If You…?" cartoon short starring the recurring mascot "You" (messy midnight hair, dark open jacket over a white tee, eyes that glow in the power's colour) in a colourful 3D toon world. Each short grants the viewer one power or situation, escalates three wins, then lands a REAL-science catch ("Here's the catch.") and an ironic twist. Built on the cartoon-3d-short pipeline (three.js + Remotion). Use when the user asks for a "what if" short, a "What If You" video, a superpower/scenario short, or says "use the what-if skill".
---

# What If You…? (concept layer on top of cartoon-3d-short)

> **Retention rules come first.** Every episode's retention graph showed a cliff in the first 10 seconds, so every
> new script must follow `HOOK.md`. Build the voice with `templates/build_voice.py`, which keeps the intro tight.
> Before delivering, run `python what-if/templates/hook_check.py <video.mp4> <captions.json> <anchors.json>`.
> It must print `HOOK CHECK: PASS`. Never deliver an episode that fails it.
> **House voice:** `templates/voice_gen.py` (Chatterbox, `am_puck` reference, exaggeration 0.45, cfg 0.5: the calmer take the user picked),
> then `templates/voice_check.py`, then `templates/build_voice.py`.

This skill changes **what** the short is about and **who** is in it. Making the short (world, ink, lens, grade, sound,
renders, QA) is unchanged: follow `../SKILL.md` from step 3 on, and use these files in place of its topic and script steps.

| File | What it is |
|---|---|
| `HOOK.md` | **The first-10-seconds rules (mandatory).** Override the hook row in FORMAT.md |
| `LOOK.md` | **Length (35-55 s, looping) and the dressed-set detail level (mandatory).** Override older lengths here and in FORMAT.md |
| `FORMAT.md` | The script formula, beat timing and visual language for every What If short |
| `MASCOT.md` | Who "You" is, the outfit, the power-glow rules, what never to draw |
| `PREMISES.md` | 20 premises, each with the real-science catch and a source to verify |
| `SCRIPT_example.md` | A full script and shot plan: *What If You Shrank to the Size of an Ant?* |
| `templates/mascot.ts` | `YOU`, `POWER`, `you(power, glow, flickerFrame)`, `drawYou`, `drawYouSide` |
| `mascot_sheet.png` | Mascot reference: expressions, the 5 power eye glows, walk, fall, the catch flicker |

## The one-line pitch
**Every power has a catch, and the catch is real science.** The viewer gets a wish, enjoys it for 25 seconds, then
the same physics that made it fun turns on them. The catch is always a true, sourced fact. That is the series' identity.

## What we share with the genre vs. what is ours
The "What if you had X?" second-person premise is a genre: lots of channels use it. Use the genre, but don't copy any channel.
- **Genre (fine to share):** second-person premise, one recurring avatar, fast steady narration, escalation, big reactions.
- **Ours, always:**
  - The real-science catch spine and the spoken pivot **"Here's the catch."** It never changes. It's our catchphrase.
  - The mascot: a full-colour person (a skin tone from `SKINS`) with messy dark hair, a slate open jacket over a white tee, and eyes that glow in the power's colour.
  - 55-65 s vertical shorts in a 3D toon world with painted textures, ink lines and lens blur.
  - Premises built on facts and physics, not "infinite IQ / infinite power" fantasy.
- **Never:**
  - A black or silhouette mascot with white eyes, a teal or cyan hoodie, or the smug half-lidded "genius" smirk as the house face.
  - "∞ IQ" or any "infinite ___" title or thumbnail device, or a "1/10 rating" bubble motif.
  - Copyrighted characters (anime heroes, game characters, celebrities) as guests or trainers, or as the mascot's look. "You" has an anime-lead *vibe* but must never be redrawn to match a specific character: no signature haircut, no crew-neck all-black outfit, no dagger, no shadow-army followers.
  - Copying another channel's premises word for word. If a premise is common (a hole through the Earth, stopping time), our catch and our twist must be our own.

## Pipeline (differences from ../SKILL.md)
1. **Premise.** Pick from `PREMISES.md`, or write a new one that passes the **catch test**:
   - The power is visual within 2 seconds of the hook.
   - The catch is a real, sourced mechanism, not "it gets boring" or "people get jealous".
   - The catch can be explained with one everyday analogy (crushed ice, a swing, a crowded hallway).
   - The twist turns the catch back on the hook.
   Put the facts and their sources at the top of `SCRIPT.md`. Check every number against the source before writing.
2. **Script.** Use the formula in `FORMAT.md`: 200-235 words, ~3.7 words/s. "Here's the catch." lands between 45 and 55 % of the runtime.
3. **Voice, words.json.** House voice: Chatterbox cloned from `voice/<any>/ref_puck.wav` (a Kokoro `am_puck` clip).
   - Make 2-3 takes of the hook first (chills, not screaming: ellipsis pauses, no "?!", exaggeration ~1.2, cfg ~0.2)
     and let the user pick one.
   - Then run `python templates/tts_chatterbox.py SCRIPT.md voice/<name>/ --ref ref_puck.wav --hook-wav <take>.wav
     --intense "<phrase>" ...`. It checks every line with faster-whisper, regenerates mismatches, fits the body to ~68 s,
     and writes voice.wav, voice.mp3, words.json and lines.json.
   - Quick drafts: `templates/tts_kokoro.py` (Kokoro alone: flat delivery, but exact timings and fast).
   - Hand-check lines.json (anything under 1.0 match) and a few word times, as ../SKILL.md step 3 says.
3b. **Captions-only mode (current house format: no voice).** The story is told by burned-in captions plus music and
   sound effects. This overrides the parent skill's "no captions" rule and its voice steps.
   - Write a `## Captions` section in SCRIPT.md: 2-5 words per chunk, `*word*` = power colour, `!word!` = alarm red,
     `{hold=0.6}` for beats, `---` for scene breaks.
   - Run `python templates/captions.py SCRIPT.md captions/<name>/`: it writes captions.json and captions.srt, timed by
     reading speed (0.26 s/word + 0.3 s, at least 0.8 s). Aim for 45-60 s.
   - Draw them with `templates/captions.ts` (`captionAt`, `drawCaption`) as the last layer: white Inter Display Black,
     plum stroke, a pop on entry, centred at 60 % of the height (clear of the Shorts UI).
   - Time the picture (story.ts) to captions.json in place of words.json. Each visual reaction lands 0-3 frames
     before its caption appears.
4. **Shot plan.** Copy `templates/bridge/*` and `what-if/templates/mascot.ts` into `src/videos/<name>/`.
   - Cast "You" with `drawYou(p, you(power, glow), opts)` in `cast.ts`.
   - Beat-to-light map: wins use `day`. From "Here's the catch." on, use `golden` (or a cool dusk preset added to `lights.ts`).
   - Keep the shot language from ../SKILL.md: glides, creeps, kicks, DOF table, foreground props.
5. **Eye glow track** (new; put it in `story.ts` next to `KICKS`):
   - `GLOW: {f, v}[]`: 0 → 1 on the hook's power word (with a `fxBurst` in `POWER[kind]`), 1 through the wins.
   - Flicker for 18 f on "catch" (pass the frame as `flickerFrame`), 0.25 through the explanation.
   - At the twist: 0, or back to 1 if the twist is the power winning after all.
   - The glow is drawn on the character card (iris + halo). Keep it under the bloom threshold in daylight, and let it bloom at night or in the golden light.
6. **Sound.** As in ../SKILL.md step 8, with one series cue: a **catch sting** on "Here's the catch.":
   - The music cuts on the downbeat. Then a 2-note falling motif (e.g. G4 → D4, 120 ms each) on the existing instrument bank, then 0.4 s of room tone.
   - The score comes back in a minor variant under the explanation.
   - Keep the same sting in every episode, so viewers learn to hear it.
7. **Look checks, final render, QA, delivery.** As in ../SKILL.md steps 9-11. Also check:
   - The mascot's hair, jacket and glowing eyes read at 1/4 size (thumbnail test: downscale a still to 270x480).
   - The eye glow track matches the words (glow on at the power word, flicker on "catch").

## Channel
**Crazy Theory**, tagline "What if you could…?". Logo, banner and their code are in `brand/`.

## Thumbnail / title rules (for the upload, not the video)
- Title: **"What If You ___?"** in plain words, ≤ 7 words after "What If You". No "infinite", no IQ numbers.
- Frame: a 16:9 or 9:16 still from the render, so the thumbnail is never a separate illustration.
  - "You" fills ~40 % of the frame with the neutral (cool) or shock expression, eyes glowing.
  - The catch object fills the other side: the water drop, the frozen photon, the shrew.
- At most 3 words of text, white with a thick plum (#241726) stroke, never yellow-on-black.
