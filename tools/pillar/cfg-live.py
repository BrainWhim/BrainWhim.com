# Live page settings for build-pillar.py (Nov 20)
ROOMS = r"""var ROOMS=[
  {id:"garden", name:"The Habit Garden", kind:"Habits That Grow", glow:"rgba(120,220,150,.5)", page:"habits.html", cta:"Tend Your Garden",
   line:"Every habit you keep is a plant in your own raised beds. Water it by doing the thing, and watch it sprout, bud and bloom. Miss a day and it waits for you; nothing wilts. Your habits stay on your device.",
   try:["gardenplots","orrery"]},
  {id:"daybook", name:"The Daybook", kind:"One Quiet Page for Today", glow:"rgba(255,210,140,.45)", page:"daybook.html", cta:"Open Today's Page",
   line:"A calm planner page every day: your Top Three and your to-dos, with anything left from yesterday carried over or let go. Your pages stay on your device.",
   try:["clockmaker","telegraph"]},
  {id:"bell", name:"The Morning Bell", kind:"A Gentle Start, Step by Step", glow:"rgba(255,200,110,.45)", page:"morningbell.html", cta:"Ring the Bell",
   line:"Set your morning and evening routines once, then ring the bell and take them one step at a time, with a soft chime when it's time for the next. Your routines stay on your device.",
   try:["nighttrain","observatory"]},
  {id:"pantry", name:"The Pantry", kind:"Home", glow:"rgba(200,230,140,.45)",
   line:"Plan the week's meals and let the grocery list write itself, sorted the way you walk through the store.",
   try:["countinghouse","harbor"]}];"""
FAM = r"""var FAM=[
  ["Chore Chart","chorechart.html","ch/fam-card.jpg?v=1120a","The Outpost → Mission Control → Chore Chart","Pick chores together, set a weekly schedule, and fill a jar with quarters toward a saving goal, or play without money. Ages 8 to 12."],
  ["Launch Timer","launchtimer.html","lt/fam-card.jpg?v=1120a","The Outpost → Mission Control → Launch Timer","Turn homework or getting ready into a rocket countdown, with a Mission Log of what got done. Ages 8 to 12."],
  ["Sophie's Smoothie Stand","smoothie.html","sm/fam-card.jpg?v=1120a","The Outpost → The Workshop → Sophie's Smoothie Stand","Blend layered smoothies for animal friends and earn real recipe cards to make together. Ages 8 to 12."],
  ["Brush-Brush Timer","moonlets-brush.html","bb/card.webp?v=1117d","Moonlets → My Moon Day → Brush-Brush Timer","Brush along with Finn for two minutes and chase the sugar bugs away, with a Tooth Fairy who keeps count. Ages 3 to 7."],
  ["My Morning Chart","moonlets-morning.html","mo/card.webp?v=1117a","Moonlets → My Moon Day → My Morning Chart","Wake up the sleepy sun: tap each morning job as it's done. Ages 3 to 7."],
  ["Sleepy Moon","moonlets-sleepy.html","sy/card.webp?v=1117a","Moonlets → My Moon Day → Sleepy Moon","Say goodnight to the room, breathe slowly like a sleepy moon, and drift off to a lullaby. Ages 3 to 7."]];"""
def li(n,e): return '      <li class="c-live"><i class="pd"></i><span><b>%s</b><em>%s</em></span></li>' % (n,e)
C = dict(PILLAR="live", WHIMS='["Do the smallest version of the thing.", "Drink a glass of water before your coffee.", "Make tomorrow easier tonight: set out one thing.", "A routine is a kindness you do for future you.", "Step outside for two minutes and look up.", "Done is a habit. Perfect is a mood.", "Stack a new habit on an old one: after coffee, stretch.", "Rest counts. Write it down as done.", "Tidy one surface. Just one.", "Call someone you\'ve been meaning to call.", "Water the habit, not the guilt.", "Small steps count. Especially the wobbly ones."]', SKY="thrive", META="Live at BrainWhim: habits that grow. Grow your habits in the Habit Garden, plan today in the Daybook, and take your routines step by step with the Morning Bell.", OUT="live.html", TITLE="Live · The Household · BrainWhim", PLANET='url("planet-live-word.jpg")',
  GLOW="0 0 36px rgba(120,220,170,.45),0 0 100px rgba(60,200,140,.22)", KC="color:#9fe3c0",
  KICK="The Household · Now Open: The Morning Bell", H1="<h1>Live</h1>",
  INTRO="Habits that grow, one quiet page for today, and a gentle start to the morning. Tend your habits in the Habit Garden, plan your day in the Daybook, and take your routines step by step with the Morning Bell. More rooms are on the way.",
  TRYLINE="Alongside the Habit Garden, the Daybook and the Morning Bell, a puzzle a day is a good habit to keep. Keep a streak in any of these rooms.",
  FAMH2="Everyday Helpers in the Kids' Corner",
  FAMLINE="Ready now for families: chores, countdowns, brushing and bedtime. No ads, no chat, nothing sent anywhere. Open one here, or on your child's own tablet with the QR code.",
  SIGNUP='data-bw-signup="live"', PLANKICK="The Plan for Live", PLANH2="What Live Will Hold",
  PLANP="The rooms above come first. Behind them, Live grows into a few longer paths:",
  TRACKS="""            <li><b>Habits &amp; Routines</b>Routines you can actually keep on an ordinary Tuesday.</li>
            <li><b>Recipes &amp; Cooking</b>Everyday cooking systems that respect real kitchens and real time.</li>
            <li><b>Personal Finance</b>Simple money tools without the lecture, including kids and money.</li>
            <li><b>Recovery &amp; Mindful Living</b>Mindful living and recovery support: practical, not preachy.</li>""",
  CLUBROOMS="and the Club rooms in Live as they open.", ASK="Questions, or a routine you'd love help with?",
  NEXTH="<h3>Opening Next in Live</h3>",
  NEXTLI="\n".join([li("The Pantry","Meals and the grocery list")]),
  ROOMS=ROOMS, FAM=FAM, PW="live",
  DAYOLD='["live","Live",gardenTxt,"habits.html",gardenDone?"\\u2713":"",gardenDone]', DAYNEW='["live","Live",gardenTxt,"habits.html",gardenDone?"\\u2713":"",gardenDone]')
