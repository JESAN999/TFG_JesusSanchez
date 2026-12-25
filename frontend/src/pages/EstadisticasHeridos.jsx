import { useEffect, useState } from "react";
import estadisticasService from "../services/estadisticasService";
import { stylesEstadisticas } from "../styles/stylesPaginas/estadisticasStyle";
import "../styles/CSS/estilos.css";

export default function EstadisticasHeridos() {
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        setLoading(true);
        const res = await estadisticasService.getEstadisticas();
        setHtml(res);
      } catch (err) {
        console.error(err);
        setError("Error cargando estadísticas");
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  if (loading) {
    return (
      <div style={stylesEstadisticas.estadoContainer}>
        <div style={stylesEstadisticas.spinner} className="spinner-cargando" />
        <p style={stylesEstadisticas.textoCargando}>Cargando estadísticas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={stylesEstadisticas.estadoContainer}>
        <span style={stylesEstadisticas.iconoError}>⚠️</span>
        <p style={stylesEstadisticas.textoError}>{error}</p>
      </div>
    );
  }

  return (
    <div style={stylesEstadisticas.page}>
      <div style={stylesEstadisticas.cabecera}>
        <h1 style={stylesEstadisticas.title}>Estadísticas de heridos</h1>
      </div>

      <div style={stylesEstadisticas.contenido}>
        <div style={stylesEstadisticas.contenedorHtml} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}