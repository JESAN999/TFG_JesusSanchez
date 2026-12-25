using Microsoft.AspNetCore.Mvc;
using backend.Models;
using backend.Services;
using backend.Data;
using System.Threading.Tasks;
using Microsoft.AspNetCore.SignalR;
using backend.Hubs;

[ApiController]
[Route("api/heridos")]
public class HeridosController : ControllerBase
{
    private readonly HeridosService _service;
    private readonly IHubContext<IncidenciasHub> _hubContext;

    public HeridosController(HeridosService service, IHubContext<IncidenciasHub> hubContext)
    {
        _service = service;
        _hubContext = hubContext;
    }

    [HttpPost("Crear")]
    public async Task<IActionResult> Crear([FromBody] Herido herido)
    {
        var nuevoHerido = await _service.Crear(herido);

        if (nuevoHerido == null)
        {
            return BadRequest();
        }

        await _hubContext.Clients.All.SendAsync(
            "HeridoCreado",
            nuevoHerido
        );

        return Ok(nuevoHerido);
    }

    [HttpPost("Editar/{id}")]
    public async Task<IActionResult> Editar(
        string id,
        [FromBody] Herido herido)
    {
        var heridoEditado = await _service.Editar(id, herido);

        if (heridoEditado == null)
        {
            return NotFound();
        }

        await _hubContext.Clients.All.SendAsync(
            "HeridoActualizado",
            heridoEditado
        );

        return Ok(heridoEditado);
    }

   [HttpPost("sync")]
    public async Task<IActionResult> Sync([FromBody] List<Herido> heridos)
    {
        heridos ??= new List<Herido>();

        heridos = await _service.MandarTranscribir(heridos);

        foreach (var h in heridos)
        {
            // =========================================
            // GEOLOCALIZACIÓN
            // =========================================

            if (
                h.Latitud == null &&
                h.Longitud == null &&
                !string.IsNullOrWhiteSpace(h.ImagenBase64)
            )
            {
                var heridoGeolocalizado = await _service.GeolocalizarUno(h);

                if (heridoGeolocalizado != null)
                {
                    h.Latitud = heridoGeolocalizado.Latitud;
                    h.Longitud = heridoGeolocalizado.Longitud;
                    h.Pais = heridoGeolocalizado.Pais;
                    h.Provincia = heridoGeolocalizado.Provincia;
                    h.Ciudad = heridoGeolocalizado.Ciudad;
                    h.Ubicacion = heridoGeolocalizado.Ubicacion;
                }
            }

            // =========================================
            // COMPROBAR SI YA EXISTE
            // =========================================

            var existente = _service.GetById(h.Id);

            // =========================================
            // NUEVA INCIDENCIA
            // =========================================

            if (existente == null)
            {
                _service.Add(h);

                await _hubContext.Clients.All.SendAsync(
                    "HeridoCreado",
                    h
                );

                continue;
            }

            // =========================================
            // REGLA 1:
            // Ignorar si el servidor es más nuevo
            // =========================================

            if (existente.UpdatedAt > h.UpdatedAt)
                continue;

            // =========================================
            // REGLA 2:
            // DELETE GANA SI ES MÁS RECIENTE
            // =========================================

            if (
                h.DeletedAt != null &&
                (
                    existente.DeletedAt == null ||
                    h.DeletedAt > existente.DeletedAt
                )
            )
            {
                _service.Delete(h.Id);
                continue;
            }

            // =========================================
            // UPDATE NORMAL
            // =========================================

            _service.Update(h.Id, h);
        }

        return Ok(_service.GetAll());
    }

    [HttpGet("GetAll")]
    public IActionResult GetAll()
        => Ok(_service.GetAll());

    [HttpGet("GetAllIncidencias")]
    public IActionResult GetAllIncidencias()
        => Ok(_service.GetAllIncidencias());

    [HttpGet("{id}")]
    public IActionResult GetById(string id)
    {
        var herido = _service.GetById(id);
        return herido == null ? NotFound() : Ok(herido);
    }

    [HttpPost("Create")]
    public IActionResult Create(Herido herido)
    {
        var created = _service.Add(herido);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpDelete("Delete/{id}")]
    public IActionResult Delete(string id)
    {
        var deleted = _service.Delete(id);
        return deleted ? NoContent() : NotFound();
    }

    [HttpPut("Update/{id}")]
    public IActionResult Update(string id, Herido herido)
    {
        var updated = _service.Update(id, herido);
        return updated ? Ok(herido) : NotFound();
    }
    [HttpDelete("clear")]
    public IActionResult Clear()
    {
        _service.ClearAll();
        return Ok(new { mensaje = "Base de datos eliminada" });
    }

    [HttpPut("edit/{id}")]
    public IActionResult Edit(string id, [FromBody] Herido herido)
    {
        var ok = _service.Edit(id, herido);

        if (!ok)
            return NotFound();

        return Ok();
    }

    [HttpPost("Geolocalizar")]
    public async Task<IActionResult> Geolocalizar()
    {
        await _service.Geolocalizar();

        return Ok(new { mensaje = "Geolocalización completada" });
    }

    [HttpPost("GeolocalizarUno")]
    public async Task<IActionResult> Geolocalizar([FromBody] Herido herido)
    {
        var h = await _service.GeolocalizarUno(herido);

        if (h == null)
        {
            return NotFound(
                "No se ha podido geolocalizar la incidencia."
            );
        }

        return Ok(h);
    }

    [HttpPost("Geocodificar")]
    public async Task<IActionResult> Geocodificar(
        [FromBody] GeocodificarRequest request)
    {
        var resultado = await _service.Geocodificar(request.Ubicacion, request.Ciudad, request.Provincia, request.Pais);

        if (resultado.Latitud == null || resultado.Longitud == null)
        {
            return NotFound(new
            {
                mensaje = "No se ha podido encontrar la ubicación."
            });
        }

        return Ok(new
        {
            latitud = resultado.Latitud,
            longitud = resultado.Longitud
        });
    }
}
