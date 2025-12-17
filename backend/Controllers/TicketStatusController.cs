using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Database;
using backend.DTOs;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TicketStatusController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TicketStatusController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TicketStatusDto>>> GetStatuses()
    {
        var statuses = await _context.TicketStatuses
            .Select(s => new TicketStatusDto
            {
                Id = s.Id,
                StatusName = s.StatusName
            })
            .ToListAsync();

        return Ok(statuses);
    }
}
