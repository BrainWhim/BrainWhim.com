# Create page settings for build-pillar.py (Nov 20)
ROOMS = r"""var ROOMS=[
  {id:"desk", name:"The Writing Desk", kind:"Hone Your Writing Skills", glow:"rgba(160,170,255,.5)", page:"writing.html", cta:"Write Today's Page",
   line:"A prompt a day with a short writing lesson, a word goal you pick, and suggestions to make your page stronger. Keep a streak, just like the puzzle rooms. Your writing stays on your device.",
   try:["telegraph","study"]},
  {id:"mood", name:"The Mood Board", kind:"Gather What Inspires You", glow:"rgba(255,170,210,.45)", page:"moodboard.html", cta:"Pin Today's Board",
   line:"A design brief a day with its own palette and a short design lesson, and a tray of paint chips, fabrics, pressed flowers and prints to pin on your board. Add your own photos too. Your board stays on your device.",
   try:["gardenplots","observatory"]},
  {id:"brainstorm", name:"The Brainstorm Table", kind:"Spread It Out. See What Sticks.", glow:"rgba(255,220,140,.45)", page:"brainstorm.html", cta:"Pull Up a Chair",
   line:"Write each idea on a colored card, move the cards into groups, and tie the good parts together with red string. Bring anything on your mind, or try the daily warm-up. Your tables stay on your device.",
   try:["nighttrain","maproom"]},
  {id:"type", name:"The Type Case", kind:"Type", glow:"rgba(230,170,110,.45)",
   line:"Real type specimens for pairing fonts: see a heading and its body text side by side before you commit.",
   try:["clockmaker","countinghouse"]}];"""
FAM = r"""var FAM=[
  ["Sophie's Style Studio","stylestudio.html","ss/fam-card.jpg?v=1120a","The Outpost → The Workshop → Sophie's Style Studio","Put together looks for a fashion show and see how colors and patterns work together. Ages 8 to 12."],
  ["Sophie's Slime Lab","slimelab.html","sl/fam-card.jpg?v=1120a","The Outpost → The Lab → Sophie's Slime Lab","Mix colors, glitter and bits into slime that matches each animal's order. Ages 8 to 12."],
  ["Print Shop Jr.","printshop-jr.html","pj/fam-card.jpg?v=1120a","The Outpost → The Lab → Print Shop Jr.","Find the hidden words in an old wooden type case. Ages 8 to 12."],
  ["Paint Easel","moonlets-easel.html","ez/fam-card.jpg?v=1120a","Moonlets → the purple moon → Paint Easel","Paint with a fingertip at an easel in a sunny art corner. Ages 3 to 7."],
  ["Sticker Scenes","moonlets-stickers.html","sc/card.webp?v=1118b","Moonlets → Moon Games → Sticker Scenes","Fill Finn's sticker book with stickers on the farm, at the beach and in space. Ages 3 to 7."],
  ["Make a Face","moonlets-face.html","mf/card.webp?v=1118b","Moonlets → Moon Games → Make a Face","Moonbeam lost her face! Give her eyes, a mouth and a hat, and decide how she feels. Ages 3 to 7."]];"""
def li(n,e): return '      <li class="c-create"><i class="pd"></i><span><b>%s</b><em>%s</em></span></li>' % (n,e)
C = dict(PILLAR="create", WHIMS='["Make something small and finish it today.", "Steal a color from outside your window.", "Write a six-word story about your morning.", "Doodle in the margins. That\'s where ideas hide.", "Use only three colors and see what happens.", "Describe a sound without naming it.", "Start in the middle. Beginnings can come later.", "Make ten bad ideas. The eleventh might be good.", "Change one word and see how the sentence feels.", "Keep the first draft. You\'ll want to see how far you came.", "Catch the idea before it gets polite.", "Write the messy sentence first. Polish comes later."]', SKY="imagine", META="Create at BrainWhim: daily rooms for writers, makers and designers. Write at the Writing Desk, sort ideas at the Brainstorm Table, and pin a Mood Board.", OUT="create.html", TITLE="Create · The Studio · BrainWhim", PLANET='url("planet-create-word.jpg")',
  GLOW="0 0 36px rgba(220,150,255,.45),0 0 100px rgba(160,90,255,.22)", KC="color:#e2b8ff",
  KICK="The Studio · Now Open: The Brainstorm Table", H1="<h1>Create</h1>",
  INTRO="For writers, makers and designers. Hone your writing skills at the Writing Desk, gather what inspires you at the Mood Board, and spread your ideas out at the Brainstorm Table. More rooms are on the way.",
  TRYLINE="Alongside the Create rooms, these daily puzzle rooms stretch the same muscles: words, patterns, and watching a plan come together.",
  FAMH2="Making Things in the Kids' Corner",
  FAMLINE="Ready now for young makers: fashion, slime, paint and stickers. No ads, no chat, nothing sent anywhere. Open one here, or on your child's own tablet with the QR code.",
  SIGNUP='data-bw-signup="create"', PLANKICK="The Plan for Create", PLANH2="What Create Will Hold",
  PLANP="The rooms above come first. Behind them, Create grows into a few longer paths:",
  TRACKS="""            <li><b>Tools</b>Small creative utilities for people who make things.</li>
            <li><b>Projects</b>A place to park an idea until it becomes a next step.</li>
            <li><b>Trending</b>A desk for what's moving, without the noise.</li>""",
  CLUBROOMS="and the Club rooms in Create as they open.", ASK="Questions, or a tool you wish existed?",
  NEXTH="<h3>Opening Next in Create</h3>",
  NEXTLI="\n".join([ li("The Type Case","Font pairing with real type")]),
  ROOMS=ROOMS, FAM=FAM, PW="create",
  DAYOLD='["create","Create",writeDone?"Today\'s page: written":"Today\'s writing prompt","writing.html",writeDone?"\\u2713":"",writeDone]', DAYNEW='["create","Create",writeDone?"Today\'s page: written":"Today\'s writing prompt","writing.html",writeDone?"\\u2713":"",writeDone]')
