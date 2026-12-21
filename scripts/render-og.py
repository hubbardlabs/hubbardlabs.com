#!/usr/bin/env python3
"""Render 1200x630 share cards for every project and line into public/og/.

Usage:  python3 scripts/render-og.py            (needs: pip install playwright && playwright install chromium)
Re-run after `npm run sync` so new repos get a card.
"""
import html, json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
repos = json.loads((ROOT / 'src/data/repos.json').read_text())
cats_src = (ROOT / 'src/data/categories.ts').read_text()

# Parse categories.ts (id, title, repos) without a TS toolchain.
lines = []
for m in re.finditer(r"id:\s*'([^']+)',\s*title:\s*'([^']+)',\s*blurb:\s*'((?:[^'\\]|\\.)*)',\s*repos:\s*\[(.*?)\]", cats_src, re.S):
    lines.append({'id': m[1], 'title': m[2], 'blurb': m[3].replace("\\'", "'"), 'repos': re.findall(r"'([^']+)'", m[4])})
line_of = {r: (i, l) for i, l in enumerate(lines) for r in l['repos']}
names = dict(re.findall(r"'([^']+)': '((?:[^'\\]|\\.)*)'", (ROOT / 'src/data/names.ts').read_text()))

import base64
def font(name):
    return 'data:font/woff2;base64,' + base64.b64encode((ROOT / 'public/fonts' / name).read_bytes()).decode()
CSS = f"""
@font-face {{ font-family: J; src: url({font('plus-jakarta-sans.woff2')}) format('woff2'); font-weight: 200 800; }}
@font-face {{ font-family: M; src: url({font('jetbrains-mono.woff2')}) format('woff2'); font-weight: 100 800; }}
* {{ margin: 0; box-sizing: border-box; }}
body {{ width: 1200px; height: 630px; background: #0a0a0a; color: #fff; font-family: J; overflow: hidden; position: relative; }}
.grid {{ position: absolute; inset: 0; background-image: linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px);
  background-size: 100px 100%; background-position: 0 0; }}
.glow {{ position: absolute; right: -180px; top: -220px; width: 640px; height: 640px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(96,165,250,.16), transparent); }}
.top {{ position: absolute; left: 72px; right: 72px; top: 60px; display: flex; justify-content: space-between; align-items: center; }}
.brand {{ display: flex; align-items: center; gap: 18px; }}
.mark {{ width: 56px; height: 56px; background: #fff; color: #0a0a0a; display: grid; place-items: center; font-weight: 800; font-size: 25px; letter-spacing: -.04em; }}
.bn {{ font-weight: 800; font-size: 22px; letter-spacing: -.02em; line-height: 1; }}
.bs {{ font-family: M; font-size: 13px; color: #9ca3af; letter-spacing: .14em; margin-top: 6px; }}
.line {{ font-family: M; font-size: 17px; color: #60a5fa; letter-spacing: .06em; text-transform: uppercase; }}
.main {{ position: absolute; left: 72px; right: 72px; top: 190px; }}
h1 {{ font-family: M; font-weight: 800; letter-spacing: -.055em; line-height: .95; white-space: nowrap; }}
h1.word {{ font-family: J; letter-spacing: -.05em; white-space: normal; }}
p {{ margin-top: 30px; font-size: 30px; line-height: 1.32; color: #d1d5db; max-width: 980px;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }}
.foot {{ position: absolute; left: 72px; right: 72px; bottom: 54px; display: flex; justify-content: space-between; align-items: center;
  font-family: M; font-size: 17px; color: #9ca3af; border-top: 1px solid #262626; padding-top: 22px; }}
.foot b {{ color: #fff; font-weight: 500; }}
.bar {{ position: absolute; left: 0; bottom: 0; height: 8px; width: 100%; background: linear-gradient(90deg, #60a5fa 0 22%, #262626 22%); }}
"""

def card(title, line_label, desc, foot_left, foot_right, word=False):
    size = 128 if len(title) <= 9 else max(56, int(1056 / (len(title) * (0.52 if word else 0.6))))
    size = min(size, 128)
    e = html.escape
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>
<div class="grid"></div><div class="glow"></div>
<div class="top"><div class="brand"><div class="mark">HL</div><div><div class="bn">HUBBARD LABS</div><div class="bs">ENGINEERING STUDIO</div></div></div>
<div class="line">{e(line_label)}</div></div>
<div class="main"><h1 class="{'word' if word else ''}" style="font-size:{size}px">{e(title)}</h1>{f'<p>{e(desc)}</p>' if desc else ''}</div>
<div class="foot"><span>{foot_left}</span><span>{foot_right}</span></div><div class="bar"></div>
</body></html>"""

def clip(s, n):
    s = re.sub(r'\s+', ' ', s or '').strip()
    return s if len(s) <= n else s[:n].rsplit(' ', 1)[0].rstrip(',;:–—-') + '…'

def readme_lead(name):
    f = ROOT / f'src/data/readmes/{name}.md'
    if not f.exists():
        return ''
    for block in re.split(r'\n\s*\n', f.read_text(errors='ignore')):
        b = block.strip()
        if not b or b[0] in '#[!<|`-' or b.startswith('> [') or re.match(r'\d+\.\s', b) or b.startswith('---'):
            continue
        b = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', b)
        b = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', b)
        b = re.sub(r'\$[^$]*\$', '', b)
        b = re.sub(r'[*_`>]+', '', b).strip()
        if len(b) > 40:
            return b
    return ''

jobs = []
for r in repos:
    idx, line = line_of.get(r['name'], (None, None))
    label = f"// {idx + 1:02d} {line['title']}" if line else '// Fresh off the bench'
    desc = clip(r['description'] or readme_lead(r['name']) or (line['blurb'] if line else 'Field notes are still being written.'), 170)
    meta = ' · '.join(x for x in [r.get('language'), r.get('license') if r.get('license') not in (None, 'NOASSERTION') else None] if x)
    jobs.append((ROOT / f"public/og/projects/{r['name']}.jpg",
                 card(names.get(r['name'], r['name']), label, desc, f"<b>hubbardlabs.com</b>/projects/{html.escape(r['name'])}", html.escape(meta or 'In the lab'),
                      word=names.get(r['name'], r['name']) != r['name'])))
for i, l in enumerate(lines):
    n = len([x for x in l['repos'] if any(r['name'] == x for r in repos)])
    jobs.append((ROOT / f"public/og/categories/{l['id']}.jpg",
                 card(l['title'], f'// Line {i + 1:02d}', clip(l['blurb'], 170), f"<b>hubbardlabs.com</b>/categories/{l['id']}", f'{n} projects', word=True)))

only = set(sys.argv[1:])
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for out, doc in jobs:
        if only and out.stem not in only:
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        pg.set_content(doc, wait_until='load')
        pg.evaluate('document.fonts.ready')
        pg.screenshot(path=str(out), type='jpeg', quality=86)
    b.close()
print(f'Rendered {len(jobs) if not only else len(only)} share cards into public/og/')
