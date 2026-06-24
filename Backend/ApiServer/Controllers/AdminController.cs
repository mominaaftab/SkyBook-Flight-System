using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ApiServer.Data;
using ApiServer.Data.Entities;
using ApiServer.Models.Dtos;

namespace ApiServer.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/admin/stats
        [HttpGet("stats")]
        public async Task<ActionResult<AdminStatsDto>> GetStats()
        {
            // Verify authentication & authorization
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null || userAuth.Value.Role != "admin")
            {
                return Unauthorized(new { error = "Only admins can access stats" });
            }

            var totalFlights = await _context.Flights.CountAsync();
            var totalBookings = await _context.Bookings.CountAsync();
            var pendingBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Pending);
            var approvedBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Approved);
            var rejectedBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Rejected);
            var totalUsers = await _context.Users.CountAsync();

            return Ok(new AdminStatsDto
            {
                TotalFlights = totalFlights,
                TotalBookings = totalBookings,
                PendingBookings = pendingBookings,
                ApprovedBookings = approvedBookings,
                RejectedBookings = rejectedBookings,
                TotalUsers = totalUsers
            });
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
    }

    public class AdminStatsDto
    {
        public int TotalFlights { get; set; }
        public int TotalBookings { get; set; }
        public int PendingBookings { get; set; }
        public int ApprovedBookings { get; set; }
        public int RejectedBookings { get; set; }
        public int TotalUsers { get; set; }
    }
}
