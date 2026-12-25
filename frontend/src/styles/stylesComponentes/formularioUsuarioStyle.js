import { colors } from "../colors";
import "../CSS/estilos.css";

export const stylesFormularioUsuario = {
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
    maxWidth: 1100,
    margin: "0 auto",
    boxSizing: "border-box",
  },

  layoutDosColumnas: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 32,
    alignItems: "start",
  },

  columna: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },

  input: {
    width: "100%",
    backgroundColor: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 10,
    padding: "12px 14px",
    fontSize: 14,
    color: colors.textPrimary,
    outline: "none",
    boxSizing: "border-box",
  },

  select: {
    width: "100%",
    backgroundColor: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 10,
    padding: "12px 14px",
    fontSize: 14,
    color: colors.textPrimary,
    outline: "none",
    boxSizing: "border-box",
    cursor: "pointer",
  },

  selectDeshabilitado: {
    backgroundColor: colors.border,
    color: colors.textSecondary,
    cursor: "not-allowed",
  },

  buttonContainer: {
    display: "flex",
    justifyContent: "center",
    marginTop: 32,
  },

  button: {
    minWidth: 260,
    backgroundColor: colors.accent,
    color: "#1A1300",
    fontSize: 15,
    fontWeight: 700,
    padding: "14px 20px",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    boxShadow: `0 3px 10px ${colors.accent}55`,
  },
};
