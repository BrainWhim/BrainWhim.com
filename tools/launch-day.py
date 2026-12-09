#!/usr/bin/env python3
"""Club launch day (step 6), in one pass. DRY RUN by default: prints what it would change.

  python3 tools/launch-day.py --date "January 12, 2027"            # dry run
  python3 tools/launch-day.py --date "January 12, 2027" --apply    # writes the files

Run it in the site folder ONLY after: the lawyer's review, the LIVE Stripe account set up, Judy has swapped
the Supabase secrets to the live ones, and sql/supabase-club-golive.sql has been run.
What it does:
  1. member.html  CLUB.open false -> true (plan buttons go to Stripe Checkout for everyone signed in)
  2. kids.js      LOCKS_LIVE false -> true (the Kids' Corner's Club games lock) + bumps kids.js?v= on every kids' page
  3. privacy / terms / refunds / disclaimers: applies the launch wording kept in _private/launch-day/edits.json
     (made Dec 8 from the reviewed copies; each edit must still match exactly once, or nothing is written)
     and fills in the date. If the lawyer changed wording, update _private/launch-day/*.html and edits.json first.
Backups of every file it changes go to _to_delete/launch-<ver>/ (no deletes needed).
"""
import json, os, re, sys, glob, shutil, datetime

args = sys.argv[1:]
APPLY = "--apply" in args
def arg(name):
    return args[args.index(name) + 1] if name in args else None
DATE = arg("--date")
if not DATE:
    sys.exit('Give the launch date: --date "January 12, 2027"')
d = datetime.datetime.strptime(DATE, "%B %d, %Y")
VER = arg("--ver") or d.strftime("%m%d") + "a"
ROOT = os.getcwd()
assert os.path.exists("member.html") and os.path.exists("kids.js"), "run this in the site folder"

changes = {}          # path -> new text
def load(p):
    return changes.get(p) if p in changes else open(p, encoding="utf-8").read()
def R(p, old, new, n=1):
    s = load(p); c = s.count(old)
    if c != n:
        sys.exit(f"STOP: {p}: expected {n} match(es), found {c}:\n  {old[:90]!r}\nNothing was written.")
    changes[p] = s.replace(old, new)

# 1. member.html
R("member.html", "var CLUB={ open:false,", "var CLUB={ open:true,")
# 2. kids.js + version bump on every page that loads it
R("kids.js", "var LOCKS_LIVE=false,", "var LOCKS_LIVE=true,")
pages = [p for p in glob.glob("**/*.html", recursive=True)
         if not p.startswith(("_to_delete", "_private", "tools/", ".git"))]
vers = {}
for p in pages:
    for m in re.findall(r"kids\.js\?v=([0-9a-z]+)", open(p, encoding="utf-8").read()):
        vers.setdefault(m, []).append(p)
if len(vers) != 1:
    sys.exit(f"STOP: kids' pages load different kids.js versions: { {k: len(v) for k, v in vers.items()} }")
(old_v, kp), = vers.items()
if old_v == VER:
    sys.exit(f"STOP: kids.js is already ?v={VER}; pass --ver <new>")
for p in kp:
    R(p, f"kids.js?v={old_v}", f"kids.js?v={VER}", load(p).count(f"kids.js?v={old_v}"))
# 3. the legal pages
E = json.load(open("_private/launch-day/edits.json", encoding="utf-8"))
for f, eds in E.items():
    p = f + ".html"
    for old, new in eds:
        R(p, old, new)
    R(p, "[LAUNCH DATE]", DATE, load(p).count("[LAUNCH DATE]") or 1)

print(("APPLYING" if APPLY else "DRY RUN") + f": launch date {DATE}, kids.js ?v={old_v} -> ?v={VER}")
for p in sorted(changes):
    print(f"  {p}")
print(f"{len(changes)} files ({len(kp)} kids' pages).")
if not APPLY:
    print("Nothing written. Add --apply to write.")
    sys.exit(0)
bk = os.path.join("_to_delete", f"launch-{VER}")
for p in changes:
    dst = os.path.join(bk, p); os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(p, dst)
for p, s in changes.items():
    with open(p, "w", encoding="utf-8") as fh:
        fh.write(s)
print(f"Written. Backups in {bk}/. Now: commit + push, wait ~10 minutes, then the real purchase + refund test.")
