import { API_BASE } from "../config";

const API_URL_AUTH = `${API_BASE}/api/auth`;

const login = async (nombreUsuario, password) => {
  const loginDto = {
    nombreUsuario,
    password
  };

  const res = await fetch(API_URL_AUTH + "/Login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(loginDto)
  });

  if (!res.ok) {
    throw new Error("Usuario o contraseña incorrectos");
  }

  const userLoginDto = await res.json();

  return userLoginDto;
};

export default {
    login
};
