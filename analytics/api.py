from pathlib import Path
import logging
import tempfile

import base64
from pydantic import BaseModel

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse

from search_engine import SearchEngine
from localization import Localization

logger = logging.getLogger(__name__)


class ImageRequest(BaseModel):
    image: str

# ============================================================
# Inicialización
# ============================================================

app = FastAPI(
    title="AnyLoc API",
    version="1.0.0"
)

logger.info("Inicializando motor de localización...")

search_engine = SearchEngine()

localizer = Localization()

logger.info("API lista.")


# ============================================================
# Health Check
# ============================================================

@app.get("/")
def root():

    return {
        "status": "running",
        "images": len(search_engine)
    }


# ============================================================
# Localización
# ============================================================

@app.post("/localize")
async def localize(req: ImageRequest):

    try:
        # Eliminar posible cabecera:
        # data:image/jpeg;base64,...
        image_base64 = req.image

        if "," in image_base64:
            image_base64 = image_base64.split(",", 1)[1]

        image_bytes = base64.b64decode(image_base64)

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Imagen Base64 inválida"
        )

    with tempfile.NamedTemporaryFile(
        delete=False,
        suffix=".jpg"
    ) as tmp:

        tmp.write(image_bytes)
        temp_image = Path(tmp.name)

    try:

        results = search_engine.search(
            str(temp_image),
            k=10
        )

        estimation = localizer(results)


        return JSONResponse(
            {
                "location": estimation,
                "neighbors": results
            }
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:

        if temp_image.exists():
            temp_image.unlink()


# ============================================================
# Información del índice
# ============================================================

@app.get("/info")
def info():

    return {

        "images": search_engine.num_images,

        "dimension": search_engine.dimension

    }
