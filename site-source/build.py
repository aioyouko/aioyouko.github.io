#!/usr/bin/env python3
"""Builds the homepage, the blog page, the three overview pages and every article.

    python3 site-source/build.py                  # write the pages into the repository
    python3 site-source/build.py --out DIR        # local preview: links name index.html

Edit these:
  site.json          sections, overview text, article titles, summaries and order
  home.html          homepage, About and Contact ({{sections}} is filled in)
  bodies/<slug>.html article text for Plastic TE Materials and Agent Workspace
TE-PlotBench articles are cut from extractbench/index.html, so that report stays their only source.
"""
import html, json, math, pathlib, re, shutil, sys

SRC = pathlib.Path(__file__).resolve().parent
REPO = SRC.parent
PREVIEW = "--out" in sys.argv
OUT = pathlib.Path(sys.argv[sys.argv.index("--out") + 1]) if PREVIEW else REPO
V = "20261230e"  # change after editing css or js, so browsers fetch the new file

site = json.loads((SRC / "site.json").read_text())
SERIES = site["series"]
report = (REPO / "extractbench/index.html").read_text()
BENCH = json.JSONDecoder().raw_decode(report[report.index("const D=") + 8:])[0]
ARTICLES = []
for s in SERIES:
    s.setdefault("short", s["name"])  # breadcrumb label for a section with a long name
    s["head"] = s["name"] if s["short"] != s["name"] else s["overview"]
    s["list"] = [dict(a, group=g["name"], series=s) for g in s["groups"] for a in g["articles"]]
    ARTICLES += s["list"]
VIEWS = {"home": "", "about": "#about", "contact": "#contact", "plastic-te": "plastic-te/", "agent-workspace": "agent-workspace/",
         "plastic-te-applications": "plastic-te/thermoelectric-cooling-for-chips/", "plastic-te-mechanics": "plastic-te/stress-strain-curves/",
         "plastic-te-ag2se": "plastic-te/ag2se-fracture-toughness/", "plastic-te-ag2ssete": "plastic-te/ductile-ag2ssete-thermoelectrics/"}


def link(root, path):
    """A link to a page of this site; previews opened from a folder need the file name."""
    page, _, anchor = path.partition("#")
    if PREVIEW and not page.endswith(".html"):
        page += "index.html"
    return (root + page or "./") + ("#" + anchor if anchor else "")


def close(text, i):
    tag = re.match(r"<([\w-]+)", text[i:]).group(1)
    depth = 0
    for m in re.finditer(r"<(/?)%s\b[^>]*?(/?)>" % tag, text[i:]):
        depth += -1 if m.group(1) else (0 if m.group(2) else 1)
        if depth == 0:
            return i + m.end()
    raise ValueError(tag)


def element(text, attr):
    m = re.search(r"<[\w-]+\b[^>]*?%s[^>]*>" % re.escape(attr), text)
    return text[m.start():close(text, m.start())]


def plain(text):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", text))).strip()


def minutes(text):
    text = re.sub(r"<(math|svg|noscript|script)\b.*?</\1>", " ", text, flags=re.S)
    text = re.sub(r'<section class="(pt-references|reference-panel)".*?</section>', " ", text, flags=re.S)
    return max(2, math.ceil(len(plain(text).split()) / 200))


# ---------- article bodies ----------
def bench_body(a):
    """Cut the sections out of the report and drop the heading the article title replaces."""
    parts = []
    for n, sid in enumerate(a["ids"]):
        b = element(report, 'id="%s"' % sid)
        if sid == "background":
            b = re.sub(r'\s*<h2 id="bgT">.*?</h2>\s*<p>.*?</p>', "", b, count=1, flags=re.S)
        elif n == 0:
            head = element(b, 'class="part-head"')
            a.setdefault("intro", " ".join(re.findall(r"<p>(.*?)</p>", head, re.S)))
            b = b.replace(head, "", 1)
        b = re.sub(r'<h3 class="mid-h trc-h">.*?</h3>', "", b)  # repeats the article title
        b = re.sub(r'\s*<p class="bk">.*?</p>', "", b, flags=re.S)
        b = re.sub(r' aria-labelledby="(?:bgT|bnT|dsT|readT|faultT|repT|knowT|costT)"', "", b, count=1)
        parts.append(b)
    return "\n".join(parts).replace("the bottleneck section", 'the <a href="#bottleneck">common errors</a>')


for a in ARTICLES:
    a["path"] = f'{a["series"]["id"]}/{a["slug"]}/'
    a["body"] = bench_body(a) if "ids" in a else (SRC / "bodies" / f'{a["slug"]}.html').read_text()
    a["min"] = minutes(a.get("intro", "") + a["body"])
    a["thumb"] = f'assets/articles/{a["slug"]}.webp' if a["img"] == "thumb" else a["img"]


def finish(text, root):
    text = re.sub(r"\{\{view:([\w-]+)\}\}", lambda m: link(root, VIEWS[m.group(1)]), text)
    text = re.sub(r"\{\{page:([^}]*)\}\}", lambda m: link(root, m.group(1)), text)
    return text.replace("{{root}}", root)


def bench_links(body):
    body = re.sub(r'(src|href|data-full)="(figures/|explorer/)', r'\1="{{root}}extractbench/\2', body)
    def jump(m):
        if f'id="{m.group(1)}"' in body:
            return m.group(0)
        for a in SERIES[1]["list"]:
            if f'id="{m.group(1)}"' in a["body"]:
                return f'href="{{{{page:{a["path"]}#{m.group(1)}}}}}"'
        raise SystemExit(f"no article holds #{m.group(1)}")
    body = re.sub(r'href="#([\w-]+)"', jump, body)
    return re.sub(r'\{\{root\}\}extractbench/explorer/"', "{{page:extractbench/explorer/}}\"", body)


# ---------- shared page parts ----------
THEME_ICON = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 2.75a7.25 7.25 0 0 0 0 14.5z" fill="currentColor"/></svg>'


def nav(current):
    items = [("home", "{{page:}}", "Home"), ("blog", "{{page:blog/}}", "Blog"), ("about", "{{page:#about}}", "About"), ("contact", "{{page:#contact}}", "Contact")]
    return "\n        ".join(f'<a href="{h}"{" aria-current=page class=is-active" if k == current else ""}>{t}</a>' for k, h, t in items)


def page(a_title, desc, path, current, main, css, js, bench=False, body_class=""):
    root = "../" * path.count("/")
    ids = ('id="siteNav"', 'id="themeBtn"', 'id="navToggle" aria-controls="siteNav"') if bench else ("data-nav", "data-theme-toggle", "data-nav-toggle")
    boot = ('if(t)document.documentElement.dataset.theme=t' if bench else
            'if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.body.classList.add("te-dark")')
    boot = '<script>try{var t=localStorage.getItem("te-theme")||localStorage.getItem("tepb-theme");%s}catch(e){}</script>' % boot
    out = f'''<!doctype html>
<!-- Built by site-source/build.py. Edit the files in site-source/ instead of this page. -->
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="{html.escape(plain(desc))}" />
    <title>{html.escape(plain(a_title))} | Heyang Chen</title>
    <link rel="canonical" href="https://aioyouko.github.io/{path}" />
    <link rel="icon" href="{{{{root}}}}favicon.ico?v=2" sizes="any" />
    <link rel="icon" type="image/png" sizes="32x32" href="{{{{root}}}}assets/profile/favicon-32.png?v=2" />
    <link rel="apple-touch-icon" href="{{{{root}}}}assets/profile/apple-touch-icon.png" />
    {"    ".join(f'<link rel="stylesheet" href="{{{{root}}}}assets/{c}.css?v={V}" />{chr(10)}' for c in css)}    {boot if bench else ""}
  </head>
  <body class="{body_class}">
    {"" if bench else boot}
    <a class="blog-skip" href="#main">Skip to content</a>
    <header class="{"header" if bench else "site-header"}" data-header>
      <a class="brand" href="{{{{page:}}}}" aria-label="Heyang Chen homepage"><span class="brand-mark" aria-hidden="true"><img src="{{{{root}}}}assets/profile/cat-avatar-popout.png" alt="" width="36" height="48" decoding="async" /></span><span>Heyang Chen</span></a>
      <nav class="site-nav" aria-label="Primary navigation" {ids[0]}>
        {nav(current)}
      </nav>
      <div class="header-tools">
        <button class="theme-toggle" type="button" aria-label="Dark mode" aria-pressed="false" title="Switch to dark mode" {ids[1]}>{THEME_ICON}</button>
        <button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" {ids[2]}><span></span><span></span></button>
      </div>
    </header>
    <main id="main">
{main}
    </main>
    <footer class="blog-footer"><div class="blog-shell"><span>Heyang Chen</span><span><a href="{{{{page:blog/}}}}">Blog</a><a href="{{{{page:#about}}}}">About</a><a href="{{{{page:#contact}}}}">Contact</a></span></div></footer>
    {'<div class="tip" id="tip" role="status"></div>' if bench else ""}
    {"    ".join(f'<script src="{{{{root}}}}assets/{j}.js?v={V}"></script>{chr(10)}' for j in js)}  </body>
</html>
'''
    write(path + "index.html", finish(re.sub(r"\n\s*\n+", "\n", out), root))


def write(path, text):
    f = OUT / path
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(text)


def meta(a):
    return f'<span class="blog-meta">{a["group"]} · {a["min"]} min</span>'


# ---------- articles ----------
def article(a):
    s = a["series"]
    bench, ws = "ids" in a, a.get("wrap") == "ws"
    body = bench_links(a["body"]) if bench else a["body"]
    i = s["list"].index(a)
    prev, nxt = (s["list"][i - 1] if i else None), (s["list"][i + 1] if i + 1 < len(s["list"]) else None)
    more = "".join(f'<a class="blog-next" href="{{{{page:{x["path"]}}}}}"><span>{w}</span><b>{x["title"]}</b></a>' for w, x in (("Previous", prev), ("Next", nxt)) if x)
    head = f'''<header class="blog-head">
  <p class="blog-crumb"><a href="{{{{page:blog/}}}}">Blog</a><span aria-hidden="true">/</span><a href="{{{{page:{s["id"]}/}}}}">{s["short"]}</a><span aria-hidden="true">/</span>{a["group"]}</p>
  <h1>{a["title"]}</h1>
  <p class="blog-dek">{a["dek"]}</p>
  <p class="blog-meta">{a["kind"]} · {a["min"]} min read · Updated {s["updated"]}</p>
</header>
{f'<p class="blog-intro">{a["intro"]}</p>' if a.get("intro") else ""}'''
    foot = f'<nav class="blog-more" aria-label="More in this series">{more}<a class="blog-all" href="{{{{page:{s["id"]}/}}}}">{s["overview"]}</a></nav>'
    if bench:
        main = f'<div class="shell blog-article">\n{head}\n{body}\n{foot}\n</div>'
        return page(a["title"], a["dek"], a["path"], "blog", main, ["bench", "cation", "blog"], ["bench", "cation"], bench=True, body_class="blog-bench")
    js = ["blog"]
    if "data-flex-demo" in body: js.append("mechanics")
    if "data-ductility-map" in body: js += ["research/ductility-map-data", "ductility-map"]
    if 'id="tc-cop-section"' in body: js += ["thermoelectric-model", "thermoelectric-lab"]
    if ws: js += ["lab-cat", "workspace"]
    js += ["te-materials", "te-theme", "cation"]
    if ws:
        attrs = f'class="page-view ws-page is-active" id="agent-workspace" data-gallery-url="{{{{page:agent-workspace/figure-gallery/}}}}" data-skills-url="{{{{page:agent-workspace/five-agent-skills/}}}}" data-console-url="{{{{page:agent-workspace/live-console/}}}}"'
        css, shell = ["styles", "te-dark", "site-theme", "workspace"], "page-shell ws-shell"
    else:
        attrs = f'class="page-view pt-page te-research is-active{" te-lab" if "te-lab" in a["wrap"] else ""}" id="{a["view"]}"'
        css, shell = PT_CSS, "page-shell"
    dialog = DIALOG if "data-te-figure" in body else ""
    main = f'<article {attrs}><div class="{shell} blog-article">\n{head}\n{body}\n{foot}\n</div></article>\n{dialog}'
    page(a["title"], a["dek"], a["path"], "blog", main, css + ["cation", "blog"], js, body_class="" if ws else "plastic-te-active")


PT_CSS = ["styles", "mechanics", "te-materials", "plastic-te", "ductility-map", "thermoelectric-lab", "te-system", "te-dark", "site-theme"]
DIALOG = '''<dialog class="te-figure-dialog" id="te-figure-dialog" aria-labelledby="te-figure-title" aria-describedby="te-figure-caption">
  <div class="te-dialog-header"><h3 id="te-figure-title">Research figure</h3><button class="te-dialog-close" type="button" aria-label="Close figure" data-te-close autofocus>×</button></div>
  <img alt="" />
  <p id="te-figure-caption"></p>
  <a class="te-dialog-original" data-te-full-size target="_blank" rel="noopener">Open full-resolution figure ↗</a>
</dialog>'''


# ---------- overview pages ----------
KEY = {"plastic-te": [("97%", "tensile elongation of a cubic Ag<sub>2</sub>(S,Se,Te) alloy", "ductile-ag2ssete-thermoelectrics"), ("4.5 MPa m<sup>1/2</sup>", "fracture toughness of Ag<sub>2</sub>Se<sub>0.9</sub>Te<sub>0.1</sub>", "ag2se-fracture-toughness"),
                      ("1.1", "peak <i>zT</i> of Ag<sub>2</sub>Se<sub>0.9</sub>Te<sub>0.1</sub>, at 380 K", "ag2se-fracture-toughness"), ("30 μm", "roller-pressed foils, stable over 150 bends", "ductile-ag2ssete-thermoelectrics")],
       "figures-to-data": [("90", "figures with known measurements", "how-the-benchmark-is-built"), ("19,803", "points to recover", "how-the-benchmark-is-built"), ("18", "model versions from six providers", "single-plots-and-multi-panel-figures"), ("69", "settings, each a model at one effort level", "single-plots-and-multi-panel-figures")],
       "agent-workspace": [("14", "command-line tools", "live-console"), ("5", "agent skills", "five-agent-skills"), ("8", "worked cases", "eight-worked-cases"), ("102", "tests", "tests-and-reliability")]}


def card(a):
    return (f'<a class="blog-card" href="{{{{page:{a["path"]}}}}}"><img src="{{{{root}}}}{a["thumb"]}" width="640" height="360" alt="" loading="lazy" />'
            f'<b>{a["title"]}</b><span>{a["dek"]}</span>{meta(a)}</a>')


def series(s):
    """The general page of a section: what it is about, part by part, with the articles of each part."""
    keys = "".join(f'<a href="{{{{page:{s["id"]}/{slug}/}}}}"><strong>{n}</strong><span>{t}</span></a>' for n, t, slug in KEY[s["id"]])
    parts = []
    for g in s["groups"]:
        rows = "".join(f'<li><a href="{{{{page:{a["path"]}}}}}"><img src="{{{{root}}}}{a["thumb"]}" width="640" height="360" alt="" loading="lazy" /><span><b>{a["title"]}</b><span>{a["dek"]}</span><em>{a["min"]} min</em></span></a></li>'
                       for a in s["list"] if a["group"] == g["name"])
        parts.append(f'<section class="blog-part"><div><h2>{g["heading"]}</h2>{"".join(f"<p>{x}</p>" for x in g["text"])}</div><ol class="blog-rows">{rows}</ol></section>')
    tools = ""
    if s["report"]:
        tools = ('<aside class="blog-tools"><a href="{{page:extractbench/}}"><b>Full report</b><span>Every section and chart of the benchmark on one page.</span></a>'
                 '<a href="{{page:extractbench/explorer/}}"><b>Curve Explorer</b><span>Every curve each model returned, next to the measurements.</span></a></aside>')
    if s["id"] == "agent-workspace":
        tools = '<aside class="blog-tools"><a href="https://github.com/aioyouko/TEDEX" target="_blank" rel="noopener"><b>TEDEX on GitHub</b><span>The code, the demo data and all eight worked cases.</span></a></aside>'
    main = f'''<div class="blog-shell blog-series">
<header class="blog-head"><p class="blog-crumb"><a href="{{{{page:blog/}}}}">Blog</a><span aria-hidden="true">/</span>{s["short"]}</p><h1>{s["head"]}</h1><p class="blog-dek">{s["lede"]}</p>
<p class="blog-meta">Overview · {len(s["list"])} articles · Updated {s["updated"]}</p></header>
<p class="blog-intro">{s["intro"]}</p>
<div class="blog-keys">{keys}</div>
{"".join(parts)}
{tools}
</div>'''
    page(s["head"], s["summary"], s["id"] + "/", "blog", main, ["styles", "te-dark", "site-theme", "cation", "blog"], ["blog", "te-theme", "cation"])


# ---------- blog page and homepage ----------
def chart():
    """Power factors one model returned, over the measurements (data from the report)."""
    hero, gold = BENCH["hero"][-1], BENCH["gold"][2]
    W, H, L, R, T, B = 640, 400, 46, 12, 34, 46
    x = lambda t: L + (t - 290) / 520 * (W - L - R)
    y = lambda v: H - B - v / 12 * (H - B - T)
    o = [f'<svg class="blog-chart" viewBox="0 0 {W} {H}" role="img" aria-label="Power factor against temperature. Hollow circles are the measurements; filled points are the values {hero["m"]} returned. {hero["ok"][2]} of {hero["n"]} returned points are right.">']
    for v in range(0, 13, 3):
        o.append(f'<line class="g" x1="{L}" x2="{W - R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text x="{L - 8}" y="{y(v) + 4:.1f}" text-anchor="end">{v}</text>')
    for t in range(300, 801, 100):
        o.append(f'<text x="{x(t):.1f}" y="{H - B + 20}" text-anchor="middle">{t}</text>')
    o.append(f'<text class="k" x="8" y="16">Power factor (mW m⁻¹ K⁻²)</text><text class="k" x="{(L + W - R) / 2}" y="{H - 6}" text-anchor="middle">Temperature (K)</text>')
    for c in gold:
        o.append('<path class="m" d="' + "".join(("L" if i else "M") + f"{x(t):.1f} {y(v):.1f}" for i, (t, v) in enumerate(c)) + '"/>')
        o += [f'<circle class="m" cx="{x(t):.1f}" cy="{y(v):.1f}" r="4.6"/>' for t, v in c]
    pts = sorted((q for c in hero["c"][2] for q in c), key=lambda q: q[2] == 1)
    o += [f'<circle class="{"ok" if q[2] == 1 else "no"}" cx="{x(q[0]):.1f}" cy="{y(q[1]):.1f}" r="3.7"/>' for q in pts]
    return "".join(o) + "</svg>", hero


def blog():
    """The blog page: every section with its overview and all its articles."""
    svg, hero = chart()
    k = '<svg viewBox="0 0 12 12" aria-hidden="true"><circle class="%s" cx="6" cy="6" r="4"/></svg>'
    svg = (f'<figure class="blog-plot">{svg}<figcaption><span class="key">{k % "m"}Measured</span><span class="key">{k % "ok"}Returned, right</span><span class="key">{k % "no"}Returned, wrong</span>'
           f'<span>{hero["m"]}</span></figcaption></figure>')
    navhtml = "".join(f'<a href="#{s["id"]}"><strong>{s["name"]}</strong><span>{s["line"]}</span><em>Overview and {len(s["list"])} articles</em></a>' for s in SERIES)
    blocks = []
    for s in SERIES:
        pic = svg if s["img"] == "chart" else f'<figure><img src="{{{{root}}}}{s["img"]}" width="640" height="360" alt="" loading="lazy" /></figure>'
        extra = '<p class="blog-extra"><a href="{{page:extractbench/}}">Full report</a><a href="{{page:extractbench/explorer/}}">Curve Explorer</a></p>' if s["report"] else ""
        blocks.append(f'''<section class="blog-block" id="{s["id"]}" aria-labelledby="{s["id"]}-h">
  <header{" class=is-long" if len(s["name"]) > 40 else ""}><h2 id="{s["id"]}-h" tabindex="-1">{s["name"]}</h2><p>{s["line"]}</p></header>
  <a class="blog-over" href="{{{{page:{s["id"]}/}}}}">{pic}<div><h3>{s["overview"]}</h3><p>{s["summary"]}</p><span class="blog-meta">Overview · Updated {s["updated"]}</span></div></a>
  <div class="blog-cards">{"".join(card(a) for a in s["list"])}</div>{extra}
</section>''')
    main = f'''<div class="blog-shell blog-index">
<header class="blog-head"><h1>Blog</h1><p class="blog-dek">Articles on thermoelectric materials, reading scientific figures with AI, and tools for lab data.</p></header>
<nav class="blog-nav" aria-label="Sections">{navhtml}</nav>
{"".join(blocks)}
</div>'''
    page("Blog", "Articles by Heyang Chen on plastic thermoelectric materials, the TE-PlotBench benchmark and the Agent Workspace.", "blog/", "blog", main, ["styles", "te-dark", "site-theme", "cation", "blog"], ["blog", "te-theme", "cation"])


def home():
    """The homepage shows each section once, with a few of its articles."""
    PICK = {"plastic-te": ["ductile-ag2ssete-thermoelectrics", "ag2se-fracture-toughness", "ductility-map-of-semiconductors"],
            "figures-to-data": ["common-errors-in-figure-reading", "single-plots-and-multi-panel-figures", "cost-and-accuracy"],
            "agent-workspace": ["live-console", "eight-worked-cases", "figure-gallery"]}
    cols = []
    for s in SERIES:
        img = "assets/articles/common-errors-in-figure-reading.webp" if s["img"] == "chart" else s["img"]
        items = "".join(f'<li><a href="{{{{page:{a["path"]}}}}}">{a["title"]}</a></li>' for a in s["list"] if a["slug"] in PICK[s["id"]])
        cols.append(f'''<div class="blog-col"><a class="blog-card" href="{{{{page:{s["id"]}/}}}}"><img src="{{{{root}}}}{img}" width="640" height="360" alt="" /><b>{s["name"]}</b><span>{s["line"]}</span></a>
<ul>{items}</ul><a class="blog-all" href="{{{{page:blog/#{s["id"]}}}}}">All {len(s["list"])} articles</a></div>''')
    t = (SRC / "home.html").read_text()
    for a, b in (("{{sections}}", "\n".join(cols)), ("{{v}}", V), ("{{count}}", str(len(ARTICLES)))):
        t = t.replace(a, b)
    write("index.html", finish(t, ""))


# ---------- TE-PlotBench css and js, taken from the report ----------
def bench_assets():
    css = re.search(r"<style>(.*?)</style>", report, re.S).group(1)
    js = "\n".join(re.findall(r"<script>(.*?)</script>", report[report.index("</footer>"):], re.S))
    # The charts look up elements from the whole report. An article holds only a part of it, so
    # missing ones come from an empty, detached copy of the report's tags and draw nothing.
    main = report[report.index('<main id="main">'):report.index("</main>") + 7] + '<div id="tip"></div>'
    main = re.sub(r"<svg\b.*?</svg>|<!--.*?-->", "", main, flags=re.S)
    bones = "".join(re.sub(r' (?:src|srcset|style|alt|aria-label|title|loading|width|height)="[^"]*"', "", t) for t in re.findall(r"<[^>]+>", main))
    js = js.replace("document.getElementById(", "byId(").replace("document.querySelector(", "one(")
    js = ("/* Built by site-source/build.py from extractbench/index.html. */\n"
          "const bones = document.createElement('template'); bones.innerHTML = " + json.dumps(bones) + ";\n"
          "const byId = (id) => document.getElementById(id) || bones.content.getElementById(id);\n"
          "const one = (q) => document.querySelector(q) || bones.content.querySelector(q);\n" + js)
    write("assets/bench.css", "/* Built by site-source/build.py from extractbench/index.html. */" + css)
    write("assets/bench.js", js)


if PREVIEW:
    OUT.mkdir(parents=True, exist_ok=True)
    shutil.copytree(REPO / "assets", OUT / "assets", dirs_exist_ok=True)
    shutil.copy(REPO / "favicon.ico", OUT)
bench_assets()
for a in ARTICLES:
    article(a)
for s in SERIES:
    series(s)
blog()
home()
print(len(ARTICLES), "articles,", len(SERIES), "overview pages, the blog page and the homepage written to", OUT)
for a in ARTICLES:
    if not (REPO / a["thumb"].split("?")[0]).exists():
        print("missing image:", a["thumb"])
