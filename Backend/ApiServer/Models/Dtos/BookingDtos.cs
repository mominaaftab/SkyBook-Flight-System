using System.ComponentModel.DataAnnotations;

namespace ApiServer.Models.Dtos
{
    public class CreateBookingDto
    {
        [Required]
        public int FlightId { get; set; }

        public int Passengers { get; set; } = 1;
    }

    public class UpdateBookingDto
    {
        public int? Passengers { get; set; }
        public string? Status { get; set; }
        public string? AdminMessage { get; set; }
    }

    public class BookingResponseDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public int FlightId { get; set; }
        public int Passengers { get; set; }
        public string Status { get; set; } = null!;
        public string? AdminMessage { get; set; }
        public DateTime CreatedAt { get; set; }
        
        public UserResponseDto? User { get; set; }
        public FlightResponseDto? Flight { get; set; }
    }

    public class BookingStatusUpdateDto
    {
        [Required]
        public string Status { get; set; } = null!;
        public string? AdminMessage { get; set; }
    }
}
