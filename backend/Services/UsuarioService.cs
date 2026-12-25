using Microsoft.AspNetCore.Mvc;
using backend.Models;
using backend.Data;
using backend.Dtos;

namespace backend.Services
{
    public class UsuarioService
    {
        private readonly AppDbContext _context;

        public UsuarioService(AppDbContext context)
        {
            _context = context;
        }

        public List<Usuario> GetAll()
        {
            return _context.Usuarios
                .Where(u => u.DeletedAt == null)
                .ToList();
        }

        public Usuario? GetById(string id)
        {
            return _context.Usuarios.FirstOrDefault(u => u.Id == id);
        }

        public Usuario Add(Usuario usuario)
        {
            if (_context.Usuarios.Any(u => u.NombreUsuario == usuario.NombreUsuario && u.DeletedAt == null))
            {
                throw new Exception("El nombre de usuario ya existe");
            }

            usuario.CreatedAt = DateTime.UtcNow;
            usuario.UpdatedAt = DateTime.UtcNow;

            _context.Usuarios.Add(usuario);

            _context.SaveChanges();

            return usuario;
        }

        public bool Edit(string id, Usuario update)
        {
            var item = _context.Usuarios.FirstOrDefault(u => u.Id == id);
            if(item == null)
            {
                return false;
            }

            item.NombreUsuario = update.NombreUsuario;
            item.Password = update.Password;
            item.NombreCompleto = update.NombreCompleto;
            item.Rol = update.Rol;
            item.Unidad = update.Unidad;
            item.TipoOperativo = update.TipoOperativo;
            item.Telefono = update.Telefono;
            item.FotoPerfil = update.FotoPerfil;
            item.UpdatedAt = DateTime.UtcNow;

            _context.SaveChanges();

            return true;
        }

        public bool ChangeRol(string idAdmin, string idPromocionado)
        {
            var promocionado = _context.Usuarios.FirstOrDefault(u => u.Id == idPromocionado);
            var admin = _context.Usuarios.FirstOrDefault(u => u.Id == idAdmin);

            if(promocionado == null || admin == null)
            {
                return false;
            }

            if(admin.Rol != "admin")
            {
                return false;
            }

            promocionado.Rol = "admin";

            _context.SaveChanges();

            return true;
        }

        public bool Delete(string id)
        {
            var item = _context.Usuarios.FirstOrDefault(u => u.Id == id);

            if(item == null)
            {
                return false;
            }

            item.DeletedAt = DateTime.UtcNow;
            item.UpdatedAt = DateTime.UtcNow;

            _context.SaveChanges();

            return true;
        }

        public void ClearAll()
        {
            var all = _context.Usuarios.ToList();

            _context.Usuarios.RemoveRange(all);

            _context.SaveChanges();
        }

        public string Auth(string id, string pass)
        {
            var item = _context.Usuarios.FirstOrDefault(u => u.Id == id);

            if(item == null)
            {
                return string.Empty;
            }

            if(!pass.Equals(item.Password))
            {
                return string.Empty;
            }

            return item.Rol;
        }

        public bool Update(UserUpdateDto userUpdateDto)
        {
            var item = _context.Usuarios.FirstOrDefault(u => u.Id == userUpdateDto.Id);
            if(item == null)
            {
                return false;
            }
            item.FotoPerfil = userUpdateDto.FotoPerfil;
            item.Estado = userUpdateDto.Estado;

            _context.SaveChanges();
            return true;
        }

        public bool AsignarIncidencia(string usuarioId, string incidenciaId)
        {
            var usuario = _context.Usuarios
                .FirstOrDefault(u => u.Id == usuarioId);

            if (usuario == null)
            {
                return false;
            }

            var incidencia = _context.Heridos
                .FirstOrDefault(h => h.Id == incidenciaId);

            if (incidencia == null)
            {
                return false;
            }

            // Solo los operativos pueden recibir incidencias
            if (usuario.Rol != "operativo")
            {
                return false;
            }

            // El usuario debe estar disponible
            if (usuario.Estado != "Disponible")
            {
                return false;
            }

            // No puede tener otra incidencia asignada
            if (!string.IsNullOrEmpty(usuario.IdIncidencia))
            {
                return false;
            }

            // La incidencia debe estar activa
            if (incidencia.Estado != "Activa")
            {
                return false;
            }

            // -------------------------
            // ASIGNACIÓN
            // -------------------------

            usuario.IdIncidencia = incidencia.Id;
            usuario.Estado = "Ocupado";
            usuario.UpdatedAt = DateTime.UtcNow;

            incidencia.Estado = "Asignada";
            incidencia.UpdatedAt = DateTime.UtcNow;

            _context.SaveChanges();

            return true;
        }

        public bool DesasignarIncidencia(string usuarioId)
        {
            var usuario = _context.Usuarios
                .FirstOrDefault(u => u.Id == usuarioId);

            if (usuario == null)
            {
                return false;
            }

            // El usuario debe tener una incidencia asignada
            if (string.IsNullOrEmpty(usuario.IdIncidencia))
            {
                return false;
            }

            var incidencia = _context.Heridos
                .FirstOrDefault(h => h.Id == usuario.IdIncidencia);

            if (incidencia == null)
            {
                return false;
            }

            // -------------------------
            // DESASIGNACIÓN
            // -------------------------

            usuario.IdIncidencia = null;
            usuario.Estado = "Disponible";
            usuario.UpdatedAt = DateTime.UtcNow;

            incidencia.Estado = "Activa";
            incidencia.UpdatedAt = DateTime.UtcNow;

            _context.SaveChanges();

            return true;
        }

        public bool FinalizarIncidencia(string usuarioId)
        {
            var usuario = _context.Usuarios
                .FirstOrDefault(u => u.Id == usuarioId);

            if (usuario == null)
            {
                return false;
            }

            if (string.IsNullOrEmpty(usuario.IdIncidencia))
            {
                return false;
            }

            var incidencia = _context.Heridos
                .FirstOrDefault(h => h.Id == usuario.IdIncidencia);

            if (incidencia == null)
            {
                return false;
            }

            // -------------------------
            // FINALIZACIÓN
            // -------------------------

            usuario.IdIncidencia = null;
            usuario.Estado = "Disponible";
            usuario.UpdatedAt = DateTime.UtcNow;

            incidencia.Estado = "Resuelta";
            incidencia.UpdatedAt = DateTime.UtcNow;

            _context.SaveChanges();

            return true;
        }

    public bool ActualizarUbicacion(
        string usuarioId,
        double latitud,
        double longitud)
    {
        var usuario = _context.Usuarios
            .FirstOrDefault(u => u.Id == usuarioId);

        if (usuario == null)
        {
            return false;
        }

        usuario.Latitud = latitud;
        usuario.Longitud = longitud;
        usuario.UpdatedAt = DateTime.UtcNow;

        _context.SaveChanges();

        return true;
    }

        public bool LimpiarUbicacion(string id)
        {
            var usuario = _context.Usuarios
                .FirstOrDefault(u => u.Id == id);

            if (usuario == null)
            {
                return false;
            }

            usuario.Latitud = null;
            usuario.Longitud = null;
            usuario.UpdatedAt = DateTime.UtcNow;

            _context.SaveChanges();

            return true;
        }
    }
}
