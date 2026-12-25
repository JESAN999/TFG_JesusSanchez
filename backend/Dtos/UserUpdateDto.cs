namespace backend.Dtos
{
    public class UserUpdateDto
    {
        public required string Id { get; set; }
        public string? FotoPerfil { get; set; }
        public string? Estado { get; set; }
    }
}