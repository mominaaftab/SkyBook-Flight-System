using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ApiServer.Data;
using ApiServer.Data.Entities;
using ApiServer.Models.Dtos;

namespace ApiServer.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FlightsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public FlightsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/flights
        [HttpGet]
        public async Task<ActionResult<IEnumerable<FlightResponseDto>>> GetFlights(
            [FromQuery] string? from,
            [FromQuery] string? to,
            [FromQuery] string? date)
        {
            var flights = await _context.Flights.ToListAsync();

            if (!string.IsNullOrEmpty(from))
            {
                flights = flights.Where(f => f.From.Contains(from, StringComparison.OrdinalIgnoreCase)).ToList();
            }

            if (!string.IsNullOrEmpty(to))
            {
                flights = flights.Where(f => f.To.Contains(to, StringComparison.OrdinalIgnoreCase)).ToList();
            }

            if (!string.IsNullOrEmpty(date))
            {
                flights = flights.Where(f => f.DepartureDate == date).ToList();
            }

            return flights.Select(f => MapFlightToDto(f)).ToList();
        }

        // GET: api/flights/:id
        [HttpGet("{id}")]
        public async Task<ActionResult<FlightResponseDto>> GetFlight(int id)
        {
            var flight = await _context.Flights.FindAsync(id);

            if (flight == null)
            {
                return NotFound(new { error = "Flight not found" });
            }

            return MapFlightToDto(flight);
        }

        // POST: api/flights
        [HttpPost]
        public async Task<ActionResult<FlightResponseDto>> CreateFlight(CreateFlightDto createDto)
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null || userAuth.Value.Role != "admin")
            {
                return Unauthorized(new { error = "Only admins can create flights" });
            }

            var flight = new Flight
            {
                From = createDto.From,
                To = createDto.To,
                DepartureDate = createDto.DepartureDate,
                DepartureTime = createDto.DepartureTime,
                ArrivalTime = createDto.ArrivalTime,
                Airline = createDto.Airline,
                Price = createDto.Price,
                Seats = createDto.Seats,
                Status = Enum.Parse<FlightStatus>(createDto.Status, true),
                CreatedAt = DateTime.UtcNow
            };

            _context.Flights.Add(flight);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetFlight), new { id = flight.Id }, MapFlightToDto(flight));
        }

        // PUT: api/flights/:id
        [HttpPut("{id}")]
        public async Task<ActionResult<FlightResponseDto>> UpdateFlight(int id, UpdateFlightDto updateDto)
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null || userAuth.Value.Role != "admin")
            {
                return Unauthorized(new { error = "Only admins can update flights" });
            }

            var flight = await _context.Flights.FindAsync(id);

            if (flight == null)
            {
                return NotFound(new { error = "Flight not found" });
            }

            if (!string.IsNullOrEmpty(updateDto.From))
                flight.From = updateDto.From;
            if (!string.IsNullOrEmpty(updateDto.To))
                flight.To = updateDto.To;
            if (!string.IsNullOrEmpty(updateDto.DepartureDate))
                flight.DepartureDate = updateDto.DepartureDate;
            if (!string.IsNullOrEmpty(updateDto.DepartureTime))
                flight.DepartureTime = updateDto.DepartureTime;
            if (!string.IsNullOrEmpty(updateDto.ArrivalTime))
                flight.ArrivalTime = updateDto.ArrivalTime;
            if (!string.IsNullOrEmpty(updateDto.Airline))
                flight.Airline = updateDto.Airline;
            if (updateDto.Price.HasValue)
                flight.Price = updateDto.Price.Value;
            if (updateDto.Seats.HasValue)
                flight.Seats = updateDto.Seats.Value;
            if (!string.IsNullOrEmpty(updateDto.Status))
                flight.Status = Enum.Parse<FlightStatus>(updateDto.Status, true);

            _context.Flights.Update(flight);
            await _context.SaveChangesAsync();

            return MapFlightToDto(flight);
        }

        // DELETE: api/flights/:id
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteFlight(int id)
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null || userAuth.Value.Role != "admin")
            {
                return Unauthorized(new { error = "Only admins can delete flights" });
            }

            var flight = await _context.Flights.FindAsync(id);

            if (flight == null)
            {
                return NotFound(new { error = "Flight not found" });
            }

            _context.Flights.Remove(flight);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Flight deleted" });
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

        private FlightResponseDto MapFlightToDto(Flight flight)
        {
            return new FlightResponseDto
            {
                Id = flight.Id,
                From = flight.From,
                To = flight.To,
                DepartureDate = flight.DepartureDate,
                DepartureTime = flight.DepartureTime,
                ArrivalTime = flight.ArrivalTime,
                Airline = flight.Airline,
                Price = flight.Price,
                Seats = flight.Seats,
                Status = flight.Status.ToString().ToLower(),
                CreatedAt = flight.CreatedAt
            };
        }
    }
}
