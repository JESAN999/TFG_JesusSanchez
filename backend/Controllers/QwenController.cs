using Microsoft.AspNetCore.Mvc;
using backend.Models;
using backend.Services;
using backend.Data;
using backend.Dtos;

[ApiController]
[Route("api/qwen")]
public class QwenController : ControllerBase
{
    private readonly QwenService _service;
    public QwenController(QwenService service)
    {
        _service = service;
    }

    [HttpPost("Transcribir")]
    public async Task<ActionResult<List<Herido>>> Transcribir([FromBody] List<Herido> heridos)
    {
        var pendientes = heridos.Where(h =>
            !string.IsNullOrWhiteSpace(h.Descripcion) &&
            (
                string.IsNullOrWhiteSpace(h.Causa) ||
                string.IsNullOrWhiteSpace(h.Gravedad) ||
                string.IsNullOrWhiteSpace(h.Nombre)
            )
        ).ToList();

        await _service.Transcribir(pendientes);
        return Ok(heridos);
    }

    [HttpPost("CrearIncidencia")]
    public async Task<ActionResult<IncidenciaIAResponseDto>>
        CrearIncidencia([FromBody] IncidenciaVozDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Texto))
        {
            return BadRequest(
                new { mensaje = "El texto está vacío" }
            );
        }

        var resultado =
            await _service.ProcesarIncidenciaVoz(dto.Texto);

        if (resultado == null)
        {
            return BadRequest(
                new { mensaje = "No se pudo procesar el texto" }
            );
        }

        return Ok(resultado);
    }
}