import { API_BASE } from "../config";

const BASE_URL = `${API_BASE}/api/qwen/`;

export const procesarIncidenciaVoz = async (texto) => {

    const response = await fetch(
        `${BASE_URL}CrearIncidencia`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                texto
            })
        }
    );

    if (!response.ok) {

        const error =
            await response.text();

        throw new Error(error);

    }

    return await response.json();

};
