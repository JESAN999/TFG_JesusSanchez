from pathlib import Path
import json

import faiss
import numpy as np

from config import (
    ROOT_DIR,
    DATABASE_DIR,
    FAISS_DIR
)

# ---------------------------------------------------------
# Archivos
# ---------------------------------------------------------

DESCRIPTORS_FILE = DATABASE_DIR / "descriptors.npy"

INDEX_FILE = FAISS_DIR / "index.faiss"

PATHS_FILE = FAISS_DIR / "image_paths.npy"

COORDS_FILE = FAISS_DIR / "coordinates.npy"

# ---------------------------------------------------------


def main():

    FAISS_DIR.mkdir(exist_ok=True)

    metadata_file = ROOT_DIR / "metadata.json"

    image_paths_file = DATABASE_DIR / "image_paths.json"

    # -----------------------------------------------------
    # Comprobaciones
    # -----------------------------------------------------

    if not metadata_file.exists():
        raise FileNotFoundError(metadata_file)

    if not image_paths_file.exists():
        raise FileNotFoundError(image_paths_file)

    if not DESCRIPTORS_FILE.exists():
        raise FileNotFoundError(DESCRIPTORS_FILE)

    # -----------------------------------------------------
    # Cargar datos
    # -----------------------------------------------------

    print("Cargando metadata...")

    with open(metadata_file, "r", encoding="utf8") as f:
        metadata = json.load(f)

    print("Cargando rutas...")

    with open(image_paths_file, "r", encoding="utf8") as f:
        image_paths = json.load(f)

    print("Cargando descriptores...")

    descriptors = np.load(DESCRIPTORS_FILE)

    descriptors = descriptors.astype(np.float32)

    # -----------------------------------------------------
    # Diccionario ID -> metadatos
    # -----------------------------------------------------

    metadata_by_id = {
        image["id"]: image
        for image in metadata
    }

    # -----------------------------------------------------
    # Coordenadas
    # -----------------------------------------------------

    coordinates = []

    total = len(image_paths)

    print()
    print("Asociando coordenadas...")
    print()

    for index, image_path in enumerate(image_paths, start=1):

        image_id = Path(image_path).stem

        if image_id not in metadata_by_id:
            raise RuntimeError(
                f"No existen metadatos para {image_id}"
            )

        info = metadata_by_id[image_id]

        coordinates.append([
            info["lon"],
            info["lat"]
        ])

        if index % 100 == 0:
            print(f"{index}/{total}")

    coordinates = np.asarray(
        coordinates,
        dtype=np.float32
    )

    # -----------------------------------------------------
    # Comprobaciones
    # -----------------------------------------------------

    if descriptors.shape[0] != len(image_paths):

        raise RuntimeError(
            f"Hay {descriptors.shape[0]} descriptores "
            f"pero {len(image_paths)} rutas."
        )

    if len(coordinates) != len(image_paths):

        raise RuntimeError(
            "El número de coordenadas no coincide "
            "con el número de imágenes."
        )

    print()
    print(f"Imágenes: {len(image_paths)}")
    print(f"Dimensión descriptor: {descriptors.shape[1]}")
    print()

    # -----------------------------------------------------
    # Normalización
    # -----------------------------------------------------

    print("Normalizando descriptores...")

    faiss.normalize_L2(descriptors)

    # -----------------------------------------------------
    # Crear índice
    # -----------------------------------------------------

    print("Creando índice FAISS...")

    dimension = descriptors.shape[1]

    index = faiss.IndexFlatIP(dimension)

    index.add(descriptors)

    # -----------------------------------------------------
    # Guardar
    # -----------------------------------------------------

    print("Guardando índice...")

    faiss.write_index(
        index,
        str(INDEX_FILE)
    )

    np.save(
        PATHS_FILE,
        np.asarray(image_paths, dtype=object)
    )

    np.save(
        COORDS_FILE,
        coordinates
    )

    print()

    print("========================================")
    print("ÍNDICE FAISS CREADO CORRECTAMENTE")
    print("========================================")
    print(f"Imágenes indexadas : {index.ntotal}")
    print(f"Dimensión          : {dimension}")
    print()
    print(f"Índice      -> {INDEX_FILE}")
    print(f"Image paths -> {PATHS_FILE}")
    print(f"Coordinates -> {COORDS_FILE}")
    print("========================================")


# ---------------------------------------------------------

if __name__ == "__main__":

    main()