import { useEffect, useState } from "react";
import connection from "../services/signalService";

import {
    MapContainer,
    TileLayer,
    Marker,
    Popup
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import "../styles/CSS/stylesComponentes/mapaIncidencias.css";

export default function MapaIncidencias({
    incidencias,
    usuarios,
    setUsuarios,
    tipoMarkers = "incidencias",
    onSeleccionarUsuario,
    onSeleccionarIncidencia
}) {
    const [ahora, setAhora] = useState(() => Date.now());

    const iconoIncidencia = new L.Icon({
        iconUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

        iconRetinaUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

        shadowUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });

    const crearIconoUsuario = (usuario) => {
        const imagen = usuario.fotoPerfil
            ? `data:image/jpeg;base64,${usuario.fotoPerfil}`
            : null;

        return L.divIcon({
            className: "usuario-marker",
            html: imagen
                ? `<img src="${imagen}" />`
                : `<div>${usuario.nombreCompleto?.charAt(0) ?? "U"}</div>`,
            iconSize: [35, 35],
            iconAnchor: [17.5, 35]
        });

    };

    // =====================================================
    // RECIBIR UBICACIÓN DESDE SIGNALR
    // =====================================================

    useEffect(() => {

        if (!connection) {
            console.error("SignalR: conexión no disponible");
            return;
        }

        const actualizarUbicacion = (ubicacion) => {

            setUsuarios(prev => {

                const usuarioEncontrado = prev.find(
                    usuario =>
                        String(usuario.id) ===
                        String(ubicacion.usuarioId)
                );

                if (!usuarioEncontrado) {

                    return prev;
                }

                return prev.map(usuario =>
                    String(usuario.id) ===
                    String(ubicacion.usuarioId)
                        ? {
                            ...usuario,
                            latitud: ubicacion.latitud,
                            longitud: ubicacion.longitud,
                            ultimaUbicacion: Date.now(),
                        }
                        : usuario
                );

            });

        };

        connection.on(
            "UbicacionUsuario",
            actualizarUbicacion
        );

        return () => {

            connection.off(
                "UbicacionUsuario",
                actualizarUbicacion
            );

        };

    }, [setUsuarios]);

    useEffect(() => {

        const intervalo = setInterval(() => {
            setAhora(Date.now());
        }, 5000);

        return () => clearInterval(intervalo);

    }, []);

    return (

        <MapContainer
            center={[38.3452, -0.481]}
            zoom={14}
            style={{
                width: "100%",
                height: "100%"
            }}
        >

            <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* ========================= */}
            {/* INCIDENCIAS */}
            {/* ========================= */}

                {(tipoMarkers === "incidencias" || tipoMarkers === "todos") &&
                    incidencias
                        .filter(incidencia =>
                            incidencia.latitud != null &&
                            incidencia.longitud != null
                        )
                        .map((incidencia) => (

                            <Marker
                                key={incidencia.id}
                                position={[
                                    incidencia.latitud,
                                    incidencia.longitud
                                ]}
                                icon={iconoIncidencia}
                            >

                                <Popup>

                                    <strong>
                                        {incidencia.nombre}
                                    </strong>

                                    <p>
                                        Gravedad: {incidencia.gravedad}
                                    </p>

                                    <p>
                                        {incidencia.descripcion}
                                    </p>

                                    <p>
                                        📍 {incidencia.ubicacion}
                                    </p>

                                    <p>
                                        {incidencia.estado}
                                    </p>

                                    {incidencia.estado === "Activa" && (

                                        <button
                                            className="popup-boton-asignar"
                                            onClick={() => onSeleccionarIncidencia(incidencia)}
                                        >
                                            Asignar trabajador
                                        </button>

                                    )}

                                </Popup>

                            </Marker>

                        ))
                }

            {/* ========================= */}
            {/* USUARIOS */}
            {/* ========================= */}

            {(tipoMarkers === "usuarios" || tipoMarkers === "todos") &&
                usuarios.filter(usuario =>
                    usuario.latitud != null &&
                    usuario.longitud != null &&
                    usuario.ultimaUbicacion &&
                    ahora - usuario.ultimaUbicacion < 60000
                )
                .map((usuario) => (

                    <Marker
                        key={usuario.id}
                        position={[
                            usuario.latitud,
                            usuario.longitud
                        ]}
                        icon={crearIconoUsuario(usuario)}
                    >

                        <Popup>

                            <strong>
                                {usuario.nombreCompleto}
                            </strong>

                            <p>
                                @{usuario.nombreUsuario}
                            </p>

                            <p>
                                {usuario.unidad}
                            </p>

                            <p>
                                {usuario.tipoOperativo}
                            </p>

                            {usuario.rol === "operativo" &&
                            usuario.estado === "Disponible" &&
                            !usuario.idIncidencia && (

                                <button
                                    className="popup-boton-asignar"
                                    onClick={() => {
                                        onSeleccionarUsuario?.(usuario);
                                    }}
                                >
                                    Asignar incidencia
                                </button>

                            )}

                        </Popup>

                    </Marker>

                ))
            }

        </MapContainer>

    );

}
