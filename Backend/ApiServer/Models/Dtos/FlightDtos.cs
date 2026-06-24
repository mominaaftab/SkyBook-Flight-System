using System.ComponentModel.DataAnnotations;

namespace ApiServer.Models.Dtos
{
    public class CreateFlightDto
    {
        [Required]
        public string From { get; set; } = null!;

        [Required]
        public string To { get; set; } = null!;

        [Required]
        public string DepartureDate { get; set; } = null!;

        [Required]
        public string DepartureTime { get; set; } = null!;

        [Required]
        public string ArrivalTime { get; set; } = null!;

        [Required]
        public string Airline { get; set; } = null!;

        [Required]
        public decimal Price { get; set; }

        [Required]
        public int Seats { get; set; }

        public string Status { get; set; } = "active";
    }

    public class UpdateFlightDto
    {
        public string? From { get; set; }
        public string? To { get; set; }
        public string? DepartureDate { get; set; }
        public string? DepartureTime { get; set; }
        public string? ArrivalTime { get; set; }
        public string? Airline { get; set; }
        public decimal? Price { get; set; }
        public int? Seats { get; set; }
        public string? Status { get; set; }
    }

    public class FlightResponseDto
    {
        public int Id { get; set; }
        public string From { get; set; } = null!;
        public string To { get; set; } = null!;
        public string DepartureDate { get; set; } = null!;
        public string DepartureTime { get; set; } = null!;
        public string ArrivalTime { get; set; } = null!;
        public string Airline { get; set; } = null!;
        public decimal Price { get; set; }
        public int Seats { get; set; }
        public string Status { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
    }
}
