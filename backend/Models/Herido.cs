using System.Text.Json.Serialization;

namespace backend.Models;

    public class Herido
    {
        [JsonPropertyName("id")]
        public required string Id { get; set; }
        public string? _rev { get; set; }
        public string? Nombre { get; set; }
        public string? Gravedad { get; set; }
        public string? Descripcion { get; set; }
        public string? ImagenBase64 { get; set; }
        public string? Ubicacion { get; set; } // "Elche, Alicante"
        public string? Pais { get; set; }
        public string? Provincia { get; set; }
        public string? Ciudad { get; set; }
        public double? Latitud { get; set; }
        public double? Longitud { get; set; }
        public string? Causa { get; set; }
        public DateTime? DeletedAt { get; set; } = null;
        public DateTime? UpdatedAt { get; set; } = null;
        public string? CreatedBy { get; set; }
        public string? UpdatedBy { get; set;}
        public string Estado { get; set; } = "Activa";
    }
