using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ApiServer.Data;
using ApiServer.Data.Entities;
using ApiServer.Models.Dtos;

namespace ApiServer.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookingsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public BookingsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/bookings
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BookingResponseDto>>> GetBookings()
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null)
            {
                return Unauthorized(new { error = "Unauthorized" });
            }

            List<Booking> bookings;
            if (userAuth.Value.Role == "admin")
            {
                bookings = await _context.Bookings
                    .Include(b => b.User)
                    .Include(b => b.Flight)
                    .ToListAsync();
            }
            else
            {
                bookings = await _context.Bookings
                    .Include(b => b.User)
                    .Include(b => b.Flight)
                    .Where(b => b.UserId == userAuth.Value.UserId)
                    .ToListAsync();
            }

            return bookings.Select(b => MapBookingToDto(b)).ToList();
        }

        // GET: api/bookings/:id
        [HttpGet("{id}")]
        public async Task<ActionResult<BookingResponseDto>> GetBooking(int id)
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null)
            {
                return Unauthorized(new { error = "Unauthorized" });
            }

            var booking = await _context.Bookings
                .Include(b => b.User)
                .Include(b => b.Flight)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null)
            {
                return NotFound(new { error = "Booking not found" });
            }

            if (userAuth.Value.Role != "admin" && booking.UserId != userAuth.Value.UserId)
            {
                return Forbid();
            }

            return MapBookingToDto(booking);
        }

        // POST: api/bookings
        [HttpPost]
        public async Task<ActionResult<BookingResponseDto>> CreateBooking(CreateBookingDto createDto)
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null)
            {
                return Unauthorized(new { error = "Unauthorized" });
            }

            var userId = userAuth.Value.UserId;

            // Verify flight exists
            var flight = await _context.Flights.FindAsync(createDto.FlightId);
            if (flight == null)
            {
                return BadRequest(new { error = "Flight not found" });
            }

            var booking = new Booking
            {
                UserId = userId,
                FlightId = createDto.FlightId,
                Passengers = createDto.Passengers,
                Status = BookingStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            // Load relations for mapping
            await _context.Entry(booking).Reference(b => b.Flight).LoadAsync();
            await _context.Entry(booking).Reference(b => b.User).LoadAsync();

            return CreatedAtAction(nameof(GetBooking), new { id = booking.Id }, MapBookingToDto(booking));
        }

        // PATCH: api/bookings/:id/status
        [HttpPatch("{id}/status")]
        public async Task<ActionResult<BookingResponseDto>> UpdateBookingStatus(int id, BookingStatusUpdateDto updateDto)
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null || userAuth.Value.Role != "admin")
            {
                return Unauthorized(new { error = "Only admins can update booking status" });
            }

            var booking = await _context.Bookings
                .Include(b => b.User)
                .Include(b => b.Flight)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null)
            {
                return NotFound(new { error = "Booking not found" });
            }

            if (!string.IsNullOrEmpty(updateDto.Status))
            {
                if (Enum.TryParse<BookingStatus>(updateDto.Status, true, out var parsedStatus))
                {
                    // Check transition to Approved
                    if (parsedStatus == BookingStatus.Approved && booking.Status != BookingStatus.Approved && booking.Flight != null)
                    {
                        if (booking.Flight.Seats >= booking.Passengers)
                        {
                            booking.Flight.Seats -= booking.Passengers;
                            _context.Flights.Update(booking.Flight);
                        }
                        else
                        {
                            return BadRequest(new { error = "Not enough seats left on this flight" });
                        }
                    }

                    booking.Status = parsedStatus;
                }
                else
                {
                    return BadRequest(new { error = $"Invalid status: {updateDto.Status}" });
                }
            }

            if (updateDto.AdminMessage != null)
            {
                booking.AdminMessage = updateDto.AdminMessage;
            }

            _context.Bookings.Update(booking);
            await _context.SaveChangesAsync();

            return MapBookingToDto(booking);
        }

        // PUT: api/bookings/:id
        [HttpPut("{id}")]
        public async Task<ActionResult<BookingResponseDto>> UpdateBooking(int id, UpdateBookingDto updateDto)
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null)
            {
                return Unauthorized(new { error = "Unauthorized" });
            }

            var booking = await _context.Bookings
                .Include(b => b.User)
                .Include(b => b.Flight)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null)
            {
                return NotFound(new { error = "Booking not found" });
            }

            if (userAuth.Value.Role != "admin" && booking.UserId != userAuth.Value.UserId)
            {
                return Forbid();
            }

            if (updateDto.Passengers.HasValue)
                booking.Passengers = updateDto.Passengers.Value;
            if (!string.IsNullOrEmpty(updateDto.Status))
                booking.Status = Enum.Parse<BookingStatus>(updateDto.Status, true);
            if (updateDto.AdminMessage != null)
                booking.AdminMessage = updateDto.AdminMessage;

            _context.Bookings.Update(booking);
            await _context.SaveChangesAsync();

            return MapBookingToDto(booking);
        }

        // DELETE: api/bookings/:id
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteBooking(int id)
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null)
            {
                return Unauthorized(new { error = "Unauthorized" });
            }

            var booking = await _context.Bookings.FindAsync(id);

            if (booking == null)
            {
                return NotFound(new { error = "Booking not found" });
            }

            if (userAuth.Value.Role != "admin" && booking.UserId != userAuth.Value.UserId)
            {
                return Forbid();
            }

            _context.Bookings.Remove(booking);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Booking deleted" });
        }

        private (int UserId, string Role)? GetCurrentUserIdAndRole()
        {
            var authHeader = Request.Headers.Authorization.ToString();
            if (string.IsNullOrEmpty(authHeader) || !authHeader.StartsWith("Bearer "))
            {
                return null;
            }

            var token = authHeader.Substring("Bearer ".Length).Trim();
            try
            {
                var decodedToken = System.Text.Encoding.UTF8.GetString(Convert.FromBase64String(token));
                var parts = decodedToken.Split(':');
                if (parts.Length >= 1 && int.TryParse(parts[0], out var userId))
                {
                    var user = _context.Users.Find(userId);
                    if (user != null)
                    {
                        return (user.Id, user.Role.ToString().ToLower());
                    }
                }
            }
            catch
            {
                // Invalid token
            }

            return null;
        }

        private BookingResponseDto MapBookingToDto(Booking booking)
        {
            return new BookingResponseDto
            {
                Id = booking.Id,
                UserId = booking.UserId,
                FlightId = booking.FlightId,
                Passengers = booking.Passengers,
                Status = booking.Status.ToString().ToLower(),
                AdminMessage = booking.AdminMessage,
                CreatedAt = booking.CreatedAt,
                User = booking.User != null ? new UserResponseDto
                {
                    Id = booking.User.Id,
                    Name = booking.User.Name,
                    Email = booking.User.Email,
                    Role = booking.User.Role.ToString().ToLower(),
                    CreatedAt = booking.User.CreatedAt
                } : null,
                Flight = booking.Flight != null ? new FlightResponseDto
                {
                    Id = booking.Flight.Id,
                    From = booking.Flight.From,
                    To = booking.Flight.To,
                    DepartureDate = booking.Flight.DepartureDate,
                    DepartureTime = booking.Flight.DepartureTime,
                    ArrivalTime = booking.Flight.ArrivalTime,
                    Airline = booking.Flight.Airline,
                    Price = booking.Flight.Price,
                    Seats = booking.Flight.Seats,
                    Status = booking.Flight.Status.ToString().ToLower(),
                    CreatedAt = booking.Flight.CreatedAt
                } : null
            };
        }
    }
}
