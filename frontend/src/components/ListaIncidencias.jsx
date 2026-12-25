import { useState } from "react";

import { useHeridos } from "../context/HeridosContext";
import { useUsuarios } from "../context/UsuariosContext";

import locationIcon from "../assets/icons/pin_outline.png";
import personIcon from "../assets/icons/person_outline.png";
import warningIcon from "../assets/icons/warning_outline.png";

import "../styles/CSS/stylesComponentes/listaIncidencias.css";

export default function ListaIncidencias({
    vista = "Activa",
    onSeleccionar
}) {

    const { heridos } = useHeridos();
    const { usuarios } = useUsuarios();

    const [filtro, setFiltro] = useState("todas");

    // =====================================================
    // OBTENER USUARIO ASIGNADO
    // =====================================================

    const obtenerUsuarioAsignado = (incidencia) => {

        return usuarios.find(
            usuario =>
                String(usuario.idIncidencia) ===
                String(incidencia.id)
        );

    };

    // =====================================================
    // FILTRAR INCIDENCIAS
    // =====================================================

    const incidenciasFiltradas = heridos.filter(
        incidencia => {

            if (
                vista !== "todas" &&
                incidencia.estado?.toLowerCase() !==
                    vista.toLowerCase()
            ) {
                return false;
            }

            if (
                filtro !== "todas" &&
                incidencia.gravedad?.toLowerCase() !==
                    filtro.toLowerCase()
            ) {
                return false;
            }

            return true;

        }
    );

    // =====================================================
    // CLASE GRAVEDAD
    // =====================================================

    const obtenerClaseGravedad = (gravedad) => {

        switch (gravedad?.toLowerCase()) {

            case "alta":
                return "gravedad-alta";

            case "media":
                return "gravedad-media";

            case "baja":
                return "gravedad-baja";

            default:
                return "";

        }

    };

    // =====================================================
    // CLASE ESTADO
    // =====================================================

    const obtenerClaseEstado = (estado) => {

        switch (estado?.toLowerCase()) {

            case "activa":
                return "estado-activa";

            case "asignada":
                return "estado-asignada";

            case "resuelta":
                return "estado-resuelta";

            default:
                return "";

        }

    };

    // =====================================================
    // TEXTO DE LA VISTA
    // =====================================================

    const obtenerTextoVista = () => {

        switch (vista.toLowerCase()) {

            case "activa":
                return "Incidencias activas";

            case "enproceso":
                return "Incidencias en proceso";

            case "resuelta":
                return "Incidencias resueltas";

            case "todas":
                return "Todas las incidencias";

            default:
                return "Incidencias";

        }

    };

    return (

        <div className="lista-incidencias">

            {/* ========================= */}
            {/* CABECERA */}
            {/* ========================= */}

            <div className="lista-header">

                <div>

                    <h2>
                        {obtenerTextoVista()}
                    </h2>

                    <span>
                        {incidenciasFiltradas.length}{" "}
                        {incidenciasFiltradas.length === 1
                            ? "incidencia"
                            : "incidencias"
                        }
                    </span>

                </div>

            </div>

            {/* ========================= */}
            {/* FILTROS */}
            {/* ========================= */}

            <div className="lista-filtros">

                <button
                    className={
                        filtro === "todas"
                            ? "filtro activo"
                            : "filtro"
                    }
                    onClick={() =>
                        setFiltro("todas")
                    }
                >
                    Todas
                </button>

                <button
                    className={
                        filtro === "alta"
                            ? "filtro activo"
                            : "filtro"
                    }
                    onClick={() =>
                        setFiltro("alta")
                    }
                >
                    Alta
                </button>

                <button
                    className={
                        filtro === "media"
                            ? "filtro activo"
                            : "filtro"
                    }
                    onClick={() =>
                        setFiltro("media")
                    }
                >
                    Media
                </button>

                <button
                    className={
                        filtro === "baja"
                            ? "filtro activo"
                            : "filtro"
                    }
                    onClick={() =>
                        setFiltro("baja")
                    }
                >
                    Baja
                </button>

            </div>

            {/* ========================= */}
            {/* LISTA */}
            {/* ========================= */}

            <div className="incidencias-list">

                {incidenciasFiltradas.length === 0 ? (

                    <div className="sin-incidencias">

                        <span>
                            ✓
                        </span>

                        <h3>

                            {vista.toLowerCase() === "activa"
                                ? "No hay incidencias activas"

                                : vista.toLowerCase() === "enproceso"
                                    ? "No hay incidencias en proceso"

                                    : vista.toLowerCase() === "resuelta"
                                        ? "No hay incidencias resueltas"

                                        : "No hay incidencias"
                            }

                        </h3>

                    </div>

                ) : (

                    incidenciasFiltradas.map(
                        incidencia => {

                            const usuarioAsignado =
                                obtenerUsuarioAsignado(incidencia);

                            return (

                                <div
                                    key={incidencia.id}
                                    className="incidencia"
                                    onClick={() =>
                                        onSeleccionar?.(incidencia)
                                    }
                                >

                                    {/* ========================= */}
                                    {/* CABECERA */}
                                    {/* ========================= */}

                                    <div className="incidencia-cabecera">

                                        <div className="incidencia-titulo">

                                            <span
                                                className={
                                                    `indicador-gravedad ${
                                                        obtenerClaseGravedad(
                                                            incidencia.gravedad
                                                        )
                                                    }`
                                                }
                                            />

                                            <h3>
                                                {incidencia.nombre}
                                            </h3>

                                        </div>

                                        <span className="incidencia-hora">
                                            {incidencia.createdAt}
                                        </span>

                                    </div>

                                    {/* ========================= */}
                                    {/* GRAVEDAD */}
                                    {/* ========================= */}

                                    <div className="incidencia-gravedad">

                                        {incidencia.gravedad}

                                    </div>

                                    {/* ========================= */}
                                    {/* UBICACIÓN */}
                                    {/* ========================= */}

                                    <div className="incidencia-ubicacion">
                                        <img src={locationIcon} alt="" className="incidencia-icono" />
                                        {incidencia.ubicacion}
                                    </div>

                                    {/* ========================= */}
                                    {/* DESCRIPCIÓN */}
                                    {/* ========================= */}

                                    <p className="incidencia-descripcion">

                                        {incidencia.descripcion}

                                    </p>

                                    {/* ========================= */}
                                    {/* FOOTER */}
                                    {/* ========================= */}

                                    <div className="incidencia-footer">

                                        <span>
                                            {incidencia.ciudad}
                                        </span>

                                        <span
                                            className={
                                                obtenerClaseEstado(
                                                    incidencia.estado
                                                )
                                            }
                                        >
                                            {incidencia.estado}
                                        </span>

                                        {/* ========================= */}
                                        {/* ASIGNACIÓN */}
                                        {/* ========================= */}

                                        {incidencia.estado?.toLowerCase() === "resuelta" ? (
                                            <span className="incidencia-asignada">
                                                <img src={personIcon} alt="" className="incidencia-icono" />
                                                Resuelta
                                            </span>
                                        ) : usuarioAsignado ? (
                                            <span className="incidencia-asignada">
                                                <img src={personIcon} alt="" className="incidencia-icono" />
                                                Asignada
                                            </span>
                                        ) : (
                                            <span className="incidencia-sin-asignar">
                                                <img src={warningIcon} alt="" className="incidencia-icono" />
                                                Sin asignar
                                            </span>
                                        )}

                                    </div>

                                </div>

                            );

                        }
                    )

                )}

            </div>

        </div>

    );

}
