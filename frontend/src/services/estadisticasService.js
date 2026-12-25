import { API_BASE } from "../config";

const API_URL = `${API_BASE}/api/Estadisticas`;

const getEstadisticas = async () => {
  const res = await fetch(API_URL + "/Estadisticas");
  if (!res.ok) {
    throw new Error("Error al obtener estadísticas");
  }

  return await res.text(); // IMPORTANTE: es HTML, no JSON
};

export default{
    getEstadisticas
};
