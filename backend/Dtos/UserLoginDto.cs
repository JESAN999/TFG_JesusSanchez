namespace backend.Dtos
{
    public class UserLoginDto
    {
        public required string Id { get; set; } 
        public required string NombreUsuario { get; set; } 
        public string? Rol { get; set; }
        public required string Unidad { get; set; }
        public required string TipoOperativo { get; set; }
        public required string Token { get; set; }
        public required string FotoPerfil { get; set; }
        public required string Estado { get; set; }
    }
}