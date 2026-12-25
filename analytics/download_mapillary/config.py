"""
Configuración del descargador de imágenes de Mapillary.
"""
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent

load_dotenv(ROOT / ".env")

# =========================
# TOKEN DE MAPILLARY
# =========================

ACCESS_TOKEN = os.environ.get("MAPILLARY_ACCESS_TOKEN", "")

# =========================
# CARPETAS
# =========================

IMAGES_FOLDER = ROOT / "database" / "images"
METADATA_FILE = ROOT / "metadata.json"

# =========================
# DESCARGA
# =========================

IMAGE_SIZE = 1024          # 256, 1024 o 2048

MAX_IMAGES = 1000

MIN_DISTANCE_METERS = 25

REQUEST_TIMEOUT = 30

# =========================
# BOUNDING BOXES
# =========================

MAX_BBOX_AREA = 0.009

BOUNDING_BOXES = [

    {
        "name": "Elche",

        "west": -0.845,

        "south": 38.170,

        "east": -0.620,

        "north": 38.340
    },

    {
        "name": "Santa_Pola",

        "west": -0.700,

        "south": 38.120,

        "east": -0.500,

        "north": 38.260
    }

]

# Si una consulta devuelve este número de imágenes,
# el bounding box se subdivide automáticamente.

MAX_IMAGES_PER_BOX = 100

# Profundidad máxima del quadtree.

MAX_SUBDIVISION_LEVEL = 5
