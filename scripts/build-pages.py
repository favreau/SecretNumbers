"""Build GitHub Pages from every application directory containing index.html."""
from pathlib import Path
import hashlib
import re
import shutil

root = Path(__file__).resolve().parents[1]
site = root / "site"
if site.exists():
    shutil.rmtree(site)
site.mkdir()
theme = (root / "theme.css").read_text(encoding="utf-8")
link = re.compile(r'<link\b[^>]*href=["\'](?:\.\./|\./)?theme\.css["\'][^>]*>', re.I)


def add_theme(path):
    html = path.read_text(encoding="utf-8")
    html = link.sub("", html)
    html = re.sub(r"</head\s*>", lambda _: "<style id=\"secret-numbers-theme\">\n" + theme + "\n</style>\n</head>", html, count=1, flags=re.I)
    path.write_text(html, encoding="utf-8")
    # Déclenche la mise à jour des applications installées quand le thème change.
    worker = path.parent / "sw.js"
    if worker.is_file():
        version = hashlib.sha256(html.encode("utf-8")).hexdigest()[:16]
        with worker.open("a", encoding="utf-8") as file:
            file.write(f"\n/* Page version {version} */\n")


shutil.copy2(root / "index.html", site / "index.html")
add_theme(site / "index.html")
ignore = shutil.ignore_patterns(".*", "__pycache__", "node_modules")
for folder in root.iterdir():
    if folder.is_dir() and not folder.name.startswith(".") and folder != site and (folder / "index.html").is_file():
        target = site / folder.name
        shutil.copytree(folder, target, ignore=ignore)
        add_theme(target / "index.html")
if (root / "previews").is_dir():
    shutil.copytree(root / "previews", site / "previews", ignore=ignore)
