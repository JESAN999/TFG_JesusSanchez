import requests

from config import (
    ACCESS_TOKEN,
    IMAGE_SIZE,
    MAX_BBOX_AREA,
    MAX_IMAGES_PER_BOX,
    MAX_SUBDIVISION_LEVEL
)

from bbox import split_bbox, bbox_area


class MapillaryAPI:

    BASE_URL = "https://graph.mapillary.com/images"

    def __init__(self):

        if not ACCESS_TOKEN:
            raise RuntimeError(
                "Falta MAPILLARY_ACCESS_TOKEN. "
                "Defínelo en analytics/.env (ver .env.example)."
            )

        self.session = requests.Session()

        self.session.headers["Authorization"] = f"OAuth {ACCESS_TOKEN}"


    def get_images(self, bbox, limit=200):

        fields = ",".join([
            "id",
            "captured_at",
            "geometry",
            "sequence",
            f"thumb_{IMAGE_SIZE}_url"
        ])

        params = {
            "bbox": f"{bbox['west']},{bbox['south']},{bbox['east']},{bbox['north']}",
            "fields": fields,
            "limit": limit
        }

        response = self.session.get(
            self.BASE_URL,
            params=params,
            timeout=30
        )

        if response.status_code != 200:
            print(f"Error de Mapillary {response.status_code}: {response.text}")
            response.raise_for_status()

        data = response.json()

        return data.get("data", [])

    def get_thumb_url(self, image_id):
        """
        Devuelve la URL temporal de la miniatura de una imagen,
        o None si ya no está disponible en Mapillary.
        """

        response = self.session.get(
            f"https://graph.mapillary.com/{image_id}",
            params={"fields": f"thumb_{IMAGE_SIZE}_url"},
            timeout=30
        )

        if response.status_code in (401, 403):
            raise RuntimeError("Mapillary ha rechazado el token.")

        if response.status_code != 200:
            return None

        return response.json().get(f"thumb_{IMAGE_SIZE}_url")

    def get_image_by_id(self, image_id):

        fields = ",".join([
            "id",
            "captured_at",
            "geometry",
            "sequence"
        ])

        url = f"https://graph.mapillary.com/{image_id}"

        response = self.session.get(
            url,
            params={
                "fields": fields
            },
            timeout=30
        )

        if response.status_code != 200:

            print(f"Error obteniendo {image_id}")

            print(response.text)

            return None

        return response.json()


def recursive_search(api, bbox, level=0):

    # Si la caja supera el límite permitido por Mapillary,
    # la dividimos antes de hacer la petición.

    if bbox_area(bbox) > MAX_BBOX_AREA:

        result = []

        for child in split_bbox(bbox):

            result.extend(
                recursive_search(
                    api,
                    child,
                    level + 1
                )
            )

        return result

    images = api.get_images(
        bbox,
        limit=MAX_IMAGES_PER_BOX
    )

    if len(images) < MAX_IMAGES_PER_BOX:
        return images

    if level >= MAX_SUBDIVISION_LEVEL:
        return images

    result = []

    for child in split_bbox(bbox):

        result.extend(
            recursive_search(
                api,
                child,
                level + 1
            )
        )

    return result
