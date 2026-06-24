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
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsersController(AppDbContext context)
        {
            _context = context;
        }

        // POST: api/users/register
        [HttpPost("register")]
        public async Task<ActionResult<UserResponseDto>> Register(RegisterUserDto registerDto)
        {
            // Check if user already exists
            // Prevent creation of admin account via public registration
            if (string.Equals(registerDto.Email, "adminpanel@skybook.com", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { error = "Admin account cannot be created via registration" });
            }
            var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == registerDto.Email);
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

            return CreatedAtAction(nameof(GetUser), new { id = user.Id }, MapUserToDto(user));
        }

        // POST: api/users/login
        [HttpPost("login")]
        public async Task<ActionResult<LoginResponseDto>> Login(LoginUserDto loginDto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == loginDto.Email);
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

        // GET: api/users/:id
        [HttpGet("{id}")]
        public async Task<ActionResult<UserResponseDto>> GetUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
            {
                return NotFound(new { error = "User not found" });
            }

            return MapUserToDto(user);
        }

        // GET: api/admin/users
        [HttpGet("/api/admin/users")]
        public async Task<ActionResult<IEnumerable<UserResponseDto>>> GetUsers()
        {
            var userAuth = GetCurrentUserIdAndRole();
            if (userAuth == null || userAuth.Value.Role != "admin")
            {
                return Unauthorized(new { error = "Only admins can list users" });
            }

            var users = await _context.Users.ToListAsync();
            return users.Select(u => MapUserToDto(u)).ToList();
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
