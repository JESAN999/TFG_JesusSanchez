import { createContext, useContext, useEffect, useState } from "react";

import usuarioService from "../services/userService";
import connection from "../services/signalService";


// =========================
// CONTEXTO
// =========================

const UsuariosContext = createContext();


// =========================
// PROVIDER
// =========================

export const UsuariosProvider = ({ children }) => {

    const [usuarios, setUsuarios] = useState([]);


    // =========================
    // CARGAR USUARIOS
    // =========================

    useEffect(() => {

        const cargarUsuarios = async () => {

            try {

                const datos = await usuarioService.getAll();

                setUsuarios(datos);

            } catch (error) {

                console.error(
                    "Error cargando usuarios:",
                    error
                );

            }

        };

        cargarUsuarios();

    }, []);


    // =========================
    // SIGNALR
    // =========================

    useEffect(() => {

        if (!connection) {
            return;
        }


        // -------------------------
        // UBICACIÓN
        // -------------------------

        const actualizarUbicacion = (usuario) => {

            setUsuarios(prev =>
                prev.map(u =>
                    String(u.id) === String(usuario.usuarioId)
                        ? {
                            ...u,
                            latitud: usuario.latitud,
                            longitud: usuario.longitud
                        }
                        : u
                )
            );

        };


        // -------------------------
        // ESTADO + FOTO
        // -------------------------

        const actualizarUsuario = (usuario) => {

            setUsuarios(prev =>
                prev.map(u =>
                    String(u.id) === String(usuario.usuarioId)
                        ? {
                            ...u,
                            estado: usuario.estado,
                            fotoPerfil: usuario.fotoPerfil,
                            idIncidencia: usuario.idIncidencia
                        }
                        : u
                )
            );

        };


        // -------------------------
        // SUSCRIBIRSE
        // -------------------------

        connection.on(
            "UbicacionUsuario",
            actualizarUbicacion
        );

        connection.on(
            "UsuarioActualizado",
            actualizarUsuario
        );


        // -------------------------
        // LIMPIAR
        // -------------------------

        return () => {

            connection.off(
                "UbicacionUsuario",
                actualizarUbicacion
            );

            connection.off(
                "UsuarioActualizado",
                actualizarUsuario
            );

        };

    }, []);


    // =========================
    // VALOR DEL CONTEXTO
    // =========================

    return (

        <UsuariosContext.Provider
            value={{
                usuarios,
                setUsuarios
            }}
        >

            {children}

        </UsuariosContext.Provider>

    );

};


// =========================
// HOOK
// =========================

export const useUsuarios = () => {

    return useContext(UsuariosContext);

};