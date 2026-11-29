import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WIKI = "https://github.com/RuchirChawdhry/copier-vscode-extension/wiki/"
PAGES = {"Home", "Capability-recipes", "Context-menus", "Native-UI", "Status-Bar"}


def test_wiki_navigation():
    available = {page.stem for page in (ROOT / "wiki").glob("*.md")}
    for source in [ROOT / "README.md", *(ROOT / "wiki").glob("*.md")]:
        targets = set(re.findall(re.escape(WIKI) + r"([A-Za-z0-9_-]+)", source.read_text(encoding="utf-8")))
        assert targets <= available, (source, targets - available)
    sidebar = (ROOT / "wiki/_Sidebar.md").read_text(encoding="utf-8")
    assert PAGES <= set(re.findall(re.escape(WIKI) + r"([A-Za-z0-9_-]+)", sidebar))
    home = (ROOT / "wiki/Home.md").read_text(encoding="utf-8")
    for page in PAGES - {"Home"}:
        assert WIKI + page in home


def test_website_navigation():
    config = (ROOT / "website/astro.config.mjs").read_text(encoding="utf-8")
    docs = ROOT / "website/src/content/docs"
    for slug in ("recipes", "context-menus", "native-ui", "status-bar"):
        assert (docs / (slug + ".md")).is_file()
        assert 'link:"/' + slug + '/"' in config
    assert WIKI + "Home" in config
    assert WIKI + "Home" in (ROOT / "README.md").read_text(encoding="utf-8")
