from pathlib import Path
import json
import logging
import numpy as np
from tqdm import tqdm

from anyloc_engine import AnyLocEngine
from config import DATABASE_DIR

# ---------------------------------------------

IMAGE_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png"
}

# ---------------------------------------------


def get_images(directory):

    images = []

    for ext in IMAGE_EXTENSIONS:
        images.extend(directory.rglob(f"*{ext}"))

    images.sort()

    return images


# ---------------------------------------------


def main():

    logging.basicConfig(level=logging.INFO)

    image_dir = DATABASE_DIR / "images"

    if not image_dir.exists():
        raise FileNotFoundError(
            f"No existe la carpeta:\n{image_dir}"
        )

    images = get_images(image_dir)

    if len(images) == 0:
        raise RuntimeError(
            "No se han encontrado imágenes."
        )

    print(f"\nSe han encontrado {len(images)} imágenes.\n")

    engine = AnyLocEngine()

    descriptors = []
    image_paths = []

    for image in tqdm(images):

        try:

            descriptor = engine.generate(image)

            descriptors.append(descriptor.astype(np.float32))

            image_paths.append(
                str(
                    image.relative_to(DATABASE_DIR)
                )
            )

        except Exception as e:

            print(f"\nError con {image.name}")

            print(e)

    descriptors = np.stack(descriptors)

    np.save(
        DATABASE_DIR / "descriptors.npy",
        descriptors
    )

    with open(
        DATABASE_DIR / "image_paths.json",
        "w",
        encoding="utf8"
    ) as f:

        json.dump(
            image_paths,
            f,
            indent=4,
            ensure_ascii=False
        )

    print("\n====================================")
    print("Base de datos creada correctamente")
    print(f"Imágenes: {len(image_paths)}")
    print(f"Descriptor shape: {descriptors.shape}")
    print("====================================")


# ---------------------------------------------

if __name__ == "__main__":
    main()
