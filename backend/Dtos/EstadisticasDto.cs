namespace backend.Models.DTOs
{
    public class EstadisticasDTO
    {
        public int TotalHeridos { get; set; }

        public Dictionary<string, int> PorGravedad { get; set; }
            = new();

        public Dictionary<string, int> PorCausa { get; set; }
            = new();

        public Dictionary<string, int> PorProvincia { get; set; }
            = new();
    }
}