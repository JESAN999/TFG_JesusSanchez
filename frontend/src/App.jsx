import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { iniciarSignalR } from "./services/signalService";
import "leaflet/dist/leaflet.css";
import Login from "./pages/Login";
import Usuarios from "./pages/Usuarios";
import CrearUsuario from "./pages/CrearUsuario";
import EditarUsuario from "./pages/EditarUsuario";
import EstadisticasHeridos from "./pages/EstadisticasHeridos";
import MenuPrincipal from "./pages/MenuPrincipal";
import Layout from "./components/Layout";

import { UsuariosProvider } from "./context/UsuariosContext";
import { HeridosProvider } from "./context/HeridosContext";

function App() {

    useEffect(() => {

        iniciarSignalR();

    }, []);

    return (
        <UsuariosProvider>
            <HeridosProvider>
                <BrowserRouter>

                    <Routes>

                        {/* Páginas sin Header */}

                        <Route
                            path="/"
                            element={<Login />}
                        />

                        {/* Páginas con Header */}

                        <Route element={<Layout />}>

                            <Route
                                path="/menu-principal"
                                element={<MenuPrincipal />}
                            />

                            <Route
                                path="/usuarios"
                                element={<Usuarios />}
                            />

                            <Route
                                path="/crear-usuario"
                                element={<CrearUsuario />}
                            />

                            <Route
                                path="/editar-usuario/:id"
                                element={<EditarUsuario />}
                            />

                            <Route
                                path="/estadisticas-heridos"
                                element={<EstadisticasHeridos />}
                            />

                        </Route>

                    </Routes>

                </BrowserRouter>
            </HeridosProvider>
        </UsuariosProvider>
    );
}

export default App;
