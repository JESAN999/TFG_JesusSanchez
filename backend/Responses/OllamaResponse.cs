namespace backend.Responses
{    
    public class OllamaResponse
    {
        public Message? message { get; set; }
    }

    public class Message
    {
        public string? role { get; set; }
        public string? content { get; set; }
    }
}