import { useEffect, useState } from "react";
import ModalSpeechIncidencia from "../components/ModalIncidencia";
import { procesarIncidenciaVoz } from "../services/qwenService";

import { CAUSAS } from "../constants/causas";
import { API_BASE } from "../config";

import locationIcon from "../assets/icons/pin_filled.png";
import micIcon from "../assets/icons/mic_filled.png";
import "../styles/CSS/stylesPantallas/formularioIncidencia.css";

export default function FormularioIncidencia({
    incidencia = null,
    onGuardar,
    onCancelar
}) {
    const [mostrarSpeech, setMostrarSpeech] = useState(false);

    const [formulario, setFormulario] = useState({

        Nombre: "",
        Gravedad: "Baja",
        Descripcion: "",
        ImagenBase64: "",
        Ubicacion: "",
        Pais: "España",
        Provincia: "",
        Ciudad: "",
        Latitud: "",
        Longitud: "",
        Causa: "",
        Estado: "Activa"

    });

    // =====================================================
    // CARGAR INCIDENCIA PARA EDITAR
    // =====================================================

    useEffect(() => {

        if (!incidencia) {

            setFormulario({
                Nombre: "",
                Gravedad: "Baja",
                Descripcion: "",
                ImagenBase64: "",
                Ubicacion: "",
                Pais: "España",
                Provincia: "",
                Ciudad: "",
                Latitud: "",
                Longitud: "",
                Causa: "",
                Estado: "Activa"

            });

            return;
        }

        setFormulario({

            Nombre: incidencia.Nombre ?? "",
            Gravedad: incidencia.Gravedad ?? "Baja",
            Descripcion: incidencia.Descripcion ?? "",
            ImagenBase64: incidencia.ImagenBase64 ?? "",
            Ubicacion: incidencia.Ubicacion ?? "",
            Pais: incidencia.Pais ?? "España",
            Provincia: incidencia.Provincia ?? "",
            Ciudad: incidencia.Ciudad ?? "",
            Latitud: incidencia.Latitud ?? "",
            Longitud: incidencia.Longitud ?? "",
            Causa: incidencia.Causa ?? "",
            Estado: incidencia.Estado ?? "Activa"

        });

    }, [incidencia]);

    // =====================================================
    // CAMBIAR CAMPO
    // =====================================================

    const cambiarCampo = (campo, valor) => {

        setFormulario(prev => ({
            ...prev,
            [campo]: valor
        }));

    };

    // =====================================================
    // GUARDAR
    // =====================================================

    const guardar = (e) => {

        e.preventDefault();

        const datos = {

            ...formulario,
            Estado: "Activa",
            Latitud:
                formulario.Latitud === ""
                    ? null
                    : Number(formulario.Latitud),

            Longitud:
                formulario.Longitud === ""
                    ? null
                    : Number(formulario.Longitud)

        };

        if (incidencia) {

            datos.Id = incidencia.Id;
            datos._rev = incidencia._rev;
            datos.CreatedAt = incidencia.CreatedAt;
            datos.CreatedBy = incidencia.CreatedBy;

        }

        onGuardar(datos);

    };

    const obtenerCoordenadas = async () => {

        if (!formulario.Ubicacion.trim()) {
            alert("Introduce una dirección.");
            return;
        }

        try {

            const response = await fetch(
                `${API_BASE}/api/heridos/Geocodificar`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        Ubicacion: formulario.Ubicacion,
                        Ciudad: formulario.Ciudad,
                        Provincia: formulario.Provincia,
                        Pais: formulario.Pais
                    })
                }
            );

            if (!response.ok) {
                alert("No se ha podido encontrar la ubicación.");
                return;
            }

            const datos = await response.json();

            cambiarCampo(
                "Latitud",
                datos.latitud
            );

            cambiarCampo(
                "Longitud",
                datos.longitud
            );

        } catch (error) {

            console.error(
                "Error obteniendo coordenadas:",
                error
            );

            alert(
                "Error al obtener la ubicación."
            );
        }
    };

    const procesarTextoVoz = async (texto) => {

        try {

            const resultado =
                await procesarIncidenciaVoz(texto);

             setFormulario(prev => {

                return {
                    ...prev,

                    Nombre: resultado.nombre ?? prev.Nombre,
                    Gravedad: resultado.gravedad ?? prev.Gravedad,
                    Causa: resultado.causa ?? prev.Causa,
                    Descripcion: resultado.descripcion ?? prev.Descripcion,
                    Ubicacion: resultado.ubicacion ?? prev.Ubicacion
                };
            });

            setMostrarSpeech(false);

        } catch (error) {

            console.error(
                "Error procesando incidencia con Qwen:",
                error
            );

        }

    };

    return (

        <div className="formulario-incidencia">

            <div className="formulario-incidencia-header">

                <div>

                    <h2>
                        {incidencia
                            ? "Editar incidencia"
                            : "Crear incidencia"
                        }
                    </h2>

                    <p>
                        {incidencia
                            ? "Modifica los datos de la incidencia"
                            : "Introduce los datos de la nueva incidencia"
                        }
                    </p>

                </div>

            </div>

            <form onSubmit={guardar}>

                {/* ========================================= */}
                {/* INFORMACIÓN PRINCIPAL */}
                {/* ========================================= */}

                <div className="formulario-seccion">

                    <h3>
                        Información de la incidencia
                    </h3>

                    <div className="campo">

                        <label>
                            Nombre
                        </label>

                        <input
                            type="text"
                            value={formulario.Nombre}
                            onChange={e =>
                                cambiarCampo(
                                    "Nombre",
                                    e.target.value
                                )
                            }
                            placeholder="Nombre de la incidencia"
                            required
                        />

                    </div>

                    <div className="campo">

                        <label>
                            Gravedad
                        </label>

                        <select
                            value={formulario.Gravedad}
                            onChange={e =>
                                cambiarCampo(
                                    "Gravedad",
                                    e.target.value
                                )
                            }
                        >

                            <option value="Baja">
                                Baja
                            </option>

                            <option value="Media">
                                Media
                            </option>

                            <option value="Alta">
                                Alta
                            </option>

                        </select>

                    </div>

                    <div className="campo">

                        <label>
                            Causa
                        </label>
                        <select
                            className="select-filtro"
                            value={formulario.Causa}
                            onChange={e => cambiarCampo("Causa", e.target.value)}
                        >
                            <option value="">Elige una causa</option>
                            {CAUSAS.map((c) => (
                            <option key={c.value} value={c.value} disabled={c.enabled === false}>
                                {c.label}
                            </option>
                            ))}
                        </select>

                    </div>

                    <div className="campo">

                        <label>
                            Descripción
                        </label>

                        <textarea
                            value={formulario.Descripcion}
                            onChange={e =>
                                cambiarCampo(
                                    "Descripcion",
                                    e.target.value
                                )
                            }
                            placeholder="Descripción de la incidencia"
                            rows={5}
                        />

                    </div>

                    <button
                        type="button"
                        className="buttonSTT"
                        onClick={() => setMostrarSpeech(true)}
                    >
                        <img src={micIcon} alt="" className="buttonSTT-icono" />
                        Rellenar mediante voz
                    </button>

                </div>

                {/* ========================================= */}
                {/* UBICACIÓN */}
                {/* ========================================= */}

                <div className="formulario-seccion">

                    <h3>
                        Ubicación
                    </h3>

                    <div className="campo">

                        <label>
                            Dirección / ubicación
                        </label>

                        <div className="campo-ubicacion">

                            <input
                                type="text"
                                value={formulario.Ubicacion}
                                onChange={e =>
                                    cambiarCampo(
                                        "Ubicacion",
                                        e.target.value
                                    )
                                }
                                placeholder="Ej. Calle Mayor 10"
                            />

                            <button
                                type="button"
                                className="buttonReverseGeocoding"
                                onClick={obtenerCoordenadas}
                            >
                                <img src={locationIcon} alt="" className="buttonReverseGeocoding-icono" />
                                Obtener ubicación
                            </button>
                        </div>

                    </div>

                    <div className="formulario-fila">

                        <div className="campo">

                            <label>
                                País
                            </label>

                            <input
                                type="text"
                                value={formulario.Pais}
                                onChange={e =>
                                    cambiarCampo(
                                        "Pais",
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                        <div className="campo">

                            <label>
                                Provincia
                            </label>

                            <input
                                type="text"
                                value={formulario.Provincia}
                                onChange={e =>
                                    cambiarCampo(
                                        "Provincia",
                                        e.target.value
                                    )
                                }
                                placeholder="Alicante"
                            />

                        </div>

                        <div className="campo">

                            <label>
                                Ciudad
                            </label>

                            <input
                                type="text"
                                value={formulario.Ciudad}
                                onChange={e =>
                                    cambiarCampo(
                                        "Ciudad",
                                        e.target.value
                                    )
                                }
                                placeholder="Elche"
                            />

                        </div>

                    </div>

                    <div className="formulario-fila">

                        <div className="campo">

                            <label>
                                Latitud
                            </label>

                            <input
                                type="number"
                                step="any"
                                value={formulario.Latitud}
                                onChange={e =>
                                    cambiarCampo(
                                        "Latitud",
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                        <div className="campo">

                            <label>
                                Longitud
                            </label>

                            <input
                                type="number"
                                step="any"
                                value={formulario.Longitud}
                                onChange={e =>
                                    cambiarCampo(
                                        "Longitud",
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                    </div>

                </div>

                {/* ========================================= */}
                {/* ESTADO */}
                {/* ========================================= */}

                {incidencia && (

                    <div className="formulario-seccion">

                        <h3>
                            Estado
                        </h3>

                        <div className="campo">

                            <label>
                                Estado de la incidencia
                            </label>

                            <select
                                value={formulario.Estado}
                                onChange={e =>
                                    cambiarCampo(
                                        "Estado",
                                        e.target.value
                                    )
                                }
                            >

                                <option value="Activa">
                                    Activa
                                </option>

                                <option value="EnProceso">
                                    En proceso
                                </option>

                                <option value="Resuelta">
                                    Resuelta
                                </option>

                            </select>

                        </div>

                    </div>

                )}

                {/* ========================================= */}
                {/* BOTONES */}
                {/* ========================================= */}

                <div className="formulario-botones">

                    <button
                        type="button"
                        onClick={onCancelar}
                    >
                        Cancelar
                    </button>

                    <button type="submit">

                        {incidencia
                            ? "Guardar cambios"
                            : "Crear incidencia"
                        }

                    </button>

                </div>

            </form>

            {mostrarSpeech && (

                <ModalSpeechIncidencia
                    onProcesar={procesarTextoVoz}
                    onCerrar={() => setMostrarSpeech(false)}
                />

            )}

        </div>

    );

}
