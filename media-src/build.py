#!/usr/bin/env python3
"""Assemble the rastercut compositions for the apfel-rs project page.

Each piece in pieces/<name>.html holds DURATION, CSS, BODY and JS blocks. This script wraps
them with the shared Hubbard Labs head (fonts, colours, easing helpers) into
build/<name>/index.html, ready for:  rastercut render build/<name> -o out.mp4
"""
import os, re, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "public", "fonts", "plus-jakarta-sans.woff2")

TEMPLATE = """<!doctype html>
<html lang="en" data-width="1920" data-height="1080" data-fps="30" data-duration="{dur}">
<head>
<meta charset="utf-8">
<style>
@font-face {{ font-family: "Plus Jakarta Sans"; src: url(fonts/plus-jakarta-sans.woff2) format("woff2"); font-weight: 200 800; }}
:root {{ --void:#0a0a0a; --charcoal:#121212; --concrete:#262626; --titanium:#fff; --steel:#9ca3af; --cobalt:#60a5fa;
  --display:"Plus Jakarta Sans", sans-serif; --mono:"JetBrains Mono", monospace; }}
* {{ box-sizing: border-box; }}
html, body {{ margin:0; width:1920px; height:1080px; background:var(--void); color:var(--titanium);
  font-family:var(--display); overflow:hidden; -webkit-font-smoothing:antialiased; }}
{css}
</style>
</head>
<body>
{body}
<script>
const C = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const P = (t, s, d) => C((t - s) / d);
const L = (a, b, p) => a + (b - a) * p;
const E = {{
  outExpo: p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p),
  outCubic: p => 1 - Math.pow(1 - p, 3),
  inCubic: p => p * p * p,
  inOutCubic: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  outBack: (p, k = 1.70158) => 1 + (k + 1) * Math.pow(p - 1, 3) + k * Math.pow(p - 1, 2),
}};
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const typed = (str, t, s, cps = 32) => str.slice(0, Math.max(0, Math.floor((t - s) * cps)));
{js}
</script>
</body>
</html>
"""

def block(src, name):
    m = re.search(r"<!--%s-->(.*?)<!--/%s-->" % (name, name), src, re.S)
    return m.group(1).strip() if m else ""

def main():
    pieces = os.path.join(HERE, "pieces")
    for fn in sorted(os.listdir(pieces)):
        if not fn.endswith(".html"):
            continue
        src = open(os.path.join(pieces, fn)).read()
        name = fn[:-5]
        out = os.path.join(HERE, "build", name)
        os.makedirs(os.path.join(out, "fonts"), exist_ok=True)
        shutil.copy(FONT, os.path.join(out, "fonts", "plus-jakarta-sans.woff2"))
        html = TEMPLATE.format(dur=block(src, "DURATION"), css=block(src, "CSS"),
                               body=block(src, "BODY"), js=block(src, "JS"))
        open(os.path.join(out, "index.html"), "w").write(html)
        print("built", name)

if __name__ == "__main__":
    main()
