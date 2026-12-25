import { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";

import { stylesLogin } from "../styles/stylesPaginas/loginStyle";

export default function Login() {
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const login = async () => {
    try {
      const usuario = await authService.login(
        nombreUsuario,
        password
      );

      localStorage.setItem(
        "usuario",
        JSON.stringify(usuario)
      );

      navigate("/menu-principal");
    }
    catch {
      alert("Usuario o contraseña incorrectos");
    }
  };

  return (
    <div style={stylesLogin.container}>
      <div style={stylesLogin.card}>
        <h1 style={stylesLogin.title}>Iniciar sesión</h1>

        <input
          type="text"
          placeholder="Usuario"
          value={nombreUsuario}
          onChange={(e) => setNombreUsuario(e.target.value)}
          style={stylesLogin.input}
        />

        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={stylesLogin.input}
        />

        <button className="boton" onClick={login} style={stylesLogin.button}>
          Entrar
        </button>
      </div>
    </div>
  );
}
