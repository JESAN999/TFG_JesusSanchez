import { useEffect, useRef, useState } from "react";

import "../styles/CSS/stylesComponentes/modalIncidencias.css";

export default function ModalSpeechIncidencia({
    onProcesar,
    onCerrar
}) {

    const [texto, setTexto] = useState("");
    const [escuchando, setEscuchando] = useState(false);
    const [soportado, setSoportado] = useState(true);

    const recognitionRef = useRef(null);

    // =====================================================
    // CONFIGURAR SPEECH TO TEXT
    // =====================================================

    useEffect(() => {

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {

            setSoportado(false);
            return;

        }

        const recognition = new SpeechRecognition();

        recognition.lang = "es-ES";

        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onstart = () => {

            setEscuchando(true);

        };

        recognition.onend = () => {

            setEscuchando(false);

        };

        recognition.onerror = (event) => {

            console.error(
                "Error Speech-to-Text:",
                event.error
            );

            setEscuchando(false);

        };

        recognition.onresult = (event) => {

            let textoReconocido = "";

            for (
                let i = 0;
                i < event.results.length;
                i++
            ) {

                textoReconocido +=
                    event.results[i][0].transcript;

            }

            setTexto(textoReconocido);

        };

        recognitionRef.current = recognition;

        // Empezar automáticamente al abrir el modal

        try {

            recognition.start();

        } catch (error) {

            console.error(
                "No se pudo iniciar Speech-to-Text:",
                error
            );

        }

        return () => {

            try {

                recognition.stop();

            } catch {
                // El reconocimiento ya estaba detenido
            }

            recognitionRef.current = null;

        };

    }, []);

    // =====================================================
    // DETENER
    // =====================================================

    const detener = () => {

        if (!recognitionRef.current)
            return;

        try {

            recognitionRef.current.stop();

        } catch {
                // El reconocimiento ya estaba detenido
            }

        setEscuchando(false);

    };

    // =====================================================
    // PROCESAR
    // =====================================================

    const procesar = () => {

        detener();

        const textoLimpio = texto
            .replace(/\[INTERINO\]/g, "")
            .trim();

        onProcesar(textoLimpio);

    };

    // =====================================================
    // CANCELAR
    // =====================================================

    const cancelar = () => {

        if (recognitionRef.current) {

            try {
                recognitionRef.current.stop();
            } catch {
                // El reconocimiento ya estaba detenido
            }

        }

        onCerrar();

    };

    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="modal-overlay">

            <div className="modal-speech">

                {/* ========================= */}
                {/* CABECERA */}
                {/* ========================= */}

                <div className="modal-speech-header">

                    <div>

                        <h2>
                            Crear incidencia mediante voz
                        </h2>

                        <p>
                            Describe la incidencia de forma natural.
                        </p>

                    </div>

                    <button
                        className="modal-cerrar"
                        onClick={cancelar}
                    >
                        ×
                    </button>

                </div>

                {/* ========================= */}
                {/* CONTENIDO */}
                {/* ========================= */}

                <div className="modal-speech-contenido">

                    {!soportado ? (

                        <div className="speech-error">

                            <strong>
                                Speech-to-Text no compatible
                            </strong>

                            <p>
                                Tu navegador no soporta el reconocimiento
                                de voz.
                            </p>

                        </div>

                    ) : (

                        <>

                            <div className="speech-estado">

                                <div
                                    className={
                                        escuchando
                                            ? "microfono escuchando"
                                            : "microfono"
                                    }
                                >
                                    🎙️
                                </div>

                                <div>

                                    <strong>

                                        {escuchando
                                            ? "Escuchando..."
                                            : "Micrófono detenido"
                                        }

                                    </strong>

                                    <span>
                                        {escuchando
                                            ? "Habla describiendo la incidencia"
                                            : "Puedes procesar el texto"
                                        }
                                    </span>

                                </div>

                            </div>

                            {/* ========================= */}
                            {/* TEXTO */}
                            {/* ========================= */}

                            <textarea
                                value={texto}
                                onChange={e => setTexto(e.target.value)}
                                placeholder="El texto reconocido aparecerá aquí..."
                                rows={8}
                            />

                            <small className="speech-ayuda">

                                Puedes corregir manualmente el texto
                                antes de procesarlo.

                            </small>

                        </>

                    )}

                </div>

                {/* ========================= */}
                {/* FOOTER */}
                {/* ========================= */}

                <div className="modal-speech-footer">

                    <button
                        type="button"
                        onClick={cancelar}
                    >
                        Cancelar
                    </button>

                    {escuchando && (

                        <button
                            type="button"
                            onClick={detener}
                        >
                            ⏹ Detener
                        </button>

                    )}

                    <button
                        type="button"
                        disabled={
                            !soportado ||
                            !texto.trim()
                        }
                        onClick={procesar}
                    >
                        ✓ Procesar texto
                    </button>

                </div>

            </div>

        </div>

    );

}
