using backend.Models;
using backend.Data;
using backend.Dtos;
using System.Text;
using System.Text.Json;
using System.Net.Http;
using System.Globalization;
using Microsoft.AspNetCore.SignalR;
using backend.Hubs;
using System.Data.Common;

namespace backend.Services
{
    public class HeridosService
    {
        private readonly AppDbContext _context;
            private readonly IHubContext<IncidenciasHub> _hubContext;
        private static readonly HttpClient _client = new();
        private readonly ILogger<HeridosService> _logger;
        private readonly string _urlIa;
        private readonly string _urlLocalizacion;

        public HeridosService(
            AppDbContext context,
            IHubContext<IncidenciasHub> hubContext,
            IConfiguration configuration,
            ILogger<HeridosService> logger)
        {
            _context = context;
            _hubContext = hubContext;
            _logger = logger;
            _urlIa = configuration["Servicios:Backend"]!.TrimEnd('/') + "/api/qwen";
            _urlLocalizacion = configuration["Servicios:Localizacion"]!.TrimEnd('/');
        }

        public async Task<Herido?> Crear(Herido herido)
        {
            _context.Heridos.Add(herido);

            await _context.SaveChangesAsync();

            // Avisar a los clientes conectados
            await _hubContext.Clients.All.SendAsync(
                "NuevaIncidencia",
                herido
            );

            return herido;
        }

        public async Task<Herido?> Editar(string id, Herido updated)
        {
            var item = _context.Heridos.FirstOrDefault(h => h.Id == id);

            if (item == null)
                return null;

            item.Nombre = updated.Nombre;
            item.Gravedad = updated.Gravedad;
            item.Descripcion = updated.Descripcion;
            item.ImagenBase64 = updated.ImagenBase64;
            item.Ubicacion = updated.Ubicacion;
            item.Pais = updated.Pais;
            item.Provincia = updated.Provincia;
            item.Ciudad = updated.Ciudad;
            item.Latitud = updated.Latitud;
            item.Longitud = updated.Longitud;
            item.Causa = updated.Causa;

            item.UpdatedAt = DateTime.UtcNow;
            _context.SaveChanges();
            return updated;
        }

        public List<Herido> GetAll()
        {
            return _context.Heridos
                .Where(h => h.DeletedAt == null)
                .ToList();
        }

        public List<Herido> GetAllHeridos()
        {
            return _context.Heridos
                .Where(h => h.DeletedAt == null && string.Equals(h.Estado,"Resuelto"))
                .ToList();
        }

        public List<Herido> GetAllIncidencias()
        {
            return _context.Heridos.Where(h => h.DeletedAt == null && !string.Equals(h.Estado,"Resuelto")).ToList();
        }

        public Herido? GetById(string id)
        {
            return _context.Heridos
                .FirstOrDefault(h => h.Id == id);
        }

         public Herido Add(Herido herido)
        {
            herido.UpdatedAt = DateTime.UtcNow;
            herido.DeletedAt = null;

            _context.Heridos.Add(herido);

            // Guardar en la base de datos
            _context.SaveChanges();
            return herido;
        }

        public bool Delete(string id)
        {
            var herido = _context.Heridos.FirstOrDefault(h => h.Id == id);

            if (herido == null)
                return false;

            // Borrado lógico
            herido.DeletedAt = DateTime.UtcNow;
            herido.UpdatedAt = DateTime.UtcNow;

            // Persistir en base de datos
            _context.SaveChanges();

            return true;
        }
        public bool Update(string id, Herido updated)
        {
            var item = _context.Heridos.FirstOrDefault(h => h.Id == id);
            if (item == null) return false;

            // Solo aplicar si el cliente es más nuevo
            if (item.UpdatedAt >= updated.UpdatedAt)
                return false;

            _context.Entry(item).CurrentValues.SetValues(updated);
            _context.SaveChanges();

            return true;
        }

        public bool Edit(string id, Herido updated)
        {
            var item = _context.Heridos.FirstOrDefault(h => h.Id == id);

            if (item == null)
                return false;

            item.Nombre = updated.Nombre;
            item.Descripcion = updated.Descripcion;
            item.Ubicacion = updated.Ubicacion;
            item.Pais = updated.Pais;
            item.Provincia = updated.Provincia;
            item.Ciudad = updated.Ciudad;
            item.Latitud = updated.Latitud;
            item.Longitud = updated.Longitud;
            item.Causa = updated.Causa;
            item.Gravedad = updated.Gravedad;
            item.ImagenBase64 = updated.ImagenBase64;

            item.UpdatedAt = DateTime.UtcNow;
            _context.SaveChanges();
            return true;
        }

        public void ClearAll()
        {
            var all = _context.Heridos.ToList();

            _context.Heridos.RemoveRange(all);

            _context.SaveChanges();
        }

        public async Task<List<Herido>> MandarTranscribir(List<Herido> heridos)
        {
            try
            {
                // Serializar la lista de heridos
                var json = JsonSerializer.Serialize(heridos);

                // Crear el contenido de la petición
                var contenido = new StringContent(
                    json,
                    Encoding.UTF8,
                    "application/json"
                );

                // Enviar la petición POST
                var respuesta = await _client.PostAsync(
                    _urlIa + "/transcribir",
                    contenido
                );

                // Comprobar si la petición fue correcta
                respuesta.EnsureSuccessStatusCode();

                // Leer la respuesta
                var respuestaJson = await respuesta.Content.ReadAsStringAsync();

                // Deserializar la respuesta
                var options = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                };

                var resultado = JsonSerializer.Deserialize<List<Herido>>(respuestaJson, options);

                return resultado ?? heridos;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "No se pudo completar los datos con la IA");
                return heridos;
            }
        }

        public async Task Geolocalizar()
        {
            var heridos = GetAll();

            foreach (var h in heridos)
            {
                // Ya tiene coordenadas
                if (h.Latitud != null && h.Longitud != null)
                    continue;

                // No tiene imagen
                if (string.IsNullOrWhiteSpace(h.ImagenBase64))
                    continue;

                var body = new
                {
                    image = h.ImagenBase64
                };

                var contenido = new StringContent(
                    JsonSerializer.Serialize(body),
                    Encoding.UTF8,
                    "application/json");

                var respuesta = await _client.PostAsync(
                    _urlLocalizacion + "/localize",
                    contenido);

                respuesta.EnsureSuccessStatusCode();

                var json = await respuesta.Content.ReadAsStringAsync();

                var datos = JsonSerializer.Deserialize<GeoDto>(json);

                if (datos == null)
                    continue;

                h.Latitud = datos.Location.Lat;
                h.Longitud = datos.Location.Lon;

                // Reverse Geocoding
                try
                {
                    string lat = h.Latitud!.Value.ToString(CultureInfo.InvariantCulture);
                    string lon = h.Longitud!.Value.ToString(CultureInfo.InvariantCulture);

                    string url = $"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}";

                    _client.DefaultRequestHeaders.UserAgent.Clear();
                    _client.DefaultRequestHeaders.UserAgent.ParseAdd("TFG-JesusSanchez/1.0");

                    var reverse = await _client.GetStringAsync(url);

                    using var doc = JsonDocument.Parse(reverse);

                    var root = doc.RootElement;

                    if (root.TryGetProperty("address", out var address))
                    {
                        string pais = address.TryGetProperty("country", out var c)
                            ? c.GetString() ?? ""
                            : "";

                        string provincia = address.TryGetProperty("state", out var s)
                            ? s.GetString() ?? ""
                            : "";

                        string ciudad = "";

                        if (address.TryGetProperty("city", out var city))
                            ciudad = city.GetString() ?? "";
                        else if (address.TryGetProperty("town", out var town))
                            ciudad = town.GetString() ?? "";
                        else if (address.TryGetProperty("village", out var village))
                            ciudad = village.GetString() ?? "";

                        string carretera = address.TryGetProperty("road", out var road)
                            ? road.GetString() ?? ""
                            : "";

                        h.Pais = pais;
                        h.Provincia = provincia;
                        h.Ciudad = ciudad;

                        h.Ubicacion = string.Join(", ",
                            new[] { carretera, ciudad, provincia, pais }
                            .Where(x => !string.IsNullOrWhiteSpace(x)));
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Falló la geocodificación inversa");
                }

                Edit(h.Id, h);
            }
        }

        public async Task<Herido?> GeolocalizarUno(Herido h)
        {
            if (h == null)
                return null;

            // Ya tiene coordenadas
            if (h.Latitud != null && h.Longitud != null)
                return h;

            // No tiene imagen
            if (string.IsNullOrWhiteSpace(h.ImagenBase64))
                return null;

            var body = new
            {
                image = h.ImagenBase64
            };

            var contenido = new StringContent(
                JsonSerializer.Serialize(body),
                Encoding.UTF8,
                "application/json"
            );

            var respuesta = await _client.PostAsync(
                _urlLocalizacion + "/localize",
                contenido
            );

            respuesta.EnsureSuccessStatusCode();

            var json = await respuesta.Content.ReadAsStringAsync();

            var datos = JsonSerializer.Deserialize<GeoDto>(json);

            if (datos?.Location == null)
                return null;

            h.Latitud = datos.Location.Lat;
            h.Longitud = datos.Location.Lon;

            // =========================
            // REVERSE GEOCODING
            // =========================

            try
            {
                string lat = h.Latitud.Value
                    .ToString(CultureInfo.InvariantCulture);

                string lon = h.Longitud.Value
                    .ToString(CultureInfo.InvariantCulture);

                string url =
                    $"https://nominatim.openstreetmap.org/reverse" +
                    $"?format=json&lat={lat}&lon={lon}";

                _client.DefaultRequestHeaders.UserAgent.Clear();

                _client.DefaultRequestHeaders.UserAgent.ParseAdd(
                    "TFG-JesusSanchez/1.0"
                );

                var reverse = await _client.GetStringAsync(url);

                using var doc = JsonDocument.Parse(reverse);

                var root = doc.RootElement;

                if (root.TryGetProperty("address", out var address))
                {
                    string pais =
                        address.TryGetProperty("country", out var c)
                            ? c.GetString() ?? ""
                            : "";

                    string provincia =
                        address.TryGetProperty("state", out var s)
                            ? s.GetString() ?? ""
                            : "";

                    string ciudad = "";

                    if (address.TryGetProperty("city", out var city))
                    {
                        ciudad = city.GetString() ?? "";
                    }
                    else if (address.TryGetProperty("town", out var town))
                    {
                        ciudad = town.GetString() ?? "";
                    }
                    else if (address.TryGetProperty("village", out var village))
                    {
                        ciudad = village.GetString() ?? "";
                    }

                    string carretera =
                        address.TryGetProperty("road", out var road)
                            ? road.GetString() ?? ""
                            : "";

                    h.Pais = pais;
                    h.Provincia = provincia;
                    h.Ciudad = ciudad;

                    h.Ubicacion = string.Join(
                        ", ",
                        new[]
                        {
                            carretera,
                            ciudad,
                            provincia,
                            pais
                        }
                        .Where(x =>
                            !string.IsNullOrWhiteSpace(x))
                    );
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Falló la geocodificación inversa");
            }

            // =========================
            // GUARDAR
            // =========================

            Edit(h.Id, h);

            return h;
        }

        public async Task<(double? Latitud, double? Longitud)> Geocodificar(string ubicacion, string ciudad, string provincia, string pais)
        {
            if (string.IsNullOrWhiteSpace(ubicacion))
                return (null, null);

            try
            {
                string direccion = string.Join(", ",
                    new[]
                    {
                        ubicacion,
                        ciudad,
                        provincia,
                        pais
                    }
                    .Where(x => !string.IsNullOrWhiteSpace(x))
                );

                string url =
                    $"https://nominatim.openstreetmap.org/search" +
                    $"?format=json" +
                    $"&limit=1" +
                    $"&q={Uri.EscapeDataString(direccion)}";

                _client.DefaultRequestHeaders.UserAgent.Clear();
                _client.DefaultRequestHeaders.UserAgent.ParseAdd(
                    "TFG-JesusSanchez/1.0"
                );

                var respuesta = await _client.GetStringAsync(url);

                using var doc = JsonDocument.Parse(respuesta);

                var resultados = doc.RootElement;

                if (resultados.GetArrayLength() == 0)
                    return (null, null);

                var resultado = resultados[0];

                double latitud = double.Parse(
                    resultado.GetProperty("lat").GetString()!,
                    CultureInfo.InvariantCulture
                );

                double longitud = double.Parse(
                    resultado.GetProperty("lon").GetString()!,
                    CultureInfo.InvariantCulture
                );

                return (latitud, longitud);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Error geocodificando la dirección");

                return (null, null);
            }
        }
    }
}
