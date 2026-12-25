using Microsoft.AspNetCore.Mvc;
using backend.Models;
using backend.Data;
using backend.Dtos;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.Security.Principal;

namespace backend.Services
{
    public class AuthService
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthService(AppDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public UserLoginDto? Auth(string nombreUsuario, string password)
        {
            var user = _context.Usuarios.FirstOrDefault(u => u.NombreUsuario == nombreUsuario && u.Password == password);

            if(user == null)
            {
                return null;
            }

            var token = CrearToken(user.Id, user.NombreUsuario, user.Rol);

            return new UserLoginDto{
                Id = user.Id,
                NombreUsuario = user.NombreUsuario,
                Rol = user.Rol,
                Unidad = user.Unidad,
                TipoOperativo = user.TipoOperativo,
                FotoPerfil = user.FotoPerfil,
                Token = token,
                Estado = "Disponible",
            };
        }

        public string CrearToken(string usuarioId, string nombre, string rol)
        {
            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, usuarioId.ToString()),
                new Claim(ClaimTypes.Name, nombre),
                new Claim(ClaimTypes.Role, rol),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var clave = _configuration["Jwt:Key"];

            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(clave)
            );

            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256
            );

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddDays(30),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public UserLoginDto Me(string id)
        {
            var user = _context.Usuarios.FirstOrDefault(u => u.Id == id);

            return new UserLoginDto{
                Id = user.Id,
                NombreUsuario = user.NombreUsuario,
                Unidad = user.Unidad,
                TipoOperativo = user.TipoOperativo,
                FotoPerfil = user.FotoPerfil,
                Token = user.Token,
                Estado = "Disponible",
            };
        }
    }
}
