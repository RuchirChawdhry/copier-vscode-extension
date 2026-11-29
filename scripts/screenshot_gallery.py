"""Validate and publish the manually captured WinApp gallery."""
import argparse
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GALLERY = ROOT / "screenshots"
PNG = bytes.fromhex("89504e470d0a1a0a")


def inventory():
    return json.loads((GALLERY / "gallery.json").read_text(encoding="utf-8"))


def validate(root, paths, *, complete=True):
    report = json.loads((root / "capture-report.json").read_text(encoding="utf-8"))
    names = [entry["name"] for entry in report]
    if not names or len(names) != len(set(names)) or not set(names) <= set(paths):
        raise ValueError("Capture report does not match screenshot inventory")
    if complete and set(names) != set(paths):
        raise ValueError("Capture report is incomplete")
    for entry in report:
        image = root / paths[entry["name"]]
        if not entry["ok"] or not image.is_file():
            raise ValueError(f"Missing or failed screenshot: {image}")
        with image.open("rb") as stream:
            if stream.read(8) != PNG:
                raise ValueError(f"Invalid PNG: {image}")
    return report


def publish(source, destination):
    paths = inventory()
    flat = {name: name + ".png" for name in paths}
    validate(source, flat)
    for name, path in paths.items():
        target = destination / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source / flat[name], target)
    shutil.copyfile(source / "capture-report.json", destination / "capture-report.json")
    validate(destination, paths)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--publish", type=Path, metavar="ARTIFACT_DIR")
    args = parser.parse_args()
    if args.publish:
        publish(args.publish, GALLERY)
    else:
        report = validate(GALLERY, inventory(), complete=False)
        print(f"Verified {len(report)} previously captured WinApp screenshots")
        return
    print(f"Published {len(inventory())} WinApp screenshots")


if __name__ == "__main__":
    main()
