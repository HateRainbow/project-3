using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Database;
using backend.DTOs;
using backend.Model;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AuthController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost("register")]
    public async Task<ActionResult<UserDto>> Register(RegisterDto dto)
    {
        if (await _context.Users.AnyAsync(u => u.Username == dto.Username))
        {
            return BadRequest("Username already exists");
        }

        var user = new User
        {
            Username = dto.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = Role.User
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return Ok(new UserDto
        {
            Id = user.Id,
            Username = user.Username,
            Role = user.Role.ToString()
        });
    }

    [HttpPost("login")]
    public async Task<ActionResult<UserDto>> Login(LoginDto dto)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == dto.Username);

        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
        {
            return Unauthorized("Invalid username or password");
        }

        var roleString = user.Role.ToString();
        Console.WriteLine($"User logged in: {user.Username}, Role: {roleString} (value: {(int)user.Role})");

        return Ok(new UserDto
        {
            Id = user.Id,
            Username = user.Username,
            Role = roleString
        });
    }

    // Temporary endpoint to create admin user - DELETE IN PRODUCTION
    [HttpPost("setup-admin")]
    public async Task<ActionResult<UserDto>> SetupAdmin()
    {
        var existingAdmin = await _context.Users.FirstOrDefaultAsync(u => u.Username == "admin");

        if (existingAdmin != null)
        {
            // Update existing admin with correct password
            existingAdmin.PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123");
            existingAdmin.Role = Role.Admin;
            await _context.SaveChangesAsync();

            return Ok(new UserDto
            {
                Id = existingAdmin.Id,
                Username = existingAdmin.Username,
                Role = existingAdmin.Role.ToString()
            });
        }

        var admin = new User
        {
            Username = "admin",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
            Role = Role.Admin
        };

        _context.Users.Add(admin);
        await _context.SaveChangesAsync();

        return Ok(new UserDto
        {
            Id = admin.Id,
            Username = admin.Username,
            Role = admin.Role.ToString()
        });
    }

    // Debug endpoint to check users
    [HttpGet("users")]
    public async Task<ActionResult> GetUsers()
    {
        var users = await _context.Users.Select(u => new { u.Id, u.Username, u.Role }).ToListAsync();
        return Ok(users);
    }
}
