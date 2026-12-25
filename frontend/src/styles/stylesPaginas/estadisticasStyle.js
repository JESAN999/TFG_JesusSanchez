import { colors } from "../colors";
import "../CSS/estilos.css";

export const stylesEstadisticas = {
  page: {
    minHeight: "100vh",
    width: "100%",
    backgroundColor: colors.background,
    fontFamily: "'Segoe UI', Roboto, sans-serif",
    boxSizing: "border-box",
  },

  cabecera: {
    width: "100%",
    backgroundColor: colors.surface,
    borderBottom: `1px solid ${colors.border}`,
    padding: "28px 48px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
    boxSizing: "border-box",
  },

  title: {
    fontSize: 24,
    fontWeight: 700,
    color: colors.primary,
    margin: 0,
  },

  contenido: {
    padding: "36px 48px 60px",
    maxWidth: 1300,
    margin: "0 auto",
    boxSizing: "border-box",
  },

  contenedorHtml: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    border: `1px solid ${colors.border}`,
    padding: 24,
    boxShadow: "3px 3px 10px rgba(0, 0, 0, 0.1)",
    boxSizing: "border-box",
    overflow: "hidden",
  },

  // --- ESTADOS: CARGANDO / ERROR ---
  estadoContainer: {
    minHeight: "100vh",
    width: "100%",
    backgroundColor: colors.background,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    fontFamily: "'Segoe UI', Roboto, sans-serif",
    boxSizing: "border-box",
  },

  spinner: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    border: `4px solid ${colors.border}`,
    borderTopColor: colors.primary,
  },

  textoCargando: {
    fontSize: 16,
    fontWeight: 600,
    color: colors.textSecondary,
    margin: 0,
  },

  textoError: {
    fontSize: 18,
    fontWeight: 700,
    color: colors.accent,
    margin: 0,
    textAlign: "center",
    maxWidth: 400,
  },

  iconoError: {
    fontSize: 40,
  },
};
