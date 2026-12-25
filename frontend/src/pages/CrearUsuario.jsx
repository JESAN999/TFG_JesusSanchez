import { useState } from "react";
import { useNavigate } from "react-router-dom";

import usuarioService from "../services/userService";
import FormularioUsuarioPagina from "../components/FormularioUsuarioPagina";

export default function CrearUsuario() {

    const navigate = useNavigate();

    const [nombreUsuario, setNombreUsuario] = useState("");
    const [nombreCompleto, setNombreCompleto] = useState("");
    const [password, setPassword] = useState("");
    const [telefono, setTelefono] = useState("");
    const [rol, setRol] = useState("user");
    const [unidad, setUnidad] = useState("");
    const [tipoOperativo, setTipoOperativo] = useState("");

    const guardar = async () => {

        const nuevo = {

            id: Date.now().toString(),

            nombreUsuario,
            nombreCompleto,
            password,
            telefono,
            rol,
            unidad,
            tipoOperativo

        };

        try {

            await usuarioService.create(nuevo);

            navigate(-1);

        }
        catch (err) {

            console.error(err);

        }

    };

    return (

        <FormularioUsuarioPagina

            titulo={"Crear Usuario"}
            textoBoton={"Guardar"}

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

            onGuardar={guardar}

        />

    );

}
