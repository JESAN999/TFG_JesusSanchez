"""
Descarga las imágenes del conjunto de datos original del proyecto.

Lee los identificadores de analytics/metadata.json y guarda las fotos que
falten en analytics/database/images. Se puede interrumpir y relanzar.

Uso:
    python download_dataset.py             # todas las imágenes
    python download_dataset.py --limite 20 # solo las 20 primeras
"""
import argparse
import json

import requests
from tqdm import tqdm

from api import MapillaryAPI
from config import IMAGES_FOLDER, METADATA_FILE
from utils import create_directories, image_exists


def main():

    parser = argparse.ArgumentParser(
        description="Descarga las imágenes de metadata.json"
    )
    parser.add_argument("--limite", type=int, default=None)
    args = parser.parse_args()

    api = MapillaryAPI()
    create_directories()

    with open(METADATA_FILE, "r", encoding="utf8") as f:
        ids = [image["id"] for image in json.load(f)]

    pendientes = [
        image_id
        for image_id in ids[:args.limite]
        if not image_exists(IMAGES_FOLDER, image_id)
    ]

    fallidas = []

    for image_id in tqdm(pendientes):

        try:
            url = api.get_thumb_url(image_id)

            if url is None:
                fallidas.append(image_id)
                continue

            response = requests.get(url, timeout=30)
            response.raise_for_status()

            (IMAGES_FOLDER / f"{image_id}.jpg").write_bytes(response.content)

        except requests.RequestException:
            fallidas.append(image_id)

    print(f"Descargadas: {len(pendientes) - len(fallidas)}")

    if fallidas:
        print(f"No disponibles o con error: {len(fallidas)}")
        print("\n".join(fallidas))


if __name__ == "__main__":
    main()
