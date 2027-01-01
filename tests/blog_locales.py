"""Check the generated bilingual site in a throwaway directory using only Python."""
import json
import re
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

REPO = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.ids = set()
        self.links = []
        self.lang = self.switch = None
        self.feed(file.read_text())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs["lang"]
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if attrs.get("class") == "language-switch":
            self.switch = attrs["href"]
        for key in ("href", "src", "data-dark-src", "data-te-figure", "data-console-url", "data-gallery-url", "data-skills-url"):
            if attrs.get(key):
                self.links.append(attrs[key])


def check(root):
    # Replay inputs are loaded by JavaScript, so the HTML link check misses them.
    for script in ("bench.js", "bench-zh.js"):
        js = (root / "assets" / script).read_text()
        data, _ = json.JSONDecoder().raw_decode(js, js.index("const D=") + len("const D="))
        for case in data["tr"]:
            image = root / "assets/bench" / (case["image"] + ".png")
            assert image.is_file(), (case["id"], image)
    # te-illustrations.js picks these copies when the page and system themes differ.
    for drawing in (root / "assets/flat").glob("[cds]*/*.svg"):
        if drawing.parent.name in ("covers", "diagrams", "studies"):
            for theme in ("light", "dark"):
                copy = root / "assets/flat" / theme / drawing.parent.name / drawing.name
                assert "prefers-color-scheme" not in copy.read_text(), copy
    pages = {f: Page(f) for f in root.rglob("index.html") if "assets" not in f.relative_to(root).parts}
    series = json.loads((REPO / "site-source/site.json").read_text())["series"]
    routes = ["", "blog/"]
    for s in series:
        routes.append(s["id"] + "/")
        for group in s["groups"]:
            routes.extend(a.get("path", f'{s["id"]}/{a["slug"]}/') for a in group["articles"] if "ref" not in a)
    for route in routes:
        en = root / route / "index.html"
        zh = root / "zh" / route / "index.html"
        for src, dest, lang in [(en, zh, "en"), (zh, en, "zh-CN")]:
            page = pages[src]
            assert page.lang == lang and page.switch, src
            assert (src.parent / page.switch).resolve() == dest, src
            assert not re.search(r"\{\{(page:|view:|root|language|alternates)", src.read_text()), src
            for url in page.links:
                ref = urlsplit(url)
                if ref.scheme or ref.netloc:
                    continue
                target = (src.parent / ref.path).resolve() if ref.path else src
                assert target.is_file(), (src, url)
                if target in pages and url != page.switch:
                    assert pages[target].lang == lang, (src, url)
                    if ref.fragment:
                        assert ref.fragment in pages[target].ids, (src, url)
        assert pages[en].ids == pages[zh].ids, (route, pages[en].ids ^ pages[zh].ids)
    print(f"Checked {len(routes)} bilingual page pairs.")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        subprocess.run([sys.executable, str(REPO / "site-source/build.py"), "--out", folder], check=True)
        check(Path(folder).resolve())
