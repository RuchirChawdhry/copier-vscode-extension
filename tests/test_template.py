import json
import subprocess
from pathlib import Path

import pytest
from copier import run_copy

ROOT = Path(__file__).resolve().parents[1]

@pytest.mark.parametrize("preset", ["minimal", "native", "visual", "developer", "full"])
def test_render(tmp_path, preset):
    run_copy(str(ROOT), tmp_path, data={"preset": preset}, defaults=True, vcs_ref="HEAD")
    pkg = json.loads((tmp_path / "package.json").read_text())
    assert pkg["name"] == "example-extension"
    assert (tmp_path / "src/extension.ts").is_file()
    assert (tmp_path / ".copier-answers.yml").is_file()
    assert (tmp_path / "src/dashboard.ts").exists() == (preset in ("visual", "full"))
    assert (tmp_path / "src/native.ts").exists() == (preset != "minimal")
    assert not list(tmp_path.rglob("*.jinja"))

def test_independent_features(tmp_path):
    run_copy(str(ROOT), tmp_path, data={"preset": "minimal", "notebook": True, "custom_editor": True}, defaults=True, vcs_ref="HEAD")
    pkg = json.loads((tmp_path / "package.json").read_text())
    assert "notebooks" in pkg["contributes"]
    assert "customEditors" in pkg["contributes"]
    assert "svelte" not in pkg["devDependencies"]

def test_recopy_preserves_unrelated_file(tmp_path):
    run_copy(str(ROOT), tmp_path, defaults=True, vcs_ref="HEAD")
    user_file = tmp_path / "user.txt"
    user_file.write_text("keep")
    run_copy(str(ROOT), tmp_path, defaults=True, vcs_ref="HEAD", overwrite=True)
    assert user_file.read_text() == "keep"

@pytest.mark.parametrize("preset", ["native", "visual", "developer", "full"])
def test_view_containers(tmp_path, preset):
    run_copy(str(ROOT), tmp_path, data={"preset": preset}, defaults=True, vcs_ref="HEAD")
    pkg = json.loads((tmp_path / "package.json").read_text())
    contributes = pkg["contributes"]
    for containers in contributes["viewsContainers"].values():
        for container in containers:
            assert all(c.isalnum() or c in "_-" for c in container["id"])
            assert container["id"] in contributes["views"]
