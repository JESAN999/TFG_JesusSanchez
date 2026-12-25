using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using backend.Services;

namespace backend.Hubs;

public class IncidenciasHub : Hub
{
    private readonly UsuarioService _usuarioService;

    public IncidenciasHub(UsuarioService usuarioService)
    {
        _usuarioService = usuarioService;
    }

    public override async Task OnConnectedAsync()
    {
        var usuarioId = Context.UserIdentifier;

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
{
    var usuarioId = Context.UserIdentifier;

    if (!string.IsNullOrEmpty(usuarioId))
    {
        var usuario = _usuarioService.GetById(usuarioId);

        if (usuario != null)
        {
            _usuarioService.LimpiarUbicacion(usuarioId);
        }
    }

    await base.OnDisconnectedAsync(exception);
}

    public async Task ActualizarUbicacion(
    double latitud,
    double longitud)
{
    var usuarioId =
        Context.User?.FindFirst(
            ClaimTypes.NameIdentifier
        )?.Value;

    if (string.IsNullOrEmpty(usuarioId))
    {
        return;
    }

    await Clients.All.SendAsync(
        "UbicacionUsuario",
        new
        {
            usuarioId,
            latitud,
            longitud
        }
    );
}

    public async Task ActualizarUsuario(
        string usuarioId,
        string estado,
        string fotoPerfil)
    {
        await Clients.All.SendAsync(
            "UsuarioActualizado",
            new
            {
                usuarioId,
                estado,
                fotoPerfil
            }
        );
    }

    public async Task NuevaIncidencia(object herido)
    {
        await Clients.All.SendAsync(
            "HeridoCreado",
            herido
        );
    }

    public async Task ActualizarIncidencia(object herido)
    {
        await Clients.All.SendAsync(
            "HeridoActualizado",
            herido
        );
    }
}
