using Microsoft.AspNetCore.Mvc;
using backend.Models;
using backend.Services;
using backend.Data;
using backend.Dtos;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Diagnostics.CodeAnalysis;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Authorization;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    AuthService _service;
    public AuthController(AuthService service)
    {
        _service = service;
    }

    [HttpPost("Login")]
    public IActionResult Login([FromBody] LoginDto dto)
    {
        var user = _service.Auth(dto.NombreUsuario, dto.Password);
        if (user == null)
            return Unauthorized("Usuario o contraseña incorrectos");
        return Ok(user);
    }

    [Authorize]
    [HttpPost("Me")]
    public IActionResult Me()
    {
        var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (id == null)
        {
            return Unauthorized();
        }
        var usuario = _service.Me(id);
        if (usuario == null)
        {
            return NotFound();
        }

        return Ok(usuario);
    }
}
