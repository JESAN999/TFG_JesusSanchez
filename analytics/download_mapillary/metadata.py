import json
import os

def save_metadata(images, json_file):
    existing = []

    if os.path.exists(json_file):
        with open(json_file, "r", encoding="utf8") as f:
            existing = json.load(f)

    for img in images:
        existing.append({
            "id": img["id"],
            "lat": img["lat"],
            "lon": img["lon"],
            "captured_at": img["captured_at"],
            "sequence": img["sequence"],
            "filename": f"{img['id']}.jpg"
        })

    with open(json_file, "w", encoding="utf8") as f:
        json.dump(existing, f, ensure_ascii=False, indent=2)