using Microsoft.AspNetCore.Identity;

namespace backend.Model;

public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public Role Role { get; set; } = Role.User;

    // Navigation property
    public ICollection<Ticket> CreatedTickets { get; set; } = new List<Ticket>();
}

public enum Role
{
    User = 0,
    Admin = 1
}