import { createContext, useContext, useEffect, useState } from "react";

import heridoService from "../services/heridoService";
import connection from "../services/signalService";

// =========================
// CONTEXTO
// =========================

const HeridosContext = createContext();

// =========================
// PROVIDER
// =========================

export const HeridosProvider = ({ children }) => {

    const [heridos, setHeridos] = useState([]);

    // =========================
    // CARGAR HERIDOS
    // =========================

    useEffect(() => {

        const cargarHeridos = async () => {

            try {
                const datos = await heridoService.getAll();
                setHeridos(datos);

            } catch (error) {

                console.error(
                    "Error cargando heridos:",
                    error
                );

            }

        };

        cargarHeridos();

    }, []);

    // =========================
    // SIGNALR
    // =========================

    useEffect(() => {

        if (!connection) {
            return;
        }

        // -------------------------
        // HERIDO CREADO
        // -------------------------

        const heridoCreado = (herido) => {
            setHeridos(prev => {

                // Evitar duplicados
                const existe = prev.some(
                    h => String(h.id) === String(herido.id)
                );

                if (existe) {
                    return prev;
                }

                return [
                    ...prev,
                    herido
                ];

            });

        };

        // -------------------------
        // HERIDO ACTUALIZADO
        // -------------------------

        const heridoActualizado = (herido) => {

            setHeridos(prev =>
                prev.map(h =>
                    String(h.id) === String(herido.id)
                        ? {
                            ...h,
                            ...herido
                        }
                        : h
                )
            );

        };

        // -------------------------
        // HERIDO ELIMINADO
        // -------------------------

        const heridoEliminado = (heridoId) => {

            setHeridos(prev =>
                prev.filter(
                    h =>
                        String(h.id) !== String(heridoId)
                )
            );

        };

        // -------------------------
        // SUSCRIBIRSE
        // -------------------------

        connection.on(
            "HeridoCreado",
            heridoCreado
        );

        connection.on(
            "HeridoActualizado",
            heridoActualizado
        );

        connection.on(
            "HeridoEliminado",
            heridoEliminado
        );

        // -------------------------
        // LIMPIAR
        // -------------------------

        return () => {

            connection.off(
                "HeridoCreado",
                heridoCreado
            );

            connection.off(
                "HeridoActualizado",
                heridoActualizado
            );

            connection.off(
                "HeridoEliminado",
                heridoEliminado
            );

        };

    }, []);

    // =========================
    // VALOR DEL CONTEXTO
    // =========================

    return (

        <HeridosContext.Provider
            value={{
                heridos,
                setHeridos
            }}
        >

            {children}

        </HeridosContext.Provider>

    );

};

// =========================
// HOOK
// =========================

export const useHeridos = () => {

    return useContext(HeridosContext);

};
