using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

public class EstadisticasService
{
    private readonly AppDbContext _context;

    public EstadisticasService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<Herido>> GetAllAsync()
    {
        return await _context.Heridos
            .Where(h => h.DeletedAt == null)
            .ToListAsync();
    }
}
