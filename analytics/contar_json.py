import json
from pathlib import Path

METADATA = Path(__file__).resolve().parent / "metadata.json"

with open(METADATA, "r", encoding="utf8") as f:
    metadata = json.load(f)

ids = [img["id"] for img in metadata]

print("Total:", len(ids))
print("Únicos:", len(set(ids)))
