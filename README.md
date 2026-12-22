# Greeshma & Prasanth: Wedding Invitation (swan pichwai design)

A responsive, single-page digital invitation painted in the style of a pichwai: a temple arch, a lotus pond and a pair of swans. Plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser to view it.

- **Opening:** guests drag or tap the ship's wheel. Turning it steers the two swans together, then the invitation opens, the bells ring and the song starts. The music button stays in the bottom bar.
- **Decoded wording:** the invitation text below the pond starts as 0s, 1s and code symbols and settles into the words, for a bride who works in IT. Edit the wording in `index.html` as usual; the animation follows it. A tap skips it, and it is off for guests who prefer reduced motion.
- **Artwork:** every illustration is an original SVG in `assets/`.
- **Couple portrait:** the framed swans in the ceremony section hold the place of a photograph. The comment beside `.portrait` in `index.html` shows the one line to swap in.
- **Countdown:** counts to the muhurtham in India time, set by `data-target` in `index.html`.
- **Fonts:** Elsie, Elsie Swash Caps, Tiro Devanagari Sanskrit and Noto Serif Malayalam, plus the code symbols from JetBrains Mono (all SIL Open Font License), served from `assets/fonts/`. The Malayalam file holds only the letters of the opening invocation, so changing that line needs a new font file.
