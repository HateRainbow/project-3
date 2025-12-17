using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Database;
using backend.DTOs;
using backend.Model;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TicketsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TicketsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TicketDto>>> GetTickets()
    {
        var tickets = await _context.Tickets
            .Include(t => t.Creator)
            .Include(t => t.Status)
            .Select(t => new TicketDto
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                DateCreated = t.DateCreated,
                CreatorUserId = t.CreatorUserId,
                CreatorUsername = t.Creator!.Username,
                StatusId = t.StatusId,
                StatusName = t.Status!.StatusName
            })
            .OrderByDescending(t => t.DateCreated)
            .ToListAsync();

        return Ok(tickets);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TicketDto>> GetTicket(int id)
    {
        var ticket = await _context.Tickets
            .Include(t => t.Creator)
            .Include(t => t.Status)
            .Where(t => t.Id == id)
            .Select(t => new TicketDto
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                DateCreated = t.DateCreated,
                CreatorUserId = t.CreatorUserId,
                CreatorUsername = t.Creator!.Username,
                StatusId = t.StatusId,
                StatusName = t.Status!.StatusName
            })
            .FirstOrDefaultAsync();

        if (ticket == null)
        {
            return NotFound();
        }

        return Ok(ticket);
    }

    [HttpPost]
    public async Task<ActionResult<TicketDto>> CreateTicket(CreateTicketDto dto, [FromQuery] int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
        {
            return BadRequest("User not found");
        }

        var ticket = new Ticket
        {
            Title = dto.Title,
            Description = dto.Description,
            CreatorUserId = userId,
            StatusId = 1, // Default to "Ny"
            DateCreated = DateTime.UtcNow
        };

        _context.Tickets.Add(ticket);
        await _context.SaveChangesAsync();

        var createdTicket = await _context.Tickets
            .Include(t => t.Creator)
            .Include(t => t.Status)
            .Where(t => t.Id == ticket.Id)
            .Select(t => new TicketDto
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                DateCreated = t.DateCreated,
                CreatorUserId = t.CreatorUserId,
                CreatorUsername = t.Creator!.Username,
                StatusId = t.StatusId,
                StatusName = t.Status!.StatusName
            })
            .FirstAsync();

        return CreatedAtAction(nameof(GetTicket), new { id = ticket.Id }, createdTicket);
    }

    [HttpPut("{id}/status")]
    public async Task<ActionResult> UpdateTicketStatus(int id, UpdateTicketStatusDto dto, [FromQuery] int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null || user.Role != Role.Admin)
        {
            return Forbid("Only admins can update ticket status");
        }

        var ticket = await _context.Tickets.FindAsync(id);
        if (ticket == null)
        {
            return NotFound();
        }

        var status = await _context.TicketStatuses.FindAsync(dto.StatusId);
        if (status == null)
        {
            return BadRequest("Invalid status ID");
        }

        ticket.StatusId = dto.StatusId;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteTicket(int id, [FromQuery] int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
        {
            return BadRequest("User not found");
        }

        var ticket = await _context.Tickets.FindAsync(id);
        if (ticket == null)
        {
            return NotFound();
        }

        // Only the creator or admin can delete
        if (ticket.CreatorUserId != userId && user.Role != Role.Admin)
        {
            return Forbid("You don't have permission to delete this ticket");
        }

        _context.Tickets.Remove(ticket);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
