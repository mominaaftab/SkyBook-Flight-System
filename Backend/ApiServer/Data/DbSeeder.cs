using System;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using ApiServer.Data.Entities;

namespace ApiServer.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(AppDbContext context)
        {
            // Seed Users
            if (!context.Users.Any())
            {
                context.Users.Add(new User
                {
                    Name = "Admin User",
                    Email = "adminpanel@skybook.com",
                    Password = HashPassword("admin123"),
                    Role = UserRole.Admin,
                    CreatedAt = DateTime.UtcNow
                });

                context.Users.Add(new User
                {
                    Name = "Regular User",
                    Email = "user@skybook.com",
                    Password = HashPassword("user123"),
                    Role = UserRole.User,
                    CreatedAt = DateTime.UtcNow
                });

                await context.SaveChangesAsync();
            }

            // Seed Flights
            if (!context.Flights.Any())
            {
                var today = DateTime.Today;

                context.Flights.Add(new Flight
                {
                    From = "New York (JFK)",
                    To = "London (LHR)",
                    DepartureDate = today.AddDays(2).ToString("yyyy-MM-dd"),
                    DepartureTime = "08:30 AM",
                    ArrivalTime = "08:45 PM",
                    Airline = "Delta Air Lines",
                    Price = 450.00m,
                    Seats = 120,
                    Status = FlightStatus.Active,
                    CreatedAt = DateTime.UtcNow
                });

                context.Flights.Add(new Flight
                {
                    From = "Tokyo (NRT)",
                    To = "San Francisco (SFO)",
                    DepartureDate = today.AddDays(3).ToString("yyyy-MM-dd"),
                    DepartureTime = "11:00 AM",
                    ArrivalTime = "09:30 AM",
                    Airline = "United Airlines",
                    Price = 850.00m,
                    Seats = 80,
                    Status = FlightStatus.Active,
                    CreatedAt = DateTime.UtcNow
                });

                context.Flights.Add(new Flight
                {
                    From = "Paris (CDG)",
                    To = "Rome (FCO)",
                    DepartureDate = today.AddDays(1).ToString("yyyy-MM-dd"),
                    DepartureTime = "02:15 PM",
                    ArrivalTime = "04:20 PM",
                    Airline = "Air France",
                    Price = 120.00m,
                    Seats = 150,
                    Status = FlightStatus.Active,
                    CreatedAt = DateTime.UtcNow
                });

                context.Flights.Add(new Flight
                {
                    From = "London (LHR)",
                    To = "Dubai (DXB)",
                    DepartureDate = today.AddDays(5).ToString("yyyy-MM-dd"),
                    DepartureTime = "10:00 PM",
                    ArrivalTime = "08:00 AM",
                    Airline = "Emirates",
                    Price = 600.00m,
                    Seats = 200,
                    Status = FlightStatus.Active,
                    CreatedAt = DateTime.UtcNow
                });

                context.Flights.Add(new Flight
                {
                    From = "Sydney (SYD)",
                    To = "Singapore (SIN)",
                    DepartureDate = today.AddDays(4).ToString("yyyy-MM-dd"),
                    DepartureTime = "01:05 PM",
                    ArrivalTime = "06:40 PM",
                    Airline = "Singapore Airlines",
                    Price = 550.00m,
                    Seats = 180,
                    Status = FlightStatus.Active,
                    CreatedAt = DateTime.UtcNow
                });

                await context.SaveChangesAsync();
            }
        }

        private static string HashPassword(string password)
        {
            using (var sha256 = SHA256.Create())
            {
                var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashedBytes);
            }
        }
    }
}
