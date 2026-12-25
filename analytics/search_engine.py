from pathlib import Path
import logging

import faiss
import numpy as np

from anyloc_engine import AnyLocEngine

from config import FAISS_DIR

logger = logging.getLogger(__name__)


class SearchEngine:

    def __init__(self):

        logger.info("Inicializando SearchEngine...")

        # -----------------------------
        # AnyLoc
        # -----------------------------

        logger.info("Cargando AnyLoc...")

        self.engine = AnyLocEngine()


        # -----------------------------
        # FAISS
        # -----------------------------

        index_file = FAISS_DIR / "index.faiss"

        if not index_file.exists():
            raise FileNotFoundError(index_file)

        logger.info("Cargando índice FAISS...")

        self.index = faiss.read_index(str(index_file))


        # -----------------------------
        # Image paths
        # -----------------------------

        image_paths_file = FAISS_DIR / "image_paths.npy"

        if not image_paths_file.exists():
            raise FileNotFoundError(image_paths_file)

        self.image_paths = np.load(
            image_paths_file,
            allow_pickle=True
        )

        # -----------------------------
        # Coordinates
        # -----------------------------

        coordinates_file = FAISS_DIR / "coordinates.npy"

        if not coordinates_file.exists():
            raise FileNotFoundError(coordinates_file)

        self.coordinates = np.load(
            coordinates_file
        )

        # -----------------------------
        # Información
        # -----------------------------

        self.dimension = self.index.d

        self.num_images = self.index.ntotal


        logger.info("Imágenes indexadas: %d", self.num_images)

        logger.info("Dimensión: %d", self.dimension)


    # --------------------------------------------------------

    def descriptor(self, image_path):

        """
        Genera únicamente el descriptor AnyLoc.
        """

        return self.engine.generate(image_path)

    # --------------------------------------------------------

    def search_descriptor(self, descriptor, k=10):

        """
        Busca un descriptor ya generado.
        """

        descriptor = np.asarray(
            descriptor,
            dtype=np.float32
        )

        descriptor = descriptor.reshape(1, -1)

        faiss.normalize_L2(descriptor)

        scores, indices = self.index.search(
            descriptor,
            k
        )

        results = []

        for score, idx in zip(scores[0], indices[0]):

            if idx == -1:
                continue

            lon = float(self.coordinates[idx][0])
            lat = float(self.coordinates[idx][1])

            results.append({

                "score": float(score),

                "image_path": str(
                    self.image_paths[idx]
                ),

                "lat": lat,

                "lon": lon

            })

        return results
        # --------------------------------------------------------

    def search(self, image_path, k=10):

        """
        Genera el descriptor de una imagen y busca
        los k vecinos más parecidos.
        """

        descriptor = self.descriptor(image_path)

        return self.search_descriptor(
            descriptor,
            k
        )

    # --------------------------------------------------------

    def print_results(self, results):

        """
        Imprime los resultados de una búsqueda.
        """

        print()

        print("=" * 70)

        print(f"{'Nº':>2} {'Score':>10} {'Latitud':>12} {'Longitud':>12} Imagen")

        print("=" * 70)

        for i, result in enumerate(results, start=1):

            print(
                f"{i:2d} "
                f"{result['score']:10.4f} "
                f"{result['lat']:12.6f} "
                f"{result['lon']:12.6f} "
                f"{result['image_path']}"
            )

        print("=" * 70)

    # --------------------------------------------------------

    def close(self):

        """
        Libera memoria.
        """

        del self.index
        del self.image_paths
        del self.coordinates
        del self.engine

    # --------------------------------------------------------

    def __len__(self):

        return self.num_images


# ============================================================
# PRUEBA
# ============================================================

if __name__ == "__main__":

    logging.basicConfig(level=logging.INFO)

    IMAGE = input("Ruta de la imagen: ").strip()

    if not Path(IMAGE).exists():

        print()

        print("La imagen no existe.")

        exit()

    engine = SearchEngine()

    print()

    print("Buscando...")

    print()

    results = engine.search(

        IMAGE,

        k=10

    )

    engine.print_results(results)

    engine.close()
