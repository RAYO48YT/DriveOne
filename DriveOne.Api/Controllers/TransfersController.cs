using System.Security.Claims;
using DriveOne.Api.Data;
using DriveOne.Api.DTOs;
using DriveOne.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DriveOne.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class TransfersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TransfersController(ApplicationDbContext context)
    {
        _context = context;
    }

    // 1. Iniciar Transferencia (Dueño actual)
    [HttpPost("initiate")]
    public async Task<IActionResult> InitiateTransfer([FromBody] CreateTransferDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var vehicle = await _context.Vehicles.FirstOrDefaultAsync(v => v.Id == dto.VehicleId && v.UserId == userId);
        if (vehicle == null)
            return NotFound("Vehículo no encontrado o no te pertenece.");

        var transfer = new Transfer
        {
            VehicleId = dto.VehicleId,
            SellerId = userId
        };

        _context.Transfers.Add(transfer);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Transferencia iniciada", transferCode = transfer.TransferCode });
    }

    // 2. Aceptar Transferencia (Nuevo dueño)
    [HttpPost("accept")]
    public async Task<IActionResult> AcceptTransfer([FromBody] AcceptTransferDto dto)
    {
        var buyerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var transfer = await _context.Transfers
            .Include(t => t.Vehicle)
            .FirstOrDefaultAsync(t => t.TransferCode == dto.TransferCode && t.Status == "Pending");

        if (transfer == null)
            return BadRequest("Código de transferencia inválido o expirado.");

        if (transfer.SellerId == buyerId)
            return BadRequest("No puedes transferirte un vehículo a ti mismo.");

        // Cambiar de dueño al vehículo manteniendo su historial intacto
        transfer.Vehicle!.UserId = buyerId;
        transfer.BuyerId = buyerId;
        transfer.Status = "Accepted";
        transfer.CompletedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new { message = "¡Transferencia completada con éxito! El vehículo ahora está en tu garaje." });
    }
}