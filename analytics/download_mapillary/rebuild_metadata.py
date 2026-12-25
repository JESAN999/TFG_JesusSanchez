import json
from pathlib import Path

from api import MapillaryAPI

ROOT = Path(__file__).resolve().parent.parent

IMAGE_PATHS = ROOT / "database" / "image_paths.json"

OUTPUT = ROOT / "metadata.json"


def main():

    api = MapillaryAPI()

    with open(IMAGE_PATHS, "r", encoding="utf8") as f:
        image_paths = json.load(f)

    metadata = []

    total = len(image_paths)

    for index, image_path in enumerate(image_paths, start=1):

        image_id = Path(image_path).stem

        print(f"[{index}/{total}] {image_id}")

        image = api.get_image_by_id(image_id)

        if image is None:
            continue

        lon, lat = image["geometry"]["coordinates"]

        metadata.append({

            "id": image["id"],

            "lat": lat,

            "lon": lon,

            "captured_at": image.get("captured_at"),

            "sequence": image.get("sequence"),

            "filename": f"{image['id']}.jpg"

        })

    with open(OUTPUT, "w", encoding="utf8") as f:

        json.dump(
            metadata,
            f,
            indent=4,
            ensure_ascii=False
        )

    print()
    print("===================================")
    print(f"Metadata reconstruido: {len(metadata)} imágenes")
    print("===================================")


if __name__ == "__main__":

    main()