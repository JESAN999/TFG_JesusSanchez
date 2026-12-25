import { useUsuarios } from "../context/UsuariosContext";
import { useHeridos } from "../context/HeridosContext";

import "../styles/CSS/stylesComponentes/modalAsignarIncidencia.css";

export default function ModalAsignarIncidencia({
    incidencia,
    usuario,
    onAsignar,
    onCerrar
}) {

    const { usuarios } = useUsuarios();
    const { heridos } = useHeridos();
    const modoUsuario = !!usuario;

    const trabajadoresDisponibles = usuarios.filter(usuario =>
        usuario.rol === "operativo" &&
        usuario.unidad === "ambulancia" &&
        usuario.estado === "Disponible" &&
        !usuario.idIncidencia
    );

    const incidenciasDisponibles = heridos.filter(
        incidencia => incidencia.estado === "Activa"
    );

    return (

        <div className="modal-overlay">

            <div className="modal-asignar">

                {/* ========================= */}
                {/* CABECERA */}
                {/* ========================= */}

                <div className="modal-header">

                    <div>

                        <h2>
                            {modoUsuario
                                ? "Asignar incidencia"
                                : "Asignar trabajador"
                            }
                        </h2>

                        <span>
                            {modoUsuario
                                ? `Trabajador: ${usuario?.nombreCompleto}`
                                : incidencia?.nombre
                            }
                        </span>

                    </div>

                    <button
                        className="modal-cerrar"
                        onClick={onCerrar}
                    >
                        ×
                    </button>

                </div>

                {/* ========================= */}
                {/* INFORMACIÓN */}
                {/* ========================= */}

                <div className="modal-incidencia">

                    {modoUsuario ? (

                        <>
                            <p>
                                Usuario: @{usuario?.nombreUsuario}
                            </p>

                            <p>
                                {usuario?.unidad}
                            </p>

                            <p>
                                {usuario?.tipoOperativo}
                            </p>
                        </>

                    ) : (

                        <>
                            <span>
                                {incidencia?.gravedad}
                            </span>

                            <p>
                                {incidencia?.ubicacion}
                            </p>
                        </>

                    )}

                </div>

                {/* ========================= */}
                {/* CONTENIDO */}
                {/* ========================= */}

                <div className="modal-contenido">

                    {modoUsuario ? (

                        <>
                            <h3>
                                Incidencias disponibles
                            </h3>

                            {incidenciasDisponibles.length === 0 ? (

                                <div className="sin-trabajadores">

                                    <span>
                                        📋
                                    </span>

                                    <p>
                                        No hay incidencias activas disponibles.
                                    </p>

                                </div>

                            ) : (

                                <div className="trabajadores-disponibles">

                                    {incidenciasDisponibles.map(incidencia => (

                                        <div
                                            className="trabajador-item"
                                            key={incidencia.id}
                                        >

                                            <div className="trabajador-datos">

                                                <strong>
                                                    {incidencia.nombre}
                                                </strong>

                                                <span>
                                                    {incidencia.gravedad}
                                                </span>

                                                <small>
                                                    {incidencia.ubicacion}
                                                </small>

                                            </div>

                                            <button
                                                onClick={() =>
                                                    onAsignar(usuario, incidencia)
                                                }
                                            >
                                                Asignar
                                            </button>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </>

                    ) : (

                        <>
                            <h3>
                                Trabajadores disponibles
                            </h3>

                            {trabajadoresDisponibles.length === 0 ? (

                                <div className="sin-trabajadores">

                                    <span>
                                        👤
                                    </span>

                                    <p>
                                        No hay trabajadores operativos
                                        disponibles.
                                    </p>

                                </div>

                            ) : (

                                <div className="trabajadores-disponibles">

                                    {trabajadoresDisponibles.map(usuario => (

                                        <div
                                            className="trabajador-item"
                                            key={usuario.id}
                                        >

                                            <div className="trabajador-info">

                                                <div className="trabajador-avatar">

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

                                                <div className="trabajador-datos">

                                                    <strong>
                                                        {usuario.nombreCompleto}
                                                    </strong>

                                                    <span>
                                                        @{usuario.nombreUsuario}
                                                    </span>

                                                    <small>
                                                        {usuario.unidad}
                                                        {" · "}
                                                        {usuario.tipoOperativo}
                                                    </small>

                                                </div>

                                            </div>

                                            <button
                                                onClick={() =>
                                                    onAsignar(usuario, incidencia)
                                                }
                                            >
                                                Asignar
                                            </button>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </>

                    )}

                </div>
                {/* ========================= */}
                {/* FOOTER */}
                {/* ========================= */}

                <div className="modal-footer">

                    <button
                        onClick={onCerrar}
                    >
                        Cancelar
                    </button>

                </div>

            </div>

        </div>

    );

}
