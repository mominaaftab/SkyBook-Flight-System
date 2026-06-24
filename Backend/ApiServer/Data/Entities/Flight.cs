using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace ApiServer.Data.Entities
{
    public enum FlightStatus
    {
        Active,
        Cancelled,
        Completed
    }

    [Table("flights")]
    public class Flight
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Required]
        [Column("from")]
        public string From { get; set; } = null!;

        [Required]
        [Column("to")]
        public string To { get; set; } = null!;

        [Required]
        [Column("departure_date")]
        public string DepartureDate { get; set; } = null!;

        [Required]
        [Column("departure_time")]
        public string DepartureTime { get; set; } = null!;

        [Required]
        [Column("arrival_time")]
        public string ArrivalTime { get; set; } = null!;

        [Required]
        [Column("airline")]
        public string Airline { get; set; } = null!;

        [Required]
        [Column("price")]
        [Precision(10, 2)]
        public decimal Price { get; set; }

        [Required]
        [Column("seats")]
        public int Seats { get; set; }

        [Column("status")]
        public FlightStatus Status { get; set; } = FlightStatus.Active;

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation property
        public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    }
}
