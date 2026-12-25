using System.Text.Json.Serialization;

namespace backend.Dtos
{
    public class GeoDto
    {
        [JsonPropertyName("location")]
        public LocationDto? Location { get; set; }
    }

    public class LocationDto
    {
        [JsonPropertyName("lat")]
        public double Lat { get; set; }
        [JsonPropertyName("lon")]
        public double Lon { get; set; }
    }
}