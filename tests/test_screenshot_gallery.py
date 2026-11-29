import importlib.util
import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("screenshot_gallery", ROOT / "scripts/screenshot_gallery.py")
gallery = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gallery)


def test_screenshot_inventory():
    source = (ROOT / "template/tests/integration/screenshots.ts.jinja").read_text(encoding="utf-8")
    scenes = re.findall(r'scene\("([^"]+)"', source)
    paths = gallery.inventory()
    assert len(scenes) == len(paths)
    assert set(scenes) == set(paths)
    assert len(set(paths.values())) == len(paths)
    assert all(Path(path).parent != Path(".") for path in paths.values())
    report = gallery.validate(gallery.GALLERY, paths, complete=False)
    assert {p.relative_to(gallery.GALLERY).as_posix() for p in gallery.GALLERY.rglob("*.png")} == {paths[entry["name"]] for entry in report}


def test_publish_gallery(tmp_path):
    import json
    source, target = tmp_path / "source", tmp_path / "target"
    source.mkdir()
    paths = gallery.inventory()
    for name in paths:
        (source / (name + ".png")).write_bytes(gallery.PNG)
    report = [{"name": name, "ok": True} for name in paths]
    (source / "capture-report.json").write_text(json.dumps(report), encoding="utf-8")
    gallery.publish(source, target)
    assert gallery.validate(target, paths) == report
    (source / (next(iter(paths)) + ".png")).unlink()
    with pytest.raises(ValueError):
        gallery.publish(source, target)

def test_ci_policy():
    capture = (ROOT / ".github/workflows/screenshots.yml").read_text(encoding="utf-8")
    assert capture.split("on:\n", 1)[1].split("permissions:", 1)[0].strip() == "workflow_dispatch:"
    assert "runner: windows-latest" in capture
    for path in (".github/workflows/ci.yml", ".github/workflows/release.yml", "template/.github/workflows/ci.yml"):
        workflow = (ROOT / path).read_text(encoding="utf-8")
        assert "windows-latest" not in workflow
        assert "runner: ubuntu-latest" in workflow
    capture_script = (ROOT / "template/scripts/capture.ps1").read_text(encoding="utf-8")
    assert "winapp ui screenshot -w $window.MainWindowHandle --capture-screen" in capture_script


def test_archived_gallery_can_precede_new_scenarios(tmp_path):
    import json
    (tmp_path / "capture-report.json").write_text(json.dumps([{"name": "old", "ok": True}]), encoding="utf-8")
    (tmp_path / "old.png").write_bytes(gallery.PNG)
    paths = {"old": "old.png", "new": "new.png"}
    assert len(gallery.validate(tmp_path, paths, complete=False)) == 1
    with pytest.raises(ValueError):
        gallery.validate(tmp_path, paths)
