namespace backend.Model;

public class Ticket
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime DateCreated { get; set; } = DateTime.UtcNow;

    // Foreign Keys
    public int CreatorUserId { get; set; }
    public int StatusId { get; set; }

    // Navigation properties
    public User? Creator { get; set; }
    public TicketStatus? Status { get; set; }
}