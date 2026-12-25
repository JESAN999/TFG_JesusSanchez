import os

import requests

from tqdm import tqdm

from utils import image_exists


def download_images(images, output_folder):

    os.makedirs(output_folder, exist_ok=True)

    for image in tqdm(images):

        image_id = image["id"]

        if image_exists(output_folder, image_id):
            continue

        url = image["thumb_url"]

        filename = os.path.join(
            output_folder,
            f"{image_id}.jpg"
        )

        try:

            r = requests.get(url, timeout=30)

            if r.status_code == 200:

                with open(filename, "wb") as f:
                    f.write(r.content)

        except Exception as e:

            print(e)
