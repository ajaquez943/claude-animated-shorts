# The first 10 seconds

Every episode's retention graph has the same shape:
- **0:00–0:12:** a cliff, from 100% down to about 65%.
- **0:12–0:30:** a slower slide down to about 50%.
- **0:30 to the end:** almost flat.

The story itself holds people. The opening loses them. These rules apply to every new script, and they override the hook row in FORMAT.md.

## Rules

1. **Frame 1 shows the biggest image in the video.** No fade-in, no dark title card, no slow drone. Something is already moving at 0:00.
2. **The first sentence is the premise plus the stakes, in one breath.**
   - Format: "What if you ___, and ___?" The second half names the most extreme thing that happens.
   - The stakes have to land before 0:04.
   - Bad: "What if you woke up in Attack on Titan?"
   - Good: "What if you woke up in Attack on Titan, and a titan taller than the wall just kicked it open?"
3. **No spoken spoiler warning.** Put it on screen as a small "SPOILERS" tag during the hook. It costs no time.
4. **No backstory before the first event.** Exposition is told over action shots, never over a calm establishing shot.
5. **In the first 15 seconds, cut every 1.5–2.5 s.** No shot runs longer than 3 s before 0:15. Use punch-ins and camera moves inside a shot when there isn't a new set.
6. **Tight voice in the intro, but never rushed.** Gaps between lines before 0:15 are about 0.3 s, not 0.45 s (`build_voice.py` does this). 0.15 s was tried on Satoshi v2 and sounded choppy.
7. **Change something big at about 0:05,** where the second drop starts: a new location, a hard light change, or an impact.
8. **Open a loop.** Somewhere in the first 10 s, tease something the viewer only gets at the end ("…and it's not even the craziest part").
9. **Captions are on screen from frame 0.**
10. **Lead with the situation, not the name, when the name isn't famous to everyone.** If a viewer might not know who the person is (a real person, a niche character, a deep-lore event), the first line has to work without that knowledge. Open with the crazy situation in plain words, then bring the name in on line 2.
    - Test: cover up the name. Does the first line still make someone want to stay? If not, rewrite it.
    - Bad: "What if you were secretly Satoshi Nakamoto, and there's billions of dollars on your laptop that you can never touch?"
    - Good: "What if you had ten billion dollars in your account, but you could never take it out?" then n02: "Because you're secretly Satoshi Nakamoto, the guy who invented Bitcoin."
    - Household names (Goku, Luffy, Spider-Man) can still open with the name.

## Openers rewritten under these rules

**Attack on Titan**
- n01 "What if you woke up in Attack on Titan, and a titan taller than the wall just kicked it open?" (the colossal kick at 0:00)
- n02 "Now titans are pouring in, and they literally eat people."
- n03 "And one of them is heading straight for your house." (the story continues from the mom scene; the dad's key moves later)

**Black Clover**
- n01 "What if you were the only person in Black Clover with zero magic, and you still had to fight wizards?" (the anti-magic sword shattering a spell at 0:00)
- n02 "Like, everybody can shoot fire and lightning. Except you."

**Satoshi Nakamoto**
- n01 "What if you had ten billion dollars in your account, but you could never take it out?" (the money counter exploding over the laptop at 0:00)
- n02 "Because you're secretly Satoshi Nakamoto, the guy who invented Bitcoin." (rule 10: the name comes second)
- n03 "And it all started in 2008, when the banks were literally collapsing…"
