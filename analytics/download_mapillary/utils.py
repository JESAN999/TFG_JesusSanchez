from pathlib import Path

from config import IMAGES_FOLDER


def create_directories():
    IMAGES_FOLDER.mkdir(parents=True, exist_ok=True)


def remove_duplicates(images):

    unique = {}

    for img in images:
        unique[img["id"]] = img

    return list(unique.values())


def image_exists(folder, image_id):
    return (Path(folder) / f"{image_id}.jpg").exists()
