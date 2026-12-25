import { useEffect, useState } from "react";
import estadisticasService from "../services/estadisticasService";

import "../styles/CSS/stylesComponentes/mapaIncidencias.css"

export default function MapaCalor() {

    const [html, setHtml] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {

        const cargarMapa = async () => {

            try {

                setLoading(true);

                const res =
                    await estadisticasService.getEstadisticas();

                setHtml(res);

            } catch (err) {

                console.error(
                    "Error cargando mapa de calor:",
                    err
                );

                setError(
                    "Error cargando mapa de calor"
                );

            } finally {

                setLoading(false);

            }

        };

        cargarMapa();

    }, []);

    if (loading) {

        return (
            <div className="mapa-estado">

                <span>
                    Cargando mapa de calor...
                </span>

            </div>
        );

    }

    if (error) {

        return (
            <div className="mapa-estado">

                <span>
                    ⚠️ {error}
                </span>

            </div>
        );

    }

    return (
        <div className="mapa-calor-wrapper">
            <div className="mapa-calor" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
    );
}
