import { useState } from "react";

import ListaUsuarios from "../components/ListaUsuarios";
import FormularioUsuario from "../pages/FormularioUsuario";
import usuarioService from "../services/userService";
import { useUsuarios } from "../context/UsuariosContext";

import "../styles/CSS/stylesPantallas/usuarios.css";

export default function Usuarios() {

    const { setUsuarios } = useUsuarios();

    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);

    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    const crearUsuario = () => {

        setUsuarioSeleccionado(null);
        setMostrarFormulario(true);

    };

    const editarUsuario = (usuario) => {
        setUsuarioSeleccionado(usuario);
        setMostrarFormulario(true);

    };

    const guardarUsuario = async (usuario) => {

        if (usuario.id) {
            // EDITAR
            await guardarCambios(usuario);

        } else {
            // CREAR
            await guardar(usuario);

        }

        setMostrarFormulario(false);
        setUsuarioSeleccionado(null);

    };

    const guardar = async (usuario) => {

        try {

            await usuarioService.create(usuario);

        }
        catch (err) {

            console.error(err);

        }

    };

    const guardarCambios = async (usuario) => {

        const editado = {
            ...usuario,
            updatedAt: new Date().toISOString()
        };

        try {
            await usuarioService.edit(editado.id, editado);

            setUsuarios(prev =>
                prev.map(usuario =>
                    usuario.id === editado.id
                        ? editado
                        : usuario
                )
            );

            setMostrarFormulario(false);
            setUsuarioSeleccionado(null);

        }
        catch (err) {

            console.error(err);

        }

    };

    const cancelarFormulario = () => {

        setMostrarFormulario(false);
        setUsuarioSeleccionado(null);

    };

    const desasignarIncidencia = async (id) => {
        usuarioService.desasignarIncidencia(id);
    }

    return (

        <div className="usuarios-page">

            <div className="usuarios-header">

                <div>

                    <h1>
                        Usuarios
                    </h1>

                    <p>
                        Gestión de trabajadores y personal operativo
                    </p>

                </div>

                <button
                    onClick={crearUsuario}
                >
                    + Crear usuario
                </button>

            </div>

            {mostrarFormulario ? (
                <FormularioUsuario
                    usuario={usuarioSeleccionado}
                    onGuardar={guardarUsuario}
                    onCancelar={cancelarFormulario}
                />

            ) : (

                <ListaUsuarios
                    onEditar={editarUsuario}
                    onDesasignar={desasignarIncidencia}
                />

            )}

        </div>

    );

}
