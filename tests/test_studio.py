import os, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT)); os.environ.pop("VERCEL", None)
from fastapi.testclient import TestClient
import app as appmod
c = TestClient(appmod.app)

def test_assets_served():
    for p in ["/welcome.html", "/studio.css", "/hand3d.js", "/vendor/three.module.min.js"]:
        assert c.get(p).status_code == 200, p
    assert "/studio.css" in c.get("/").text

def test_landing_loads_nothing_external_and_is_honest():
    t = (ROOT / "public/welcome.html").read_text(encoding="utf-8")
    assert not re.search(r'(src|href)="https?://(?!github\.com/Muqtasid-Khan)', t)   # no CDNs, fonts or trackers
    assert "Not yet" in t and "Hand tracking runs on your device" in t

def test_3d_view_uses_only_vendored_three_and_live_landmarks():
    j = (ROOT / "public/hand3d.js").read_text(encoding="utf-8")
    assert '"/vendor/three.module.min.js"' in j and "http" not in j.replace("// ", "")
    assert "export function update(p" in j            # driven by landmarks, no canned gesture data

def test_first_visit_goes_to_landing_but_deep_links_do_not():
    h = c.get("/").text
    assert 'location.replace("/welcome.html")' in h and "!location.search" in h   # only a bare '/' redirects
    w = (ROOT / "public/welcome.html").read_text(encoding="utf-8")
    assert 'href="/?solo=1"' in w and 'href="/?app=1"' in w
    assert c.get("/vendor/fonts/space-grotesk-latin-700-normal.woff2").status_code == 200
