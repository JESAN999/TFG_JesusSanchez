from pathlib import Path
import torch

# =====================================================
# RUTAS DEL PROYECTO
# =====================================================

ROOT_DIR = Path(__file__).resolve().parent

ANYLOC_DIR = ROOT_DIR / "AnyLoc"
CACHE_DIR = ANYLOC_DIR / "cache"

DATABASE_DIR = ROOT_DIR / "database"

IMAGES_DIR = DATABASE_DIR / "images"
DESCRIPTORS_DIR = DATABASE_DIR / "descriptors"

FAISS_DIR = DATABASE_DIR / "faiss"

# =====================================================
# PARÁMETROS ANYLOC
# =====================================================

DINO_MODEL = "dinov2_vitg14"

DESC_LAYER = 31
DESC_FACET = "value"

NUM_CLUSTERS = 32

DOMAIN = "urban"

MAX_IMAGE_SIZE = 336

# =====================================================
# DISPOSITIVO
# =====================================================

DEVICE = torch.device(
    "cpu"
)
