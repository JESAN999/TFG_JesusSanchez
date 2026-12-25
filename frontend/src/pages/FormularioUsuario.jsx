import { useEffect, useState } from "react";

import { TIPOS_POR_UNIDAD } from "../constants/tipos";

import "../styles/CSS/stylesPantallas/formularioUsuario.css";

export default function FormularioUsuario({
    usuario,
    onGuardar,
    onCancelar
}) {

    const [dragActive, setDragActive] = useState(false);

    const [formulario, setFormulario] = useState({
        nombreUsuario: "",
        password: "",
        nombreCompleto: "",
        rol: "operativo",
        unidad: "",
        tipoOperativo: "",
        telefono:"",
        fotoPerfil: null,
        estado: "Disponible",
    });

    const toBase64 = (file) => {
        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.readAsDataURL(file);

            reader.onload = () => {

                const resultado = reader.result;

                // Quitamos "data:image/jpeg;base64,"
                // y dejamos únicamente el Base64
                resolve(resultado.split(",")[1]);

            };

            reader.onerror = error => reject(error);

        });
    };

    const handleSeleccionImagen = async (e) => {

        const file = e.target.files[0];

        if (!file) return;

        try {

            const base64 = await toBase64(file);

            cambiarCampo("fotoPerfil", base64);

        } catch (error) {

            console.error("Error convirtiendo imagen:", error);

        }

    };

    const handleDrop = async (e) => {

        e.preventDefault();

        setDragActive(false);

        const file = e.dataTransfer.files[0];

        if (!file) return;

        try {

            const base64 = await toBase64(file);

            cambiarCampo("fotoPerfil", base64);

        } catch (error) {

            console.error("Error convirtiendo imagen:", error);

        }

    };

    const handleDragOver = (e) => {

        e.preventDefault();

        setDragActive(true);

    };

    const handleDragLeave = () => {

        setDragActive(false);

    };

    useEffect(() => {
        if (usuario) {
            setFormulario(usuario);

        }

    }, [usuario]);

    const cambiarCampo = (campo, valor) => {

        setFormulario(prev => ({
            ...prev,
            [campo]: valor
        }));

    };

    const guardar = (e) => {

        e.preventDefault();

        onGuardar(formulario);

    };

    return (

        <form
            className="formulario-usuario"
            onSubmit={guardar}
        >

            <h2>
                {usuario
                    ? "Editar usuario"
                    : "Crear usuario"
                }
            </h2>

            <label>
                Nombre de usuario

                <input
                    type="text"
                    value={formulario.nombreUsuario}
                    onChange={e =>
                        cambiarCampo(
                            "nombreUsuario",
                            e.target.value
                        )
                    }
                />

            </label>

            <label>
                Nombre completo

                <input
                    type="text"
                    value={formulario.nombreCompleto}
                    onChange={e =>
                        cambiarCampo(
                            "nombreCompleto",
                            e.target.value
                        )
                    }
                />

            </label>

            <label>
                Foto de perfil

                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`foto-dropzone ${
                        dragActive ? "foto-dropzone-activa" : ""
                    }`}
                >

                    {formulario.fotoPerfil ? (

                        <>

                            <img
                                src={
                                    formulario.fotoPerfil.startsWith("data:")
                                        ? formulario.fotoPerfil
                                        : `data:image/jpeg;base64,${formulario.fotoPerfil}`
                                }
                                alt="Foto de perfil"
                                className="foto-preview"
                            />

                            <label className="foto-cambiar">

                                Cambiar imagen

                                <input
                                    type="file"
                                    accept="image/*"
                                    style={{ display: "none" }}
                                    onChange={handleSeleccionImagen}
                                />

                            </label>

                        </>

                    ) : (

                        <>

                            <span>
                                Arrastra una imagen aquí
                            </span>

                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleSeleccionImagen}
                            />

                        </>

                    )}

                </div>

            </label>

            <label>
                Contraseña

                <input
                    type="password"
                    value={formulario.password}
                    onChange={e =>
                        cambiarCampo(
                            "password",
                            e.target.value
                        )
                    }
                    placeholder={
                        usuario
                            ? "Dejar vacío para mantenerla"
                            : ""
                    }
                />

            </label>

            <label>
                Rol

                <select
                    value={formulario.rol}
                    onChange={e =>
                        cambiarCampo(
                            "rol",
                            e.target.value
                        )
                    }
                >

                    <option value="operativo">
                        Operativo
                    </option>

                    <option value="admin">
                        Administrador
                    </option>

                </select>

            </label>

            <label>
                Unidad

                <select
                    value={formulario.unidad}
                    onChange={e => {

                        const unidad = e.target.value;

                        cambiarCampo("unidad", unidad);

                        const tipos = TIPOS_POR_UNIDAD[unidad] || [];

                        cambiarCampo(
                            "tipoOperativo",
                            tipos.length > 0 ? tipos[0] : ""
                        );

                    }}
                >
                    <option value="">Seleccione una unidad</option>

                    <option value="ambulancia">
                        Ambulancia
                    </option>

                    <option value="hospital">
                        Hospital
                    </option>

                    <option value="centro_salud">
                        Centro de Salud
                    </option>

                </select>

            </label>

            <label>
                Tipo operativo

                    <select
                        value={formulario.tipoOperativo}
                        onChange={e =>
                            cambiarCampo(
                                "tipoOperativo",
                                e.target.value
                            )
                        }
                        disabled={!formulario.unidad}
                    >
                        {(TIPOS_POR_UNIDAD[formulario.unidad] || []).map(
                            (tipo) => (
                                <option
                                    key={tipo}
                                    value={tipo}
                                >
                                    {tipo}
                                </option>
                            )
                        )}
                    </select>

            </label>

            <label>
                Estado

                <select
                    value={formulario.estado}
                    onChange={e =>
                        cambiarCampo(
                            "estado",
                            e.target.value
                        )
                    }
                >

                    <option value="Disponible">
                        Disponible
                    </option>

                    <option value="EnServicio">
                        En servicio
                    </option>

                    <option value="FueraServicio">
                        Fuera de servicio
                    </option>

                </select>

            </label>

            <label>
                Teléfono

                <input
                    type="text"
                    value={formulario.telefono}
                    onChange={e =>
                        cambiarCampo(
                            "telefono",
                            e.target.value
                        )
                    }
                />

            </label>

            <div className="formulario-acciones">

                <button
                    type="button"
                    onClick={onCancelar}
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                >
                    Guardar
                </button>

            </div>

        </form>

    );

}
