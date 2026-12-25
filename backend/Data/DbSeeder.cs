using backend.Models;
using backend.Data;

namespace backend.Data
{
    public static class DbSeeder
    {
        public static void Seed(AppDbContext context, IConfiguration configuration)
        {
            if (context.Usuarios.Any())
                return;

            var password = configuration["Admin:Password"];

            if (string.IsNullOrWhiteSpace(password))
                throw new InvalidOperationException(
                    "Falta Admin__Password. Defínela en backend/.env (ver .env.example).");

            var admin = new Usuario
            {
                Id = "0",
                NombreUsuario = "admin",
                NombreCompleto = "Administrador",
                Password = password,
                Rol = "admin",
                Unidad = "centro_coordinador",
                TipoOperativo = "coordinador_medico",
                Telefono = "",
                Token = "",
                FotoPerfil = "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",
                Estado = "Disponible",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            context.Usuarios.Add(admin);
            context.SaveChanges();
        }
    }
}
