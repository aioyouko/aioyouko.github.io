#!/usr/bin/env python3
"""Builds the homepage, the blog page, the overview pages and every article.

    python3 site-source/build.py                  # write the pages into the repository
    python3 site-source/build.py --out DIR        # local preview: links name index.html

Edit these:
  site.json          sections, overview text, article titles, summaries and order
  home.html          homepage, About and Contact ({{sections}} is filled in)
  bodies/<slug>.html article text for every section except the
                     TE-PlotBench articles; also the ones marked "wrap": "bench"
  zh/                Chinese copy for the same series, pages and interactive charts
English TE-PlotBench articles and shared charts come from extractbench/index.html.
"""
import calendar, html, json, math, pathlib, re, shutil, sys

SRC = pathlib.Path(__file__).resolve().parent
REPO = SRC.parent
PREVIEW = "--out" in sys.argv
OUT = pathlib.Path(sys.argv[sys.argv.index("--out") + 1]) if PREVIEW else REPO
V = "20270101covers2"  # shared CSS and JS
ASSET_V = {"reading-article": V + "-layout1"}  # version article-only assets independently

report = (REPO / "extractbench/index.html").read_text()
BENCH = json.JSONDecoder().raw_decode(report[report.index("const D=") + 8:])[0]
ZH_SRC = SRC / "zh"
KINDS = {"Study": "研究论文", "Explainer": "研究笔记", "Timeline": "时间线", "Interactive": "互动演示",
         "Results": "评测结果", "Method": "评测方法", "Examples": "案例"}
VIEWS = {"home": "", "about": "#about", "contact": "#contact", "plastic-te": "plastic-te/", "agent-workspace": "agent-workspace/",
         "plastic-te-applications": "plastic-te/thermoelectric-cooling-for-chips/", "plastic-te-mechanics": "plastic-te/stress-strain-curves/",
         "plastic-te-ag2se": "plastic-te/ag2se-fracture-toughness/", "plastic-te-ag2ssete": "plastic-te/ductile-ag2ssete-thermoelectrics/"}


def tr(en, zh):
    return zh if ZH else en


def link(root, path):
    """A link to a page of this site; previews opened from a folder need the file name."""
    # Internal links to former articles should go straight to their new sections.
    path = REDIRECTS.get(path, path)
    page, _, anchor = path.partition("#")
    if page.startswith(("extractbench/", "kanatzidis-demo/")):
        if PREVIEW:  # These standalone sites are not part of the folder preview.
            return "https://aioyouko.github.io/" + path
    else:
        page = PREFIX + page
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
    words = plain(text)
    han = r"[\u4e00-\u9fff]"
    return max(2, math.ceil(len(re.findall(han, words)) / 350 + len(re.sub(han, " ", words).split()) / 200))


# ---------- article bodies ----------
def bench_body(a):
    """Cut the sections out of the report and drop the heading the article title replaces."""
    parts = []
    for n, sid in enumerate(a["ids"]):
        if sid in a.get("swap", {}):  # a short version written for the article
            parts.append((SRC / "bodies" / a["swap"][sid]).read_text())
            continue
        b = element(report, 'id="%s"' % sid)
        if sid == "background":
            b = re.sub(r'\s*<h2 id="bgT">.*?</h2>\s*<p>.*?</p>', "", b, count=1, flags=re.S)
        elif n == 0:
            head = element(b, 'class="part-head"')
            a.setdefault("intro", " ".join(re.findall(r"<p>(.*?)</p>", head, re.S)))
            b = b.replace(head, "", 1)
        b = re.sub(r'<h3 class="mid-h trc-h">.*?</h3>', "", b)  # repeats the article title
        b = re.sub(r'\s*<p class="bk">.*?</p>', "", b, flags=re.S)
        if n == 0:
            b = re.sub(r' aria-labelledby="(?:bgT|bnT|dsT|readT|faultT|repT|knowT|costT)"', "", b, count=1)
        parts.append(b)
    return "\n".join(parts).replace("the bottleneck section", 'the <a href="{{page:extractbench/#demo}}">full report</a>')


def chinese_month(text):
    month, year = text.split()
    return f"{year} 年 {list(calendar.month_name).index(month)} 月"


def localize_series(s, copy):
    """Keep the slugs, article order, illustrations and references shared."""
    for field in ("name", "short", "overview", "intro", "summary", "line", "lede", "alt", "keys"):
        if field in s or field in copy:
            s[field] = copy[field]
    s["updated"] = chinese_month(s["updated"])
    if len(s["keys"]) != len(KEY.get(s["id"], [])):
        raise ValueError(f'Check the translated statistics for {s["id"]}')
    for group in s["groups"]:
        group.update(copy["groups"][group["name"]])
        for a in group["articles"]:
            if "ref" in a:
                continue
            if "updated" in a:
                a["updated"] = chinese_month(a["updated"])
            item = copy["articles"][a["slug"]]
            for field in ("title", "dek", "alt"):
                if field in a:
                    a[field] = item[field]
            if a.get("intro") or item.get("intro"):
                refs = "".join(re.findall(r'<a class="pt-cite".*?</a>', a.get("intro", "")))
                a["intro"] = item["intro"] + refs.replace("Reference ", "参考文献 ")
            for section in a.get("sections", []):
                section["title"] = item["sections"][section["id"]]
            a["kind"] = KINDS[a["kind"]]


def load_series():
    sections = json.loads((SRC / "site.json").read_text())["series"]
    if ZH:
        translations = json.loads((ZH_SRC / "site.json").read_text())
        for s in sections:
            localize_series(s, translations[s["id"]])
        sections.sort(key=lambda s: list(translations).index(s["id"]))
    for s in sections:
        s.setdefault("short", s["name"])
        s["head"] = s["name"] if s["short"] != s["name"] else s["overview"]
        s["list"] = [dict(a, group=g["name"], series=s) for g in s["groups"] for a in g["articles"] if "ref" not in a]
        for a in s["list"]:
            # An article that changed section keeps its published address in "path".
            a.setdefault("path", f'{s["id"]}/{a["slug"]}/')
            if "ids" in a and not ZH:
                a["body"] = bench_body(a)
            else:
                a["body"] = (tr(SRC, ZH_SRC) / "bodies" / f'{a["slug"]}.html').read_text()
            a["min"] = minutes(a.get("intro", "") + a["body"])
            a["thumb"] = f'assets/articles/{a["slug"]}.webp' if a["img"] == "thumb" else a["img"]
            for section in a.get("sections", []):
                if f'id="{section["id"]}"' not in a["body"]:
                    raise ValueError(f'Missing section {a["path"]}#{section["id"]}')
                if "old_slug" in section:
                    old = section["old_slug"]
                    for slug in [old] if isinstance(old, str) else old:
                        REDIRECTS[f'{s["id"]}/{slug}/'] = a["path"] + "#" + section["id"]
    # {"ref": slug} lists an article of another section here too. It stays one page, in its own section.
    home = {a["slug"]: a for s in sections for a in s["list"]}
    for s in sections:
        own = {a["slug"]: a for a in s["list"]}
        s["list"] = [dict(home[a["ref"]], group=g["name"], listed=True) if "ref" in a else own[a["slug"]]
                     for g in s["groups"] for a in g["articles"]]
    return sections


def finish(text, root):
    text = re.sub(r"\{\{view:([\w-]+)\}\}", lambda m: link(root, VIEWS[m.group(1)]), text)
    text = re.sub(r"\{\{page:([^}]*)\}\}", lambda m: link(root, m.group(1)), text)
    return text.replace("{{root}}", root)


def bench_links(body, series):
    body = re.sub(r'(src|href|data-full)="(figures/|explorer/)', r'\1="{{root}}extractbench/\2', body)
    def jump(m):
        if f'id="{m.group(1)}"' in body:
            return m.group(0)
        for a in series["list"]:
            if f'id="{m.group(1)}"' in a["body"]:
                return f'href="{{{{page:{a["path"]}#{m.group(1)}}}}}"'
        raise SystemExit(f"no article holds #{m.group(1)}")
    body = re.sub(r'href="#([\w-]+)"', jump, body)
    return re.sub(r'\{\{root\}\}extractbench/(explorer/[^"]*)"', r'{{page:extractbench/\1}}"', body)


# ---------- shared page parts ----------
THEME_ICON = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 2.75a7.25 7.25 0 0 0 0 14.5z" fill="currentColor"/></svg>'


def language_links(path):
    base = "https://aioyouko.github.io/"
    return (f'<link rel="canonical" href="{base}{PREFIX}{path}" />\n'
            f'    <link rel="alternate" hreflang="en" href="{base}{path}" />\n'
            f'    <link rel="alternate" hreflang="zh-CN" href="{base}zh/{path}" />')


def language_switch(path):
    target = tr("zh/", "") + path + ("index.html" if PREVIEW else "")
    other = tr("zh-CN", "en")
    return (f'<a class="language-switch" href="{{{{root}}}}{target}" lang="{other}" '
            f'hreflang="{other}">{tr("中文", "English")}</a>')


def nav(current):
    items = [("home", "{{page:}}", "Home"), ("blog", "{{page:blog/}}", "Blog"), ("about", "{{page:#about}}", "About"), ("contact", "{{page:#contact}}", "Contact")]
    labels = {"home": "首页", "blog": "博客", "about": "关于我", "contact": "联系"}
    return "\n        ".join(f'<a href="{h}"{" aria-current=page class=is-active" if k == current else ""}>{tr(t, labels[k])}</a>' for k, h, t in items)


def page(a_title, desc, path, current, main, css, js, bench=False, body_class=""):
    root = "../" * (PREFIX + path).count("/")
    js = ["language", *js]
    if "assets/flat/" in main:
        js = [*js, "te-illustrations"]
    ids = ('id="siteNav"', 'id="themeBtn"', 'id="navToggle" aria-controls="siteNav"') if bench else ("data-nav", "data-theme-toggle", "data-nav-toggle")
    boot = ('if(t)document.documentElement.dataset.theme=t' if bench else
            'if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.body.classList.add("te-dark")')
    boot = '<script>try{var t=localStorage.getItem("te-theme")||localStorage.getItem("tepb-theme");%s}catch(e){}</script>' % boot
    out = f'''<!doctype html>
<!-- Built by site-source/build.py. Edit the files in site-source/ instead of this page. -->
<html lang="{LANG}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="{html.escape(plain(desc))}" />
    <title>{html.escape(plain(a_title))} | Heyang Chen</title>
    {language_links(path)}
    <link rel="icon" href="{{{{root}}}}favicon.ico?v=2" sizes="any" />
    <link rel="icon" type="image/png" sizes="32x32" href="{{{{root}}}}assets/profile/favicon-32.png?v=2" />
    <link rel="apple-touch-icon" href="{{{{root}}}}assets/profile/apple-touch-icon.png" />
    {"    ".join(f'<link rel="stylesheet" href="{{{{root}}}}assets/{c}.css?v={ASSET_V.get(c, V)}" />{chr(10)}' for c in css)}    {boot if bench else ""}
  </head>
  <body class="{body_class}">
    {"" if bench else boot}
    <a class="blog-skip" href="#main">{tr("Skip to content", "跳到正文")}</a>
    <header class="{"header" if bench else "site-header"}" data-header>
      <a class="brand" href="{{{{page:}}}}" aria-label="{tr("Heyang Chen homepage", "Heyang Chen 的主页")}"><span class="brand-mark" aria-hidden="true"><img src="{{{{root}}}}assets/profile/cat-avatar-popout.png" alt="" width="36" height="48" decoding="async" /></span><span>Heyang Chen</span></a>
      <nav class="site-nav" aria-label="{tr("Primary navigation", "主导航")}" {ids[0]}>
        {nav(current)}
      </nav>
      <div class="header-tools">
        {language_switch(path)}
        <button class="theme-toggle" type="button" aria-label="{tr("Dark mode", "深色模式")}" aria-pressed="false" title="{tr("Switch to dark mode", "切换至深色模式")}" {ids[1]}>{THEME_ICON}</button>
        <button class="nav-toggle" type="button" aria-label="{tr("Toggle navigation", "展开或收起导航")}" aria-expanded="false" {ids[2]}><span></span><span></span></button>
      </div>
    </header>
    <main id="main">
{main}
    </main>
    <footer class="blog-footer"><div class="blog-shell"><span>Heyang Chen</span><span><a href="{{{{page:blog/}}}}">{tr("Blog", "博客")}</a><a href="{{{{page:#about}}}}">{tr("About", "关于我")}</a><a href="{{{{page:#contact}}}}">{tr("Contact", "联系")}</a></span></div></footer>
    {'<div class="tip" id="tip" role="status"></div>' if bench else ""}
    {"    ".join(f'<script src="{{{{root}}}}assets/{j}.js?v={ASSET_V.get(j, V)}"></script>{chr(10)}' for j in js)}  </body>
</html>
'''
    write(PREFIX + path + "index.html", finish(re.sub(r"\n\s*\n+", "\n", out), root))


def write(path, text):
    f = OUT / path
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(text)


def redirect(old, new):
    """Keep bookmarks working on the static site and in local previews."""
    page_path, anchor = new.split("#")
    target = link("../" * (PREFIX + old).count("/"), page_path)
    write(PREFIX + old + "index.html", f'''<!doctype html>
<!-- Built by site-source/build.py. -->
<html lang="{LANG}">
  <head>
    <meta charset="utf-8" />
    <title>{tr("Article moved", "文章已迁移")} | Heyang Chen</title>
    <link rel="canonical" href="https://aioyouko.github.io/{PREFIX}{page_path}" />
    <script>location.replace("{target}" + location.search + (location.hash || "#{anchor}"))</script>
    <noscript><meta http-equiv="refresh" content="0; url={target}#{anchor}" /></noscript>
  </head>
  <body><a href="{target}#{anchor}">{tr("Continue to the article", "前往文章")}</a></body>
</html>
''')


def cover(item):
    """Use a full illustration on the page when the editor supplied a description."""
    if not item.get("alt"):
        return ""
    src = item.get("thumb", item["img"])
    return f'<img class="blog-cover" src="{{{{root}}}}{src}" width="640" height="360" alt="{html.escape(item["alt"])}" />'


# ---------- articles ----------
def reading_nav(sections):
    """Show the four numbered examples between the introduction and practical advice."""
    label = tr("Contents", "目录")
    intro = tr("Introduction", "引言")
    book = '<svg viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1c3-2 7-2 10-1V5q-5-2-10 1v14"/></svg>'
    database = '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/></svg>'
    items = [("main", intro, book)]
    for i, part in enumerate(sections, 1):
        items.append((part["id"], part["title"], database if part["id"] == "database" else f"{i:02}"))
    links = "\n    ".join(f'<a href="#{key}"><span aria-hidden="true">{icon}</span>{name}</a>' for key, name, icon in items)
    top = tr("Back to top", "回到顶部")
    return f'''<nav class="ra-nav" aria-label="{tr("On this page", "文章目录")}">
  <button type="button" class="ra-menu" aria-expanded="false" aria-controls="ra-links">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/></svg>
    <b>{label}</b><span>{intro}</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
  </button>
  <div id="ra-links">
    {links}
  </div>
  <a class="ra-top" href="#main" aria-label="{top}" title="{top}">
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="16" stroke="var(--line)"/>
      <circle cx="18" cy="18" r="16" pathLength="1" transform="rotate(-90 18 18)" stroke-dasharray="var(--progress, 0) 1"/>
      <path d="M18 24V12m-5 5 5-5 5 5"/>
    </svg>
  </a>
</nav>'''


def article(a):
    s = a["series"]
    bench, ws = "ids" in a or a.get("wrap") == "bench", a.get("wrap") == "ws"
    body = bench_links(a["body"], s) if bench else a["body"]
    i = s["list"].index(a)
    prev, nxt = (s["list"][i - 1] if i else None), (s["list"][i + 1] if i + 1 < len(s["list"]) else None)
    more = "".join(f'<a class="blog-next" href="{{{{page:{x["path"]}}}}}"><span>{w}</span><b>{x["title"]}</b></a>' for w, x in ((tr("Previous", "上一篇"), prev), (tr("Next", "下一篇"), nxt)) if x)
    jumps = contents = ""
    if a.get("reading_nav"):
        contents = "\n" + reading_nav(a["sections"])
    elif a.get("sections"):
        jumps = "".join(f'<a href="#{part["id"]}">{part["title"]}</a>' for part in a["sections"])
        jumps = f'<nav class="blog-links blog-jumps" aria-label="{tr("On this page", "文章目录")}">{jumps}</nav>'
    head = f'''<header class="blog-head">
  <p class="blog-crumb"><a href="{{{{page:blog/}}}}">{tr("Blog", "博客")}</a><span aria-hidden="true">/</span><a href="{{{{page:{s["id"]}/}}}}">{s["short"]}</a><span aria-hidden="true">/</span>{a["group"]}</p>
  <h1>{a["title"]}</h1>
  <p class="blog-dek">{a["dek"]}</p>
  <p class="blog-meta">{a["kind"]} · {a["min"]}{tr(" min read · Updated ", " 分钟 · ")}{a.get("updated", s["updated"])}</p>
  <p class="blog-keywords">{tags(a)}</p>
{cover(a)}{jumps}</header>{contents}
{f'<p class="blog-intro">{a["intro"]}</p>' if a.get("intro") else ""}'''
    foot = f'<nav class="blog-more" aria-label="{tr("More in this series", "本系列其他文章")}">{more}<a class="blog-all" href="{{{{page:{s["id"]}/}}}}">{s["overview"]}</a></nav>'
    if bench:
        main = f'<div class="shell blog-article">\n{head}\n{body}\n{foot}\n</div>'
        return page(a["title"], a["dek"], a["path"], "blog", main, ["bench", "cation", "blog", *a.get("css", [])], [tr("bench", "bench-zh"), *a.get("js", []), "cation"], bench=True, body_class="blog-bench")
    js = ["blog"]
    if "data-flex-demo" in body: js.append("mechanics")
    if "data-ductility-map" in body: js += ["research/ductility-map-data", "ductility-map"]
    if 'id="tc-cop-section"' in body: js += ["thermoelectric-model", "thermoelectric-lab"]
    if ws: js += ["lab-cat", "workspace"]
    js += ["te-materials", "te-theme", "cation"]
    if ws:
        attrs = f'class="page-view ws-page is-active" id="agent-workspace" data-gallery-url="{{{{page:agent-workspace/figure-gallery/}}}}" data-skills-url="{{{{page:agent-workspace/five-agent-skills/}}}}" data-console-url="{{{{page:agent-workspace/live-console/}}}}"'
        css, shell = ["styles", "te-dark", "site-theme", "workspace-colors", "workspace"], "page-shell ws-shell"
    else:
        attrs = f'class="page-view pt-page te-research is-active{" te-lab" if "te-lab" in a["wrap"] else ""}" id="{a["view"]}"'
        css, shell = PT_CSS, "page-shell"
    dialog = figure_dialog() if "data-te-figure" in body else ""
    main = f'<article {attrs}><div class="{shell} blog-article">\n{head}\n{body}\n{foot}\n</div></article>\n{dialog}'
    page(a["title"], a["dek"], a["path"], "blog", main, css + ["cation", "blog"], js, body_class="" if ws else "plastic-te-active")


PT_CSS = ["styles", "mechanics", "te-materials", "plastic-te", "ductility-map", "thermoelectric-lab", "te-system", "te-dark", "site-theme"]


def figure_dialog():
    return f'''<dialog class="te-figure-dialog" id="te-figure-dialog" aria-labelledby="te-figure-title" aria-describedby="te-figure-caption">
  <div class="te-dialog-header"><h3 id="te-figure-title">{tr("Research figure", "论文插图")}</h3><button class="te-dialog-close" type="button" aria-label="{tr("Close figure", "关闭插图")}" data-te-close autofocus>×</button></div>
  <img alt="" />
  <p id="te-figure-caption"></p>
  <a class="te-dialog-original" data-te-full-size target="_blank" rel="noopener">{tr("Open full-resolution figure", "查看高清原图")} ↗</a>
</dialog>'''


# ---------- overview pages ----------
KEY = {"plastic-te": [("97%", "tensile elongation of a cubic Ag<sub>2</sub>(S,Se,Te) alloy", "ductile-ag2ssete-thermoelectrics"), ("4.5 MPa m<sup>1/2</sup>", "fracture toughness of Ag<sub>2</sub>Se<sub>0.9</sub>Te<sub>0.1</sub>", "ag2se-fracture-toughness"),
                      ("1.1", "peak <i>zT</i> of Ag<sub>2</sub>Se<sub>0.9</sub>Te<sub>0.1</sub>, at 380 K", "ag2se-fracture-toughness"), ("30 μm", "roller-pressed foils, stable over 150 bends", "ductile-ag2ssete-thermoelectrics")],
       "figures-to-data": [("90", "figures with known measurements", "te-plotbench-design-and-results"), ("19,803", "points to recover", "te-plotbench-design-and-results"), ("18", "model versions from six providers", "te-plotbench-design-and-results"), ("69", "settings, each a model at one effort level", "te-plotbench-design-and-results")],
       "agent-workspace": [("14", "command-line tools", "live-console"), ("5", "agent skills", "five-agent-skills"), ("8", "worked cases", "eight-worked-cases"), ("102", "tests", "tests-and-reliability")]}


def thumbnail(a):
    dark = f' data-dark-src="{{{{root}}}}{a["dark_img"]}"' if a.get("dark_img") else ""
    return f'<img src="{{{{root}}}}{a["thumb"]}"{dark} width="640" height="360" alt="" loading="lazy" />'


def tags(a):
    """An article's keywords. Each one opens the blog page with the other articles that share it."""
    links = "".join(f'<a class="k-{k}" href="{{{{page:blog/#keyword-{k}}}}}">{KEYWORDS[k]}</a>' for k in a["keywords"])
    return f'<span class="blog-tags">{links}</span>'


PIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1.5h6l-.8 4.7 2.3 2.6v1.4H8.7V15h-1.4v-4.8H3.5V8.8l2.3-2.6z"/></svg>'


def row(a):
    """An article in a list: small image, title, keywords and summary. The title link covers the row."""
    pin = f'<span class="blog-pin">{PIN}{tr("Pinned", "置顶")}</span>' if a.get("pinned") else ""
    return (f'<li data-keywords="{" ".join(a["keywords"])}">{thumbnail(a)}<div>'
            f'<p class="blog-title"><a href="{{{{page:{a["path"]}}}}}">{a["title"]}</a>{pin}{tags(a)}</p>'
            f'<p>{a["dek"]} <span class="blog-meta">{a["min"]}{tr(" min", " 分钟")}</span></p></div></li>')


def topic(s, articles, level, more):
    """A section in the vertical list: its name on the left, its articles on the right."""
    return f'''<section class="blog-topic" id="{s["id"]}" aria-labelledby="{s["id"]}-h">
  <div class="blog-about"><a href="{{{{page:{s["id"]}/}}}}" tabindex="-1" aria-hidden="true"><img src="{{{{root}}}}{s.get("home_img", s["img"])}" width="640" height="360" alt="" /></a>
  <h{level} id="{s["id"]}-h" tabindex="-1">{s["short"]}</h{level}><p>{s["line"]}</p><p class="blog-links">{more}</p></div>
  <ol class="blog-rows">{"".join(row(a) for a in sorted(articles, key=lambda a: not a.get("pinned")))}</ol>
</section>'''


def report_links(details=False):
    items = [
        ("extractbench/", tr("Full report", "完整报告（英文）"),
         tr("Every section and chart of the benchmark on one page.", "查看全部评测结果和图表。")),
        ("extractbench/explorer/", tr("Curve Explorer", "曲线浏览器（英文）"),
         tr("Every curve each model returned, next to the measurements.", "逐条对比模型读数与实测曲线。"))
    ]
    links = []
    for path, title, text in items:
        content = f"<b>{title}</b><span>{text}</span>" if details else title
        links.append(f'<a href="{{{{page:{path}}}}}">{content}</a>')
    return "".join(links)


def chart():
    """Power factors one model returned, over the measurements (data from the report)."""
    hero, gold = BENCH["hero"][-1], BENCH["gold"][2]
    W, H, L, R, T, B = 640, 400, 46, 12, 34, 46
    x = lambda t: L + (t - 290) / 520 * (W - L - R)
    y = lambda v: H - B - v / 12 * (H - B - T)
    label = tr(f'Power factor against temperature. Hollow circles are the measurements; filled points are the values {hero["m"]} returned. {hero["ok"][2]} of {hero["n"]} returned points are right.',
               f'功率因子随温度的变化。空心圆为实测值，实心点为 {hero["m"]} 的读数，共 {hero["n"]} 个点，读对 {hero["ok"][2]} 个。')
    o = [f'<svg class="blog-chart" viewBox="0 0 {W} {H}" role="img" aria-label="{label}">']
    for v in range(0, 13, 3):
        o.append(f'<line class="g" x1="{L}" x2="{W - R}" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text x="{L - 8}" y="{y(v) + 4:.1f}" text-anchor="end">{v}</text>')
    for t in range(300, 801, 100):
        o.append(f'<text x="{x(t):.1f}" y="{H - B + 20}" text-anchor="middle">{t}</text>')
    o.append(f'<text class="k" x="8" y="16">{tr("Power factor", "功率因子")} (mW m⁻¹ K⁻²)</text><text class="k" x="{(L + W - R) / 2}" y="{H - 6}" text-anchor="middle">{tr("Temperature", "温度")} (K)</text>')
    for c in gold:
        o.append('<path class="m" d="' + "".join(("L" if i else "M") + f"{x(t):.1f} {y(v):.1f}" for i, (t, v) in enumerate(c)) + '"/>')
        o += [f'<circle class="m" cx="{x(t):.1f}" cy="{y(v):.1f}" r="4.6"/>' for t, v in c]
    pts = sorted((q for c in hero["c"][2] for q in c), key=lambda q: q[2] == 1)
    o += [f'<circle class="{"ok" if q[2] == 1 else "no"}" cx="{x(q[0]):.1f}" cy="{y(q[1]):.1f}" r="3.7"/>' for q in pts]
    k = '<svg viewBox="0 0 12 12" aria-hidden="true"><circle class="%s" cx="6" cy="6" r="4"/></svg>'
    return (f'<figure class="blog-plot blog-cover">{"".join(o)}</svg><figcaption><span class="key">{k % "m"}{tr("Measured", "实测值")}</span><span class="key">{k % "ok"}{tr("Returned, right", "读数正确")}</span><span class="key">{k % "no"}{tr("Returned, wrong", "读数错误")}</span>'
            f'<span>{hero["m"]}</span></figcaption></figure>')


def series(s):
    """The general page of a section: what it is about, part by part, with the articles of each part."""
    keys = "".join(f'<a href="{{{{page:{s["id"]}/{slug}/}}}}"><strong>{n}</strong><span>{s["keys"][i] if ZH else t}</span></a>' for i, (n, t, slug) in enumerate(KEY.get(s["id"], [])))
    keys = f'<div class="blog-keys">{keys}</div>' if keys else ""
    parts = []
    for g in s["groups"]:
        rows = "".join(row(a) for a in s["list"] if a["group"] == g["name"])
        parts.append(f'<section class="blog-part"><div><h2>{g["heading"]}</h2>{"".join(f"<p>{x}</p>" for x in g["text"])}</div><ol class="blog-rows">{rows}</ol></section>')
    tools = ""
    if s["report"]:
        tools = '<aside class="blog-tools">' + report_links(details=True) + '</aside>'
    if s["id"] == "agent-workspace":
        label = tr("TEDEX on GitHub", "TEDEX 源码")
        text = tr("The code, the demo data and all eight worked cases.", "在 GitHub 查看代码、数据和八个案例。")
        tools = f'<aside class="blog-tools"><a href="https://github.com/aioyouko/TEDEX" target="_blank" rel="noopener"><b>{label}</b><span>{text}</span></a></aside>'
    main = f'''<div class="blog-shell blog-series">
<header class="blog-head"><p class="blog-crumb"><a href="{{{{page:blog/}}}}">{tr("Blog", "博客")}</a><span aria-hidden="true">/</span>{s["short"]}</p><h1>{s["head"]}</h1><p class="blog-dek">{s["lede"]}</p>
<p class="blog-meta">{tr("Overview", "专题概览")} · {len(s["list"])}{tr(" articles · Updated ", " 篇文章 · ")}{s["updated"]}</p>{chart() if s["img"] == "chart" else cover(s)}</header>
<p class="blog-intro">{s["intro"]}</p>
{keys}
{"".join(parts)}
{tools}
</div>'''
    page(s["head"], s["summary"], s["id"] + "/", "blog", main, ["styles", "te-dark", "site-theme", "cation", "blog"], ["blog", "te-theme", "cation"])


# ---------- blog page and homepage ----------
def blog():
    """The blog page: the four sections one below the other, with a keyword filter above them."""
    navhtml = blocks = ""
    for s in SERIES:
        count = len(s["list"])
        navhtml += f'<a href="#{s["id"]}"><strong>{s["short"]}</strong><em>{count}{tr(" articles", " 篇")}</em></a>'
        more = f'<a href="{{{{page:{s["id"]}/}}}}">{tr("Overview", "专题概览")}</a>' + (report_links() if s["report"] else "")
        blocks += topic(s, s["list"], 2, more)
    chips = f'<a id="keyword-all" href="#keyword-all" aria-current="true">{tr("All", "全部")} <span>{len(ARTICLES)}</span></a>'
    for k, name in KEYWORDS.items():
        chips += f'<a class="k-{k}" id="keyword-{k}" href="#keyword-{k}">{name} <span>{sum(k in a["keywords"] for a in ARTICLES)}</span></a>'
    main = f'''<div class="blog-shell blog-index">
<header class="blog-head"><h1>{tr("Blog", "博客")}</h1><p class="blog-dek">{tr("Papers, reading notes and projects, on thermoelectric materials and on reading scientific figures with AI.", "论文、读书笔记和项目，关于热电材料，也关于用 AI 读图表。")}</p></header>
<nav class="blog-nav" aria-label="{tr("Sections", "专题目录")}">{navhtml}</nav>
<div class="blog-block">
<header class="blog-filter"><nav class="blog-tags" aria-label="{tr("Keywords", "关键词")}">{chips}</nav></header>
{blocks}
</div>
</div>'''
    desc = tr("Articles by Heyang Chen: research notes, database construction with MLLMs, the Agent TE Workspace, and thermoelectric materials.",
              "Heyang Chen 的研究博客，涵盖研究随笔、用大模型构建数据库、热电智能体工作区和热电材料。")
    page(tr("Blog", "博客"), desc, "blog/", "blog", main, ["styles", "te-dark", "site-theme", "cation", "blog"], ["blog", "te-theme", "cation"])


def home():
    """The homepage shows each section once, with a few of its articles."""
    PICK = {"research-notes": ["where-mllms-struggle-with-scientific-plots", "ductile-silver-chalcogenide-timeline", "thermoelectric-cooling-for-chips"],
            "plastic-te": ["ductile-ag2ssete-thermoelectrics", "ag2se-fracture-toughness", "ductility-map-of-semiconductors"],
            "figures-to-data": ["where-mllms-struggle-with-scientific-plots", "building-a-materials-database-with-mllms", "te-plotbench-design-and-results"],
            "agent-workspace": ["live-console", "five-agent-skills", "eight-worked-cases"]}
    sections = "".join(topic(s, [a for a in s["list"] if a["slug"] in PICK[s["id"]]], 3,
                             f'<a href="{{{{page:blog/#{s["id"]}}}}}">{tr("All ", "全部 ")}{len(s["list"])}{tr(" articles", " 篇文章")}</a>') for s in SERIES)
    t = (tr(SRC, ZH_SRC) / "home.html").read_text()
    t = t.replace("{{alternates}}", language_links("")).replace("{{language}}", language_switch(""))
    for a, b in (("{{sections}}", sections), ("{{v}}", V), ("{{count}}", str(len(ARTICLES)))):
        t = t.replace(a, b)
    write(PREFIX + "index.html", finish(t, tr("", "../")))


# ---------- TE-PlotBench css and js, taken from the report ----------
def chart_copy(script, name):
    """Translate literal labels in one of the report's two scripts in a single pass."""
    labels = json.loads((ZH_SRC / name).read_text())
    pattern = "|".join(map(re.escape, sorted(labels, key=len, reverse=True)))
    seen = set()
    def lookup(match):
        key = match.group()
        seen.add(key)
        return labels[key]
    result = re.sub(pattern, lookup, script)
    if seen != labels.keys():
        raise ValueError(f"Review changed chart labels in {name}: {labels.keys() - seen}")
    return result


def chinese_bench(js):
    """Localize the author's annotations, preserving prompts, model replies and data."""
    traces = json.loads((ZH_SRC / "traces.json").read_text())
    start = js.index("const D=") + len("const D=")
    data, end = json.JSONDecoder().raw_decode(js, start)
    for case in data["tr"]:
        for field in ("title", "fig", "lead", "why", "wl", "note"):
            if case.get(field):
                case[field] = traces[case[field]]
        for step in case["s"]:
            step[2] = traces[step[2]]
        for sample in case.get("names", []):
            sample[0] = traces[sample[0]]
    details = js.index("(function(){", end)
    return (js[:start] + json.dumps(data, ensure_ascii=False, separators=(",", ":"))
            + chart_copy(js[end:details], "bench.json")
            + chart_copy(js[details:], "bench-details.json"))


def bench_assets():
    css = re.search(r"<style>(.*?)</style>", report, re.S).group(1)
    # Reuse Bench's Catppuccin palettes without loading its page layout. The
    # workspace uses body.te-dark for both the system theme and manual toggle.
    latte, macchiato = re.findall(r':root(?:\[data-theme="dark"\])?\s*\{(\s*--ctp-base:[^{}]+)\}', css)
    write("assets/workspace-colors.css",
          "/* Built by site-source/build.py from extractbench/index.html. */\n"
          f".ws-page {{{latte}}}\nbody.te-dark .ws-page {{{macchiato}}}\n")
    js = "\n".join(re.findall(r"<script>(.*?)</script>", report[report.index("</footer>"):], re.S))
    # The charts look up elements from the whole report. An article holds only a part of it, so
    # missing ones come from an empty, detached copy of the report's tags and draw nothing.
    main = report[report.index('<main id="main">'):report.index("</main>") + 7] + '<div id="tip"></div>'
    main = re.sub(r"<svg\b.*?</svg>|<!--.*?-->", "", main, flags=re.S)
    bones = "".join(re.sub(r' (?:src|srcset|style|alt|aria-label|title|loading|width|height)="[^"]*"', "", t) for t in re.findall(r"<[^>]+>", main))
    # assets/reading-article.js draws with the same helpers and the same model list.
    js = js.replace("\n})();", "\nwindow.BENCH={$,D,S,H,lin,mark,keyItem,width,rich,showTip,hideTip,reg};\n})();", 1)
    js = js.replace("document.getElementById(", "byId(").replace("document.querySelector(", "one(")
    js = ("/* Built by site-source/build.py from extractbench/index.html. */\n"
          "const bones = document.createElement('template'); bones.innerHTML = " + json.dumps(bones) + ";\n"
          "const byId = (id) => document.getElementById(id) || bones.content.getElementById(id);\n"
          "const one = (q) => document.querySelector(q) || bones.content.querySelector(q);\n" + js)
    write("assets/bench.css", "/* Built by site-source/build.py from extractbench/index.html. */" + css)
    write("assets/bench.js", js)
    write("assets/bench-zh.js", chinese_bench(js))


def drawing_themes():
    """Write a light and a dark copy of each drawing, for pages whose theme differs from the system's."""
    for kind in ("covers", "diagrams", "studies"):
        for f in sorted((REPO / "assets/flat" / kind).glob("*.svg")):
            svg = f.read_text()
            for theme, palette in (("light", ""), ("dark", r"\1")):
                fixed, n = re.subn(r"@media \(prefers-color-scheme:dark\)\{(:root\{[^{}]*\})\}", palette, svg)
                assert n == 1, f
                write(f"assets/flat/{theme}/{kind}/{f.name}", fixed)


if PREVIEW:
    OUT.mkdir(parents=True, exist_ok=True)
    shutil.copytree(REPO / "assets", OUT / "assets", dirs_exist_ok=True)
    shutil.copy(REPO / "favicon.ico", OUT)
bench_assets()
drawing_themes()
for LANG in ("en", "zh-CN"):
    ZH = LANG == "zh-CN"
    PREFIX = tr("", "zh/")
    REDIRECTS = {}
    KEYWORDS = json.loads((tr(SRC, ZH_SRC) / "site.json").read_text())["keywords"]
    SERIES = load_series()
    ARTICLES = [a for s in SERIES for a in s["list"] if not a.get("listed")]
    for old, new in REDIRECTS.items():
        redirect(old, new)
    for a in ARTICLES:
        article(a)
        for img in (a["thumb"], a.get("dark_img")):
            if img and not (REPO / img.split("?")[0]).exists():
                print("missing image:", img)
    for s in SERIES:
        series(s)
    blog()
    home()
    print(LANG, len(ARTICLES), "articles,", len(SERIES), "overview pages, blog and homepage written to", OUT / PREFIX)
