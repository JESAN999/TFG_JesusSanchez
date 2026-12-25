from collections import defaultdict

from geopy.distance import geodesic


def filter_by_distance(images, min_distance):

    groups = defaultdict(list)

    for image in images:

        groups[image["sequence"]].append(image)

    filtered = []

    for sequence in groups.values():

        sequence.sort(key=lambda x: x["captured_at"])

        previous = None

        for image in sequence:

            if previous is None:

                filtered.append(image)

                previous = image

                continue

            d = geodesic(

                (previous["lat"], previous["lon"]),

                (image["lat"], image["lon"])

            ).meters

            if d >= min_distance:

                filtered.append(image)

                previous = image

    return filtered