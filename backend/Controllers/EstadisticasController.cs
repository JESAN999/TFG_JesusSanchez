using Microsoft.AspNetCore.Mvc;
using backend.Services;
using backend.Models;
using System.Diagnostics;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EstadisticasController : ControllerBase
    {
        private readonly EstadisticasService _service;
        private readonly IWebHostEnvironment _env;
        private readonly IConfiguration _configuration;
        private readonly ILogger<EstadisticasController> _logger;

        public EstadisticasController(
            EstadisticasService service,
            IWebHostEnvironment env,
            IConfiguration configuration,
            ILogger<EstadisticasController> logger)
        {
            _service = service;
            _env = env;
            _configuration = configuration;
            _logger = logger;
        }

        // Endpoint principal: genera el mapa de calor
        [HttpGet("Estadisticas")]
        public async Task<IActionResult> GenerarMapaCalor()
        {
            try
            {
                var heridos = await _service.GetAllAsync();

                string pythonPath = _configuration["Python:Ejecutable"] ?? "python";
                string scriptPath = Path.GetFullPath(
                    _configuration["Python:ScriptMapaCalor"] ?? "../analytics/mapa_calor.py",
                    _env.ContentRootPath);

                var json = System.Text.Json.JsonSerializer.Serialize(heridos);

                var process = new Process();
                process.StartInfo = new ProcessStartInfo
                {
                    FileName = pythonPath,
                    Arguments = $"\"{scriptPath}\"",
                    RedirectStandardInput = true,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                    StandardOutputEncoding = System.Text.Encoding.UTF8,
                    StandardErrorEncoding = System.Text.Encoding.UTF8,
                    UseShellExecute = false,
                    CreateNoWindow = true
                };

                process.Start();

                // Envía el JSON por stdin y cierra
                await process.StandardInput.WriteAsync(json);
                process.StandardInput.Close();

                string output = await process.StandardOutput.ReadToEndAsync();
                string error = await process.StandardError.ReadToEndAsync();

                await process.WaitForExitAsync();

                if (process.ExitCode != 0)
                {
                    _logger.LogError("Error ejecutando el script de Python: {Error}", error);
                    return StatusCode(500, new { message = "Error ejecutando Python", error });
                }

                return Content(output, "text/html");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generando el mapa de calor");
                return StatusCode(500, ex.Message);
            }
        }
    }
}
