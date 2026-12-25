import math
import numpy as np


class Localization:

    def __init__(self):
        pass

    # ---------------------------------------------------------

    @staticmethod
    def haversine(lat1, lon1, lat2, lon2):

        """
        Distancia entre dos coordenadas GPS en metros.
        """

        R = 6371000.0

        lat1 = math.radians(lat1)
        lon1 = math.radians(lon1)

        lat2 = math.radians(lat2)
        lon2 = math.radians(lon2)

        dlat = lat2 - lat1
        dlon = lon2 - lon1

        a = (
            math.sin(dlat / 2) ** 2
            + math.cos(lat1)
            * math.cos(lat2)
            * math.sin(dlon / 2) ** 2
        )

        c = 2 * math.atan2(
            math.sqrt(a),
            math.sqrt(1 - a)
        )

        return R * c

    # ---------------------------------------------------------

    def estimate_position(self, results):

        """
        Estima la posición GPS mediante una media ponderada
        utilizando la similitud devuelta por FAISS.
        """

        if len(results) == 0:
            raise ValueError(
                "No hay resultados para estimar la posición."
            )

        scores = np.array(
            [r["score"] for r in results],
            dtype=np.float32
        )

        latitudes = np.array(
            [r["lat"] for r in results],
            dtype=np.float32
        )

        longitudes = np.array(
            [r["lon"] for r in results],
            dtype=np.float32
        )

        # -----------------------------------------------------
        # Pesos
        # -----------------------------------------------------

        if np.sum(scores) == 0:

            weights = np.ones_like(scores)

        else:

            weights = scores / np.sum(scores)

        latitude = float(
            np.sum(weights * latitudes)
        )

        longitude = float(
            np.sum(weights * longitudes)
        )

        # -----------------------------------------------------
        # Dispersión espacial
        # -----------------------------------------------------

        distances = []

        for result in results:

            d = self.haversine(

                latitude,
                longitude,

                result["lat"],
                result["lon"]

            )

            distances.append(d)

        distances = np.asarray(distances)

        mean_distance = float(
            np.mean(distances)
        )

        max_distance = float(
            np.max(distances)
        )

        std_distance = float(
            np.std(distances)
        )

        # -----------------------------------------------------
        # Confianza
        # -----------------------------------------------------

        best_score = float(scores[0])

        dispersion_factor = math.exp(
            -mean_distance / 100.0
        )

        confidence = (
            best_score
            * dispersion_factor
            * 100
        )

        confidence = max(
            0.0,
            min(confidence, 100.0)
        )

        return {

            "lat": latitude,

            "lon": longitude,

            "confidence": confidence,

            "best_score": best_score,

            "mean_distance": mean_distance,

            "max_distance": max_distance,

            "std_distance": std_distance,

            "neighbors": len(results)

        }

    # ---------------------------------------------------------

    def print(self, estimation):

        print()

        print("=" * 50)

        print("LOCALIZACIÓN ESTIMADA")

        print("=" * 50)

        print(f"Latitud           : {estimation['lat']:.7f}")
        print(f"Longitud          : {estimation['lon']:.7f}")

        print()

        print(f"Confianza         : {estimation['confidence']:.1f}%")
        print(f"Mejor similitud   : {estimation['best_score']:.4f}")

        print()

        print(f"Dispersión media  : {estimation['mean_distance']:.2f} m")
        print(f"Dispersión máxima : {estimation['max_distance']:.2f} m")
        print(f"Desv. típica      : {estimation['std_distance']:.2f} m")

        print("=" * 50)

    # ---------------------------------------------------------

    def __call__(self, results):

        return self.estimate_position(results)