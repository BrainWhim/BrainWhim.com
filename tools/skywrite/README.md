# The skywriting comet's words (Dec 2)
bw-skywrite.js holds one single-line path per word: the centerline of the word set in Pacifico.
To add a word: on a brainwhim.com tab (Pacifico loads there), draw the word at 160px on a 1500x380 canvas
at (40,250), dump its rows as run lengths (see the Dec 2 note), then `python3 sk.py dump.json` → segs.json,
`python3 order.py` → paths.json (writing order, i-dots last), and splice paths.json into sky-src.js's __PATHS__.
