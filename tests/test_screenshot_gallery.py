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
    gallery.validate(gallery.GALLERY, paths)
    assert {p.relative_to(gallery.GALLERY).as_posix() for p in gallery.GALLERY.rglob("*.png")} == set(paths.values())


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
