using backend.Models;
using backend.Responses;
using backend.Dtos;
using System.Text;
using System.Text.Json;

namespace backend.Services
{
    public class QwenService
    {
        private static readonly HttpClient _client = new()
        {
            Timeout = TimeSpan.FromMinutes(5)
        };

        private readonly ILogger<QwenService> _logger;
        private readonly string _urlOllama;

        public QwenService(IConfiguration configuration, ILogger<QwenService> logger)
        {
            _logger = logger;
            _urlOllama = configuration["Servicios:Ollama"]!.TrimEnd('/');
        }

        public static readonly string[] CausasIA =
        {
            "accidente_trafico",
            "accidente_bici_patinete",
            "accidente_atropello",

            "traumatismo_caida_propia_altura",
            "traumatismo_precipitacion",
            "traumatismo_contusion_golpe",
            "traumatismo_corte_laceracion",
            "traumatismo_aplastamiento",
            "traumatismo_amputacion",
            "traumatismo_empalamiento",

            "violencia_arma_blanca",
            "violencia_arma_fuego",
            "violencia_agresion_fisica",
            "violencia_explosion",

            "respiracion_ahogamiento",
            "respiracion_asfixia",
            "respiracion_inhalacion_humos"
        };

        public async Task<List<Herido>> Transcribir(List<Herido> heridos)
        {
            string causasPrompt = string.Join("\n- ", CausasIA);
            foreach (var h in heridos)
            {
                if (string.IsNullOrWhiteSpace(h.Descripcion))
                    continue;

                var body = new
                {
                    model = "qwen3:8b",
                    stream = false,
                    messages = new[]
                    {
                        new
                        {
                            role = "system",
                            content = $@"
Eres un asistente especializado en emergencias sanitarias.

Analiza la descripción del paciente y extrae únicamente la información clínica relevante.

Devuelve EXCLUSIVAMENTE un JSON válido.

No escribas explicaciones.
No escribas Markdown.
No escribas ```json.
No añadas texto antes ni después del JSON.

El formato debe ser exactamente:

{{
  ""Nombre"": string | null,
  ""Gravedad"": ""Perfecto estado"" | ""Leve"" | ""Media"" | ""Alta"" | null,
  ""Descripcion"": string | null,
  ""Causa"": string | null
}}

Reglas:

- Nombre: solo si aparece explícitamente.
- Gravedad:
  - ""Perfecto estado"" si no presenta lesiones.
  - ""Leve"" para lesiones leves.
  - ""Media"" para lesiones importantes sin riesgo vital inmediato.
  - ""Alta"" para lesiones graves o riesgo vital.
- Descripcion: resume únicamente la información médica importante.

La propiedad ""Causa"" SOLO puede contener UNO de estos valores EXACTOS:

- {causasPrompt}

No inventes causas nuevas.
No añadas adjetivos ni detalles.
Si la descripción habla de un accidente de tráfico frontal, lateral, por alcance, con motocicleta, etc., devuelve únicamente:
""Accidente de tráfico""

Si no puedes determinar la causa con seguridad, devuelve null.

Si un dato no aparece, devuelve null.

No añadas ningún otro campo.
",
                        },
                        new
                        {
                            role = "user",
                            content = h.Descripcion
                        }
                    }
                };

                var json = JsonSerializer.Serialize(body);

                var contenido = new StringContent(
                    json,
                    Encoding.UTF8,
                    "application/json");

                var respuesta = await _client.PostAsync(
                    _urlOllama + "/api/chat",
                    contenido);

                respuesta.EnsureSuccessStatusCode();

                var texto = await respuesta.Content.ReadAsStringAsync();

                var ollama =
                    JsonSerializer.Deserialize<OllamaResponse>(texto);

                if (ollama?.message?.content == null)
                    continue;

                DatosIADto? datosIADto;

                try
                {
                    datosIADto = JsonSerializer.Deserialize<DatosIADto>(
                        ollama.message.content);
                }
                catch
                {
                    _logger.LogWarning("La IA devolvió un JSON no válido");
                    continue;
                }

                if (datosIADto == null)
                    continue;

                // Solo rellenar campos vacíos

                if (string.IsNullOrWhiteSpace(h.Nombre) &&
                    !string.IsNullOrWhiteSpace(datosIADto.Nombre))
                {
                    h.Nombre = datosIADto.Nombre;
                }

                if ((string.IsNullOrWhiteSpace(h.Gravedad) ||
                    h.Gravedad == "Perfecto estado") &&
                    !string.IsNullOrWhiteSpace(datosIADto.Gravedad))
                {
                    h.Gravedad = datosIADto.Gravedad;
                }

                if ((string.IsNullOrWhiteSpace(h.Causa) ||
                    h.Causa == "Elige una causa") &&
                    !string.IsNullOrWhiteSpace(datosIADto.Causa))
                {
                    h.Causa = datosIADto.Causa;
                }

                // En descripción normalmente interesa sustituirla
                if (!string.IsNullOrWhiteSpace(datosIADto.Descripcion))
                {
                    h.Descripcion = datosIADto.Descripcion;
                }

                h.UpdatedAt = DateTime.UtcNow;
            }

            return heridos;
        }

        public async Task<IncidenciaIAResponseDto?> ProcesarIncidenciaVoz(string texto)
        {
            string causasPrompt = string.Join("\n- ", CausasIA);

            var body = new
            {
                model = "qwen3:8b",
                stream = false,

                messages = new[]
                {
                    new
                    {
                        role = "system",

                        content = $@"
        Eres un asistente especializado en gestión de emergencias.

        Analiza la descripción de una incidencia de emergencia y extrae
        la información necesaria para crear una incidencia.

        Devuelve EXCLUSIVAMENTE un JSON válido.

        No escribas explicaciones.
        No escribas Markdown.
        No escribas ```json.
        No añadas texto antes ni después del JSON.

        El formato debe ser exactamente:

        {{
            ""Nombre"": string | null,
            ""Gravedad"": ""Baja"" | ""Media"" | ""Alta"" | null,
            ""Causa"": string | null,
            ""Descripcion"": string | null,
            ""Ubicacion"": string | null
        }}

        REGLAS:

        - Nombre:
        Genera un nombre corto y descriptivo para la incidencia.

        - Gravedad:
        ""Baja"" para situaciones leves.
        ""Media"" para lesiones importantes sin riesgo vital inmediato.
        ""Alta"" para situaciones graves o con riesgo vital.

        - Causa:
        SOLO puede ser uno de estos valores:

        - {causasPrompt}

        No inventes causas nuevas.

        - Descripcion:
        Resume la información relevante de la incidencia.

        - Ubicacion:
        Extrae la dirección, calle, número, ciudad o cualquier
        información geográfica mencionada.
        No inventes una ubicación que no aparezca en el texto.

        Si un dato no puede determinarse con seguridad, devuelve null.

        No añadas ningún otro campo.

        El formato tiene que ser este mismo: 'Nombre de la calle número, Ciudad'
        "
                    },

                    new
                    {
                        role = "user",
                        content = texto
                    }
                }
            };

            var json = JsonSerializer.Serialize(body);

            var contenido = new StringContent(
                json,
                Encoding.UTF8,
                "application/json"
            );

            var respuesta = await _client.PostAsync(
                _urlOllama + "/api/chat",
                contenido
            );

            respuesta.EnsureSuccessStatusCode();

            var respuestaTexto =
                await respuesta.Content.ReadAsStringAsync();

            var ollama =
                JsonSerializer.Deserialize<OllamaResponse>(
                    respuestaTexto
                );

            if (ollama?.message?.content == null)
                return null;

            try
            {
                return JsonSerializer.Deserialize<IncidenciaIAResponseDto>(
                    ollama.message.content
                );
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "La IA devolvió un JSON no válido");

                return null;
            }
        }
    }
}
