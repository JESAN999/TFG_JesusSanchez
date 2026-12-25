using Microsoft.AspNetCore.Mvc;
using backend.Models;
using backend.Dtos;
using backend.Services;
using backend.Data;
using backend.Hubs;
using Microsoft.AspNetCore.SignalR;

[ApiController]
[Route("api/usuarios")]
public class UsuariosController : ControllerBase
{
    private readonly UsuarioService _service;
    private readonly IHubContext<IncidenciasHub> _hubContext;
    private readonly AppDbContext _context;

    public UsuariosController(UsuarioService service, IHubContext<IncidenciasHub> hubContext, AppDbContext context)
    {
        _service = service;
        _hubContext = hubContext;
        _context = context;
    }

    [HttpGet("GetAll")]
    public IActionResult GetAll() => Ok(_service.GetAll());

    [HttpGet("{id}")]
    public IActionResult GetById(string id)
    {
        var usuario = _service.GetById(id);
        return usuario == null ? NotFound() : Ok(usuario);
    }

    [HttpPost("Create")]
    public IActionResult CrearUsuario([FromBody] Usuario usuario)
    {
        try{
            var created = _service.Add(usuario);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (Exception)
        {
            return Conflict("El nombre de usuario ya existe");
        }
    }

    [HttpPut("Edit/{id}")]
    public IActionResult EditarUsuario(string id, [FromBody] Usuario usuario)
    {
        var ok = _service.Edit(id, usuario);
        if(!ok)
        {
            return NotFound();
        }

        return Ok();
    }

    [HttpDelete("{idBorrado}")]
    public IActionResult Delete(string idBorrado)
    {
        var deleted = _service.Delete(idBorrado);
        return deleted ? NoContent() : NotFound();
    }

    [HttpPost("Auth/{id}/{password}")]
    public IActionResult Autenticacion(string id, string pass)
    {
        var auth = _service.Auth(id, pass);
        if (!string.IsNullOrEmpty(auth))
            return Ok(auth);

        return Unauthorized();
    }

    [HttpDelete("Clear")]
    public IActionResult ClearAll()
    {
        _service.ClearAll();
        return Ok(new { mensaje = "Base de datos eliminada" });
    }

    [HttpPut("Update")]
    public async Task<IActionResult> Update([FromBody] UserUpdateDto fotoYEstado)
    {
        var ok = _service.Update(fotoYEstado);

        if (!ok)
        {
            return NotFound();
        }

        await _hubContext.Clients.All.SendAsync(
            "UsuarioActualizado",
            new
            {
                usuarioId = fotoYEstado.Id,
                estado = fotoYEstado.Estado,
                fotoPerfil = fotoYEstado.FotoPerfil
            }
        );

        return Ok();
    }

    [HttpPost("AsignarIncidencia/{usuarioId}/{incidenciaId}")]
    public async Task<IActionResult> AsignarIncidencia(
        string usuarioId,
        string incidenciaId)
    {
        var ok = _service.AsignarIncidencia(
            usuarioId,
            incidenciaId
        );

        if (!ok)
        {
            return BadRequest(
                "No se ha podido asignar la incidencia."
            );
        }

        var usuario = _service.GetById(usuarioId);

        var incidencia = _context.Heridos
            .FirstOrDefault(h => h.Id == incidenciaId);

        if (usuario == null || incidencia == null)
        {
            return BadRequest();
        }

        // -------------------------
        // USUARIO ACTUALIZADO
        // -------------------------

        await _hubContext.Clients.All.SendAsync(
            "UsuarioActualizado",
            new
            {
                usuarioId = usuario.Id,
                estado = usuario.Estado,
                fotoPerfil = usuario.FotoPerfil,
                idIncidencia = usuario.IdIncidencia
            }
        );

        // -------------------------
        // HERIDO ACTUALIZADO
        // -------------------------

        await _hubContext.Clients.All.SendAsync(
            "HeridoActualizado",
            incidencia
        );

        // -------------------------
        // INCIDENCIA ASIGNADA
        // -------------------------

        await _hubContext.Clients.All.SendAsync(
            "IncidenciaAsignada",
            new
            {
                usuarioId = usuario.Id,
                incidencia = incidencia
            }
        );

        return Ok(true);
    }

    [HttpPost("DesasignarIncidencia/{usuarioId}")]
    public async Task<IActionResult> DesasignarIncidencia(string usuarioId)
    {
        var usuario = _service.GetById(usuarioId);

        if (usuario == null)
        {
            return NotFound("Usuario no encontrado.");
        }

        var incidenciaId = usuario.IdIncidencia;

        if (string.IsNullOrEmpty(incidenciaId))
        {
            return BadRequest("El usuario no tiene ninguna incidencia asignada.");
        }

        var ok = _service.DesasignarIncidencia(usuarioId);

        if (!ok)
        {
            return BadRequest(
                "No se ha podido desasignar la incidencia."
            );
        }

        var incidencia = _context.Heridos
            .FirstOrDefault(h => h.Id == incidenciaId);

        // -------------------------
        // USUARIO ACTUALIZADO
        // -------------------------

        await _hubContext.Clients.All.SendAsync(
            "UsuarioActualizado",
            new
            {
                usuarioId = usuario.Id,
                estado = usuario.Estado,
                fotoPerfil = usuario.FotoPerfil,
                idIncidencia = usuario.IdIncidencia
            }
        );

        // -------------------------
        // HERIDO ACTUALIZADO
        // -------------------------

        if (incidencia != null)
        {
            await _hubContext.Clients.All.SendAsync(
                "HeridoActualizado",
                incidencia
            );
        }

        return Ok(true);
    }

    [HttpPost("FinalizarIncidencia/{usuarioId}")]
    public async Task<IActionResult> FinalizarIncidencia(
        string usuarioId)
    {
        var usuario = _service.GetById(usuarioId);

        if (usuario == null)
        {
            return NotFound("Usuario no encontrado.");
        }

        var incidenciaId = usuario.IdIncidencia;

        if (string.IsNullOrEmpty(incidenciaId))
        {
            return BadRequest(
                "El usuario no tiene ninguna incidencia asignada."
            );
        }

        var ok = _service.FinalizarIncidencia(usuarioId);

        if (!ok)
        {
            return BadRequest(
                "No se ha podido finalizar la incidencia."
            );
        }

        var incidencia = _context.Heridos
            .FirstOrDefault(h => h.Id == incidenciaId);

        // -------------------------
        // USUARIO ACTUALIZADO
        // -------------------------

        await _hubContext.Clients.All.SendAsync(
            "UsuarioActualizado",
            new
            {
                usuarioId = usuario.Id,
                estado = usuario.Estado,
                fotoPerfil = usuario.FotoPerfil,
                idIncidencia = usuario.IdIncidencia
            }
        );

        // -------------------------
        // HERIDO ACTUALIZADO
        // -------------------------

        if (incidencia != null)
        {
            await _hubContext.Clients.All.SendAsync(
                "HeridoActualizado",
                incidencia
            );
        }

        return Ok(true);
    }
}
