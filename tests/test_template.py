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

@pytest.mark.parametrize("enabled", [True, False])
@pytest.mark.parametrize("preset", ["minimal", "native", "visual", "developer", "full"])
def test_context_menu_generation(tmp_path, preset, enabled):
    run_copy(str(ROOT), tmp_path, data={"preset": preset, "context_menus": enabled}, defaults=True, vcs_ref="HEAD")
    contributes = json.loads((tmp_path / "package.json").read_text())["contributes"]
    commands = {entry["command"] for entry in contributes["commands"]}
    menus = contributes.get("menus", {})
    submenus = {entry["id"] for entry in contributes.get("submenus", [])}
    assert (tmp_path / "src" / "commands" / "context.ts").is_file() == enabled
    assert (tmp_path / "src" / "commands").is_dir() == (enabled or preset != "minimal")
    assert ("example-extension.context.inspect" in commands) == enabled
    assert ("explorer/context" in menus) == enabled
    for name, entries in menus.items():
        for entry in entries:
            if "command" in entry:
                assert entry["command"] in commands
            if "alt" in entry:
                assert entry["alt"] in commands
            if "submenu" in entry:
                assert entry["submenu"] in submenus
    assert ("webview/context" in menus) == (enabled and preset in ("visual", "full"))
    assert ("terminal/context" in menus) == (enabled and preset in ("developer", "full"))
    assert ("view/item/context" in menus) == (enabled and preset != "minimal")
    assert ("notebook/cell/title" in menus) == (enabled and preset == "full")
    assert ("testing/item/context" in menus) == (enabled and preset in ("developer", "full"))
    if not enabled:
        assert not any(".context." in command for command in commands)
        assert not submenus

@pytest.mark.parametrize("preset", ["minimal", "native", "visual", "developer", "full"])
@pytest.mark.parametrize("enabled", [True, False])
def test_native_interaction_generation(tmp_path, preset, enabled):
    run_copy(str(ROOT), tmp_path, data={"preset":preset,"native_ui":enabled}, defaults=True, vcs_ref="HEAD")
    contributes = json.loads((tmp_path / "package.json").read_text())["contributes"]
    commands = {entry["command"] for entry in contributes["commands"]}
    assert (tmp_path / "src" / "views" / "workspace.ts").is_file() == enabled
    assert (tmp_path / "src" / "commands" / "quick-input.ts").is_file() == enabled
    assert (tmp_path / "resources" / "marker.svg").is_file() == enabled
    assert ("example-extension.pickMultiple" in commands) == enabled
    assert ("example-extension.decorateEditor" in commands) == enabled
    assert ("secondarySidebar" in contributes.get("viewsContainers", {})) == enabled
    assert ("viewsWelcome" in contributes) == enabled
    assert ("colors" in contributes) == enabled

@pytest.mark.parametrize("preset", ["minimal", "native", "visual", "developer", "full"])
@pytest.mark.parametrize("enabled", [True, False])
def test_status_bar_generation(tmp_path, preset, enabled):
    run_copy(str(ROOT), tmp_path, data={"preset":preset,"status_bar":enabled}, defaults=True, vcs_ref="HEAD")
    manifest = json.loads((tmp_path / "package.json").read_text())["contributes"]
    commands = {entry["command"] for entry in manifest["commands"]}
    settings = manifest["configuration"]["properties"]
    assert (tmp_path / "src/views/statusbar").is_dir() == enabled
    assert (tmp_path / "src/commands/statusbar.ts").is_file() == enabled
    assert ("example-extension.statusBar.launcher" in commands) == enabled
    assert ("example-extension.statusBar.enabled" in settings) == enabled
    assert (tmp_path / "src/notebooks/statusbar.ts").is_file() == (enabled and preset == "full")
    assert (tmp_path / "src/views/statusbar/activity.ts").is_file() == (enabled and preset in ("developer","full"))
    if not enabled:
        assert not any(".statusBar." in command for command in commands)
        assert not any(".statusBar." in key for key in settings)
    if preset == "minimal":
        assert (tmp_path / "src/views").is_dir() == enabled
        assert not (tmp_path / "src/native.ts").exists()
