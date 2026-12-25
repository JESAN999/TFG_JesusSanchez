import { useState } from "react";
import { stylesFormularioUsuario } from "../styles/stylesComponentes/formularioUsuarioStyle.js";

import { TIPOS_POR_UNIDAD } from "../constants/tipos.js";

export default function FormularioUsuarioPagina({

    titulo,
    textoBoton,

}) {

    const [nombreUsuario, setNombreUsuario] = useState("");
    const [nombreCompleto, setNombreCompleto] = useState("");
    const [password, setPassword] = useState("");
    const [telefono, setTelefono] = useState("");
    const [rol, setRol] = useState("user");
    const [unidad, setUnidad] = useState("");
    const [tipoOperativo, setTipoOperativo] = useState("");

    const handleUnidadChange = (e) => {

        const nuevaUnidad = e.target.value;

        setUnidad(nuevaUnidad);

        const tipos = TIPOS_POR_UNIDAD[nuevaUnidad] || [];

        setTipoOperativo(
            tipos.length > 0 ? tipos[0] : ""
        );

    };

    return (

        <div style={stylesFormularioUsuario.page}>

            <div style={stylesFormularioUsuario.cabecera}>
                <h1 style={stylesFormularioUsuario.title}>{titulo}</h1>
            </div>

            <div style={stylesFormularioUsuario.contenido}>
                <div style={stylesFormularioUsuario.layoutDosColumnas}>

                {/* COLUMNA IZQUIERDA: identidad y credenciales */}
                <div style={stylesFormularioUsuario.columna}>
                    <input
                    className="input-filtro"
                    placeholder="Nombre de usuario"
                    value={nombreUsuario}
                    onChange={(e) => setNombreUsuario(e.target.value)}
                    style={stylesFormularioUsuario.input}
                    />

                    <input
                    className="input-filtro"
                    placeholder="Nombre completo"
                    value={nombreCompleto}
                    onChange={(e) => setNombreCompleto(e.target.value)}
                    style={stylesFormularioUsuario.input}
                    />

                    <input
                    className="input-filtro"
                    type="password"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={stylesFormularioUsuario.input}
                    />

                    <input
                    className="input-filtro"
                    placeholder="Teléfono"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    style={stylesFormularioUsuario.input}
                    />
                </div>

                {/* COLUMNA DERECHA: rol y unidad operativa */}
                <div style={stylesFormularioUsuario.columna}>
                    <select
                    className="select-filtro"
                    value={rol}
                    onChange={(e) => setRol(e.target.value)}
                    style={stylesFormularioUsuario.select}
                    >
                    <option value="user">Usuario</option>
                    <option value="coor">Coordinador</option>
                    <option value="admin">Administrador</option>
                    </select>

                    <select
                    className="select-filtro"
                    value={unidad}
                    onChange={handleUnidadChange}
                    style={stylesFormularioUsuario.select}
                    >
                    <option value="">Seleccione una unidad</option>
                    <option value="ambulancia">Ambulancia</option>
                    <option value="hospital">Hospital</option>
                    <option value="centro_salud">Centro de Salud</option>
                    </select>

                    <select
                    className="select-filtro"
                    value={tipoOperativo}
                    onChange={(e) => setTipoOperativo(e.target.value)}
                    disabled={!unidad}
                    style={{
                        ...stylesFormularioUsuario.select,
                        ...(!unidad ? stylesFormularioUsuario.selectDeshabilitado : {}),
                    }}
                    >
                    {(TIPOS_POR_UNIDAD[unidad] || []).map((tipo) => (
                        <option key={tipo} value={tipo}>
                        {tipo}
                        </option>
                    ))}
                    </select>
                </div>

                </div>

                <div style={stylesFormularioUsuario.buttonContainer}>
                <button className="boton-formulario" style={stylesFormularioUsuario.button} onClick={guardar}>
                    {textoBoton}
                </button>
                </div>
            </div>

            </div>

    );

}
