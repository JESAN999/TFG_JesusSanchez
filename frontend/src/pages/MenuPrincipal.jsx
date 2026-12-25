import { useState } from "react";

import MapaIncidencias from "../components/MapaIncidencias";
import ListaIncidencias from "../components/ListaIncidencias";
import MapaCalor from "../components/MapaCalor";
import { useUsuarios } from "../context/UsuariosContext";
import FormularioIncidencia from "./FormularioIncidencia";
import ModalAsignarIncidencia from "../components/ModalAsignarIncidencia";

import heridoService from "../services/heridoService";
import userService from "../services/userService";

import { useHeridos } from "../context/HeridosContext";

import "../styles/CSS/stylesPantallas/menuPrincipal.css";

export default function MenuPrincipal() {
    const { heridos } = useHeridos();
    const [vista, setVista] = useState("activa");
    const [tipoMarkers, setTipoMarkers] = useState("incidencias");
    const { usuarios, setUsuarios } = useUsuarios();
    const [incidenciaSeleccionada, setIncidenciaSeleccionada] = useState(null);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [incidenciaAsignar, setIncidenciaAsignar] = useState(null);
    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);

    const seleccionarIncidencia = (incidencia) => {
        setIncidenciaAsignar(incidencia);
    };

    const asignarIncidencia = async (usuario, incidencia) => {

        try {

            await userService.asignarIncidencia(
                usuario.id,
                incidencia.id
            );

            setIncidenciaAsignar(null);
            setUsuarioSeleccionado(null);

        } catch (error) {

            console.error(
                "Error asignando incidencia:",
                error
            );

        }

    };

    const guardarIncidencia = async (incidencia) => {
        if (incidencia.Id) {

            await heridoService.editar(incidencia.Id, incidencia);

        } else {
            const nuevaIncidencia = {
                ...incidencia,
                Id: Date.now().toString(),
            }

            await heridoService.crear(nuevaIncidencia);

        }

        setMostrarFormulario(false);
        setIncidenciaSeleccionada(null);

    };

const incidenciasMapa = heridos.filter(incidencia => {
    if (vista === "activa") return incidencia.estado?.toLowerCase() === "activa";
    if (vista === "asignada") return incidencia.estado?.toLowerCase() === "asignada";
    if (vista === "resuelta") return incidencia.estado?.toLowerCase() === "resuelta";
    return false;
});

    const seleccionarUsuario = (usuario) => {
        setUsuarioSeleccionado(usuario);

    };

    return (
        <div className="menu-principal">

            <main className="dashboard">

                <div className="dashboard-header">

                    <div>
                        <h1>
                            Centro de coordinación
                        </h1>

                        <p>
                            Gestión de incidencias
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setIncidenciaSeleccionada(null);
                            setMostrarFormulario(true);
                        }}
                    >
                        + Crear incidencia
                    </button>

                </div>

                {mostrarFormulario ? (

                    <FormularioIncidencia
                        incidencia={incidenciaSeleccionada}
                        onGuardar={guardarIncidencia}
                        onCancelar={() => {
                            setMostrarFormulario(false);
                            setIncidenciaSeleccionada(null);
                        }}
                    />

                ) : (

                    <div className="dashboard-contenido">

                        <section className="mapa-container">

                            <div className="mapa-controles">

                                <button
                                    onClick={() => setVista("activa")}
                                    className={vista === "activa" ? "activo" : ""}
                                >
                                    Activa
                                </button>

                                <button
                                    onClick={() => setVista("asignada")}
                                    className={vista === "asignada" ? "activo" : ""}
                                >
                                    Asignada
                                </button>

                                <button
                                    onClick={() => setVista("resuelta")}
                                    className={vista === "resuelta" ? "activo" : ""}
                                >
                                    Resuelta
                                </button>

                                <button
                                    onClick={() => setVista("calor")}
                                    className={vista === "calor" ? "activo" : ""}
                                >
                                    Mapa de calor
                                </button>

                            </div>

                            <div className="mapa-controles-usuarios">

                                <button
                                    onClick={() => setTipoMarkers("incidencias")}
                                    className={tipoMarkers === "incidencias" ? "activo" : ""}
                                >
                                    Incidencias
                                </button>

                                <button
                                    onClick={() => setTipoMarkers("usuarios")}
                                    className={tipoMarkers === "usuarios" ? "activo" : ""}
                                >
                                    Trabajadores
                                </button>

                                <button
                                    onClick={() => setTipoMarkers("todos")}
                                    className={tipoMarkers === "todos" ? "activo" : ""}
                                >
                                    Todos
                                </button>

                            </div>

                            {vista === "calor" ? (
                                <MapaCalor />
                            ) : (
                                <MapaIncidencias
                                    incidencias={incidenciasMapa}
                                    usuarios={usuarios}
                                    setUsuarios={setUsuarios}
                                    tipoMarkers={tipoMarkers}
                                    onSeleccionarUsuario={seleccionarUsuario}
                                    onSeleccionarIncidencia={seleccionarIncidencia}
                                />
                            )}

                        </section>

                        <aside className="incidencias-container">
                            <ListaIncidencias
                                vista={vista}
                                onSeleccionar={seleccionarIncidencia}
                            />
                        </aside>

                    </div>
                )}

                {(incidenciaAsignar || usuarioSeleccionado) && (

                    <ModalAsignarIncidencia
                        incidencia={incidenciaAsignar}
                        usuario={usuarioSeleccionado}
                        onAsignar={asignarIncidencia}
                        onCerrar={() => {
                            setIncidenciaAsignar(null);
                            setUsuarioSeleccionado(null);
                        }}
                    />

                )}
            </main>

        </div>

    );
}
