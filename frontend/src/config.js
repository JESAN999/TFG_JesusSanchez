// Dirección del backend. Se cambia con VITE_API_URL en frontend/.env
export const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");
