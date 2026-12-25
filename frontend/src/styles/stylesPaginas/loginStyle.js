import { colors } from "../colors";
import "../CSS/estilos.css";

export const stylesLogin = {
  container: {
    minHeight: "100vh",
    width: "100%",
    backgroundColor: colors.background,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "'Segoe UI', Roboto, sans-serif",
    boxSizing: "border-box",
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: "48px 44px",
    width: "100%",
    maxWidth: 400,
    border: `1px solid ${colors.border}`,
    borderRight: `4px solid ${colors.primary}`,
    borderBottom: `4px solid ${colors.primary}`,
    boxShadow: "4px 4px 16px rgba(0, 0, 0, 0.18)",
    boxSizing: "border-box",
  },

  title: {
    fontSize: 24,
    fontWeight: 700,
    color: colors.primary,
    textAlign: "center",
    marginTop: 0,
    marginBottom: 32,
  },

  input: {
    width: "100%",
    backgroundColor: colors.background,
    border: `1px solid ${colors.border}`,
    borderRadius: 10,
    padding: "13px 16px",
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: 16,
    boxSizing: "border-box",
    outline: "none",
  },

  button: {
    width: "100%",
    backgroundColor: colors.primary,
    color: colors.surface,
    fontSize: 16,
    fontWeight: 700,
    padding: "14px 16px",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    marginTop: 8,
    boxShadow: `0 3px 10px ${colors.primary}55`,
  },
};
