import { useState } from "react";
import { useUsuarios } from "../context/UsuariosContext";

import "../styles/CSS/stylesComponentes/listaUsuarios.css";

export default function ListaUsuarios({
    onEditar,
    modo = "gestion",
    onSeleccionar,
    onDesasignar
}) {

    const { usuarios } = useUsuarios();

    const [filtroEstado, setFiltroEstado] =
        useState("todos");

    const [filtroRol, setFiltroRol] =
        useState("todos");

    const usuariosFiltrados = usuarios.filter(usuario => {

        if (
            filtroEstado !== "todos" &&
            usuario.estado !== filtroEstado
        ) {
            return false;
        }

        if (
            filtroRol !== "todos" &&
            usuario.rol !== filtroRol
        ) {
            return false;
        }

        return true;

    });

    return (

        <div className="lista-usuarios">

            <div className="usuarios-filtros">

                <button
                    onClick={() =>
                        setFiltroEstado("todos")
                    }
                >
                    Todos
                </button>

                <button
                    onClick={() =>
                        setFiltroEstado("Disponible")
                    }
                >
                    Disponibles
                </button>

                <button
                    onClick={() =>
                        setFiltroEstado("Ocupado")
                    }
                >
                    Ocupado
                </button>

                <button
                    onClick={() =>
                        setFiltroEstado("EnServicio")
                    }
                >
                    En servicio
                </button>

                <select
                    value={filtroRol}
                    onChange={(e) =>
                        setFiltroRol(e.target.value)
                    }
                >

                    <option value="todos">
                        Todos los roles
                    </option>

                    <option value="admin">
                        Administradores
                    </option>

                    <option value="operativo">
                        Operativos
                    </option>

                </select>

            </div>

            <div className="usuarios-tabla">

                <div className="usuario-fila usuario-cabecera">

                    <span>
                        Usuario
                    </span>

                    <span>
                        Unidad
                    </span>

                    <span>
                        Tipo
                    </span>

                    <span>
                        Estado
                    </span>

                    <span>
                        Acciones
                    </span>

                </div>

                {usuariosFiltrados.map(usuario => (

                    <div
                        className="usuario-fila"
                        key={usuario.id}
                    >

                        <div className="usuario-info">

                            <div className="usuario-avatar">

                                {usuario.fotoPerfil ? (

                                    <img
                                        src={`data:image/jpeg;base64,${usuario.fotoPerfil}`}
                                        alt="Foto de perfil"
                                    />

                                ) : (

                                    usuario.nombreCompleto
                                        ?.charAt(0)
                                        .toUpperCase()

                                )}

                            </div>

                            <div>

                                <strong>
                                    {usuario.nombreCompleto}
                                </strong>

                                <span>
                                    @{usuario.nombreUsuario}
                                </span>

                            </div>

                        </div>

                        <span>
                            {usuario.unidad}
                        </span>

                        <span>
                            {usuario.tipoOperativo}
                        </span>

                        <span>
                            {usuario.estado}
                        </span>

                        <div className="usuario-acciones">

                            <button
                                className={modo === "asignacion" ? "boton-asignar" : "boton-editar"}
                                onClick={() => {
                                    if (modo === "asignacion") {
                                        onSeleccionar(usuario);
                                    } else {
                                        onEditar(usuario);
                                    }
                                }}
                            >
                                {modo === "asignacion" ? "Asignar" : "Editar"}
                            </button>

                            {usuario.idIncidencia && (
                                <button
                                    className="boton-desasignar"
                                    onClick={() => onDesasignar(usuario.id)}
                                >
                                    Desasignar
                                </button>
                            )}

                        </div>

                    </div>

                ))}

            </div>

            {usuariosFiltrados.length === 0 && (

                <div className="sin-usuarios">

                    No hay usuarios que coincidan
                    con los filtros.

                </div>

            )}

        </div>

    );

}
