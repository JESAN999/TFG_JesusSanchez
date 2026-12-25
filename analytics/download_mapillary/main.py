from api import MapillaryAPI

from filters import filter_by_distance

from downloader import download_images

from metadata import save_metadata

from utils import create_directories, remove_duplicates

from config import (
    BOUNDING_BOXES,
    IMAGE_SIZE,
    IMAGES_FOLDER,
    METADATA_FILE,
    MIN_DISTANCE_METERS
)

from api import recursive_search


def main():

    create_directories()

    api = MapillaryAPI()

    all_images = []

    for bbox in BOUNDING_BOXES:

        print(f"Descargando zona: {bbox['name']}")

        images = recursive_search(api, bbox)

        parsed = []

        for img in images:

            lon, lat = img["geometry"]["coordinates"]

            parsed.append({

                "id": img["id"],

                "lat": lat,

                "lon": lon,

                "captured_at": img.get("captured_at"),

                "sequence": img.get("sequence"),

                "thumb_url": img[f"thumb_{IMAGE_SIZE}_url"]

            })

        parsed = filter_by_distance(
            parsed,
            MIN_DISTANCE_METERS
        )

        all_images.extend(parsed)

    all_images = remove_duplicates(all_images)


    print(f"Imágenes únicas: {len(all_images)}")

    all_images.sort(
        key=lambda x: (
            x["sequence"],
            x["captured_at"]
        )
    )

    save_metadata(
        all_images,
        METADATA_FILE
    )

    download_images(
        all_images,
        IMAGES_FOLDER
    )


if __name__ == "__main__":

    main()
