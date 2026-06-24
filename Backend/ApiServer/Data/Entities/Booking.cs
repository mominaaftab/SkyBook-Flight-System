using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ApiServer.Data.Entities
{
    public enum BookingStatus
    {
        Pending,
        Approved,
        Rejected
    }

    [Table("bookings")]
    public class Booking
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Required]
        [Column("user_id")]
        [ForeignKey(nameof(User))]
        public int UserId { get; set; }

        [Required]
        [Column("flight_id")]
        [ForeignKey(nameof(Flight))]
        public int FlightId { get; set; }

        [Column("passengers")]
        public int Passengers { get; set; } = 1;

        [Column("status")]
        public BookingStatus Status { get; set; } = BookingStatus.Pending;

        [Column("admin_message")]
        public string? AdminMessage { get; set; }

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public virtual User User { get; set; } = null!;
        public virtual Flight Flight { get; set; } = null!;
    }
}
