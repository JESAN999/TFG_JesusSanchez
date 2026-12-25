using System.Buffers.Text;

namespace backend.Models;

    public class Usuario
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public required string NombreUsuario { get; set; }
        public string? Password { get; set; }
        public string? NombreCompleto { get; set; }
        public string Rol { get; set; } = "user";
        public required string Unidad { get; set; }
        public required string TipoOperativo { get; set; }
        public required string Telefono { get; set; }
        public string? Token { get; set; }
        public string? FotoPerfil { get; set; }
        public string Estado { get; set; } = "Disponible";
        public double? Latitud { get; set; }
        public double? Longitud { get; set; }
        public DateTime? CreatedAt { get; set; } = null;
        public DateTime? UpdatedAt { get; set; } = null;
        public DateTime? DeletedAt{ get; set; } = null;
        public string? DeletedBy { get; set; }
        public string? IdIncidencia { get; set; } = null;
    }
