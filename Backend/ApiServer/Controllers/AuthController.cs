using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ApiServer.Data;
using ApiServer.Data.Entities;
using ApiServer.Models.Dtos;
using System.Security.Cryptography;
using System.Text;

namespace ApiServer.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuthController(AppDbContext context)
        {
            _context = context;
        }

        // POST: api/auth/signup
        [HttpPost("signup")]
        public async Task<ActionResult<LoginResponseDto>> Signup(RegisterUserDto registerDto)
        {
            // Prevent creation of admin account via public registration
            if (string.Equals(registerDto.Email, "adminpanel@skybook.com", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { error = "Admin account cannot be created via registration" });
            }
            var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == registerDto.Email.ToLower());
            if (existingUser != null)
            {
                return BadRequest(new { error = "User with this email already exists" });
            }

            var user = new User
            {
                Name = registerDto.Name,
                Email = registerDto.Email,
                Password = HashPassword(registerDto.Password),
                Role = UserRole.User,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var token = GenerateSimpleToken(user.Id);

            return CreatedAtAction(nameof(GetMe), new { id = user.Id }, new LoginResponseDto
            {
                Token = token,
                User = MapUserToDto(user)
            });
        }

        // POST: api/auth/login
        [HttpPost("login")]
        public async Task<ActionResult<LoginResponseDto>> Login(LoginUserDto loginDto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == loginDto.Email.ToLower());
            if (user == null || !VerifyPassword(loginDto.Password, user.Password))
            {
                return Unauthorized(new { error = "Invalid email or password" });
            }

            // TODO: Generate JWT token instead of using placeholder
            var token = GenerateSimpleToken(user.Id);

            return Ok(new LoginResponseDto
            {
                Token = token,
                User = MapUserToDto(user)
            });
        }

        // GET: api/auth/me
        [HttpGet("me")]
        public async Task<ActionResult<UserResponseDto>> GetMe()
        {
            // Extract userId from token
            var token = Request.Headers.Authorization.ToString().Replace("Bearer ", "");
            
            if (string.IsNullOrEmpty(token))
            {
                return Unauthorized(new { error = "No token provided" });
            }

            var userId = ExtractUserIdFromToken(token);
            if (userId == null)
            {
                return Unauthorized(new { error = "Invalid token" });
            }

            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                return NotFound(new { error = "User not found" });
            }

            return MapUserToDto(user);
        }

        // POST: api/auth/logout
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            // With token-based auth, logout is handled client-side by clearing the token.
            return Ok(new { message = "Logged out successfully" });
        }

        private string HashPassword(string password)
        {
            using (var sha256 = SHA256.Create())
            {
                var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashedBytes);
            }
        }

        private bool VerifyPassword(string password, string hash)
        {
            var hashOfInput = HashPassword(password);
            return hashOfInput == hash;
        }

        private string GenerateSimpleToken(int userId)
        {
            // TODO: Replace with proper JWT token generation
            // For now, return a simple base64 encoded token
            var tokenData = $"{userId}:{DateTime.UtcNow.Ticks}";
            return Convert.ToBase64String(Encoding.UTF8.GetBytes(tokenData));
        }

        private int? ExtractUserIdFromToken(string token)
        {
            try
            {
                var decodedToken = Encoding.UTF8.GetString(Convert.FromBase64String(token));
                var parts = decodedToken.Split(':');
                if (parts.Length >= 1 && int.TryParse(parts[0], out var userId))
                {
                    return userId;
                }
            }
            catch
            {
                // Invalid token format
            }

            return null;
        }

        private UserResponseDto MapUserToDto(User user)
        {
            return new UserResponseDto
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                Role = user.Role.ToString().ToLower(),
                CreatedAt = user.CreatedAt
            };
        }
    }
}
