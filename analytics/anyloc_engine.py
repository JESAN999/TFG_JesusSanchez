from pathlib import Path
import logging
import os
import sys

import numpy as np
import torch
from PIL import Image

from torchvision import transforms as tvf
from torchvision.transforms import functional as T

from config import *

os.environ["CUDA_LAUNCH_BLOCKING"] = "1"

# --------------------------------------------------------
# Añadir AnyLoc al path para reutilizar sus clases
# --------------------------------------------------------

sys.path.insert(0, str(ANYLOC_DIR))

from utilities import DinoV2ExtractFeatures
from utilities import VLAD

logger = logging.getLogger(__name__)


class AnyLocEngine:

    def __init__(self):

        logger.info("Inicializando AnyLoc...")

        self.device = DEVICE

        logger.info(f"Dispositivo: {self.device}")

        # ------------------------------------------
        # DINOv2
        # ------------------------------------------

        logger.info("Cargando DINOv2...")

        self.extractor = DinoV2ExtractFeatures(
            DINO_MODEL,
            DESC_LAYER,
            DESC_FACET,
            device=self.device
        )

        logger.info("Modelo DINOv2 cargado.")

        # ------------------------------------------
        # Transformaciones
        # ------------------------------------------

        self.transform = tvf.Compose([
            tvf.ToTensor(),
            tvf.Normalize(
                mean=[0.485, 0.456, 0.406],
                std=[0.229, 0.224, 0.225]
            )
        ])

        # ------------------------------------------
        # VLAD
        # ------------------------------------------

        logger.info("Cargando vocabulario VLAD...")

        cache_file = (
            CACHE_DIR
            / "vocabulary"
            / DINO_MODEL
            / f"l{DESC_LAYER}_{DESC_FACET}_c{NUM_CLUSTERS}"
            / DOMAIN
            / "c_centers.pt"
        )

        if not cache_file.exists():
            raise FileNotFoundError(
                f"No existe el vocabulario:\n{cache_file}"
            )

        centers = torch.load(cache_file)

        if centers.shape[0] != NUM_CLUSTERS:
            raise RuntimeError(
                "Número incorrecto de clusters."
            )

        self.vlad = VLAD(
            NUM_CLUSTERS,
            desc_dim=None,
            cache_dir=str(cache_file.parent)
        )

        self.vlad.fit(None)

        logger.info("VLAD cargado.")

        logger.info("AnyLoc listo")

    # --------------------------------------------------

    def preprocess_image(self, image_path):

        image = Image.open(image_path).convert("RGB")

        image = self.transform(image).to(self.device)

        h = image.shape[1]
        w = image.shape[2]

        if max(h, w) > MAX_IMAGE_SIZE:

            if h > w:

                new_h = MAX_IMAGE_SIZE
                new_w = int(w * MAX_IMAGE_SIZE / h)

            else:

                new_w = MAX_IMAGE_SIZE
                new_h = int(h * MAX_IMAGE_SIZE / w)

            image = T.resize(
                image,
                (new_h, new_w),
                interpolation=T.InterpolationMode.BICUBIC
            )

        _, h, w = image.shape

        h = (h // 14) * 14
        w = (w // 14) * 14

        image = tvf.CenterCrop((h, w))(image)

        image = image.unsqueeze(0)

        return image

    # --------------------------------------------------

    def extract_features(self, image_path):

        image = self.preprocess_image(image_path)

        with torch.no_grad():

            features = self.extractor(image)

        return features.cpu().squeeze()

        # --------------------------------------------------

    def generate_descriptor(self, features):

        """
        Genera el descriptor VLAD a partir de los patch descriptors.
        """

        descriptor = self.vlad.generate(features)

        if isinstance(descriptor, torch.Tensor):
            descriptor = descriptor.cpu().numpy()

        descriptor = descriptor.astype(np.float32)

        return descriptor

    # --------------------------------------------------

    def generate(self, image_path):

        """
        Genera directamente el descriptor global de una imagen.
        """

        features = self.extract_features(image_path)

        descriptor = self.generate_descriptor(features)

        return descriptor

    # --------------------------------------------------

    def generate_batch(self, image_paths):

        """
        Genera los descriptores de una lista de imágenes.

        Devuelve:
            descriptors -> ndarray [N, D]
        """

        descriptors = []

        total = len(image_paths)

        for index, image_path in enumerate(image_paths, start=1):

            logger.info("[%d/%d] %s", index, total, Path(image_path).name)

            try:

                descriptor = self.generate(image_path)

                descriptors.append(descriptor)

            except Exception as e:

                logger.warning("Error procesando %s: %s", image_path, e)

        if len(descriptors) == 0:

            return np.empty((0, 0), dtype=np.float32)

        return np.stack(descriptors)

    # --------------------------------------------------

    def save_descriptor(self, image_path, output_file):

        """
        Genera y guarda un descriptor en disco.
        """

        descriptor = self.generate(image_path)

        np.save(output_file, descriptor)

    # --------------------------------------------------


    # --------------------------------------------------

    @property
    def descriptor_dim(self):
        """
        Devuelve la dimensión del descriptor VLAD.

        Se calcula una sola vez y se reutiliza posteriormente.
        """

        if not hasattr(self, "_descriptor_dim"):

            test_image = torch.rand(
                256,
                1536,
                dtype=torch.float32
            )

            descriptor = self.vlad.generate(test_image)

            if isinstance(descriptor, torch.Tensor):
                descriptor = descriptor.cpu().numpy()

            self._descriptor_dim = int(descriptor.shape[0])

        return self._descriptor_dim

    # --------------------------------------------------

    def __len__(self):
        return self.descriptor_dim


    # --------------------------------------------------

    def __call__(self, image_path):

        """
        Permite llamar al objeto como si fuera una función.

        engine("foto.jpg")
        """

        return self.generate(image_path)
