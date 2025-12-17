namespace backend.Model;

public class TicketStatus
{
    public int Id { get; set; }
    public string StatusName { get; set; } = string.Empty;

    // Navigation property
    public ICollection<Ticket> Tickets { get; set; } = new List<Ticket>();
}
