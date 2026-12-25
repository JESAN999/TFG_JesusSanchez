import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import usuarioService from "../services/userService";
import FormularioUsuarioPagina from "../components/FormularioUsuarioPagina";

export default function EditarUsuario() {

    const { id } = useParams();
    const navigate = useNavigate();

    /* ===================== ESTADOS ===================== */

    const [nombreUsuario, setNombreUsuario] = useState("");
    const [nombreCompleto, setNombreCompleto] = useState("");
    const [password, setPassword] = useState("");
    const [telefono, setTelefono] = useState("");
    const [rol, setRol] = useState("user");
    const [unidad, setUnidad] = useState("");
    const [tipoOperativo, setTipoOperativo] = useState("");

    /* ===================== CARGA ===================== */

    useEffect(() => {

        const cargar = async () => {

            try {

                const data = await usuarioService.getById(id);

                setNombreUsuario(data.nombreUsuario || "");
                setNombreCompleto(data.nombreCompleto || "");
                setPassword(data.password || "");
                setTelefono(data.telefono || "");
                setRol(data.rol || "user");
                setUnidad(data.unidad || "");
                setTipoOperativo(data.tipoOperativo || "");

            }
            catch (err) {

                console.error(err);

            }

        };

        cargar();

    }, [id]);

    /* ===================== GUARDAR ===================== */

    const guardarCambios = async () => {

        const editado = {
            id,
            nombreUsuario,
            nombreCompleto,
            password,
            telefono,
            rol,
            unidad,
            tipoOperativo,
            updatedAt: new Date().toISOString()
        };

        try {

            await usuarioService.edit(id, editado);

            navigate(-1);

        }
        catch (err) {

            console.error(err);

        }

    };

    /* ===================== UI ===================== */

    return (

        <FormularioUsuarioPagina

            titulo={"Editar Usuario"}
            textoBoton={"Guardar Cambios"}

            nombreUsuario={nombreUsuario}
            setNombreUsuario={setNombreUsuario}

            nombreCompleto={nombreCompleto}
            setNombreCompleto={setNombreCompleto}

            password={password}
            setPassword={setPassword}

            telefono={telefono}
            setTelefono={setTelefono}

            rol={rol}
            setRol={setRol}

            unidad={unidad}
            setUnidad={setUnidad}

            tipoOperativo={tipoOperativo}
            setTipoOperativo={setTipoOperativo}

            onGuardar={guardarCambios}

        />

    );

}
