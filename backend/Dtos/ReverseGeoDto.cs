using System.Text.Json.Serialization;

namespace backend.Dtos
{
    public class ReverseGeocodeDto
    {
        [JsonPropertyName("address")]
        public AddressDto? Address { get; set; }
    }

    public class AddressDto
    {
        [JsonPropertyName("country")]
        public string? Country { get; set; }

        [JsonPropertyName("state")]
        public string? State { get; set; }

        [JsonPropertyName("city")]
        public string? City { get; set; }

        [JsonPropertyName("town")]
        public string? Town { get; set; }

        [JsonPropertyName("village")]
        public string? Village { get; set; }

        [JsonPropertyName("road")]
        public string? Road { get; set; }
    }
}