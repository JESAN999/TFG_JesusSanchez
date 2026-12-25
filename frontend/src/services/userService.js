import { API_BASE } from "../config";

const API_URL = `${API_BASE}/api/usuarios`;

const mapUser = (u) => ({
  id: u.id ?? u.Id,
  nombreUsuario: u.nombreUsuario ?? u.NombreUsuario,
  password: u.password ?? u.Password,
  nombreCompleto: u.nombreCompleto ?? u.NombreCompleto,
  rol: u.rol ?? u.Rol,
  unidad: u.unidad ?? u.Unidad,
  tipoOperativo: u.tipoOperativo ?? u.TipoOperativo,
  fotoPerfil: u.fotoPerfil ?? u.FotoPerfil,
  estado: u.estado ?? u.Estado,
  telefono: u.telefono ?? u.Telefono,
  createdAt: u.createdAt ?? u.CreatedAt,
  updatedAt: u.updatedAt ?? u.UpdatedAt,
  deletedAt: u.deletedAt ?? u.DeletedAt,
  deletedBy: u.deletedBy ?? u.DeletedBy,
  idIncidencia: u.idIncidencia ?? u.IdIncidencia,
});

const getAll = async () => {
  const res = await fetch(API_URL + "/GetAll");

  if (!res.ok) throw new Error("Error cargando users");

  const data = await res.json();
  return data.map(mapUser);
};

const getById = async (id) => {
  const res = await fetch(`${API_URL}/${id}`);
  const data = await res.json();
  return mapUser(data);
};

const create = async (nuevo) => {

  const res = await fetch(API_URL + "/Create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(nuevo),
  });

  if (!res.ok) {
    throw new Error("Error creando usuario");
  }

  return await res.json();

};

const edit = async (id, usuario) => {
  const res = await fetch(
    `${API_URL}/edit/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(usuario)
    }
  );

  if (!res.ok) {
    throw new Error("Error editando usuario");
  }

  return true;
};

const remove = async (rol, idBorrado) => {
    if(rol !== "admin")
    {
        throw new Error("Error eliminando usuario");
    }

  const res = await fetch(`${API_URL}/${idBorrado}`, {
    method: "DELETE",
  });

  if (!res.ok) throw new Error("Error eliminando usuario");
};

const deleteAll = async (rol) => {
    if(rol !== "admin")
    {
        throw new Error("Error eliminando usuarios");
    }
    const res = await fetch(API_URL + "/Clear", {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error("Error borrando la base de datos");
  }

  return res.json();
}

const asignarIncidencia = async (usuarioId, incidenciaId) => {

  const res = await fetch(
      `${API_URL}/AsignarIncidencia/${usuarioId}/${incidenciaId}`,
      {
          method: "POST"
      }
  );

  if (!res.ok) {

      const error = await res.text();

      throw new Error(
          error || "Error asignando incidencia"
      );

  }

  return await res.json();

};

const desasignarIncidencia = async (usuarioId) => {
  const res = await fetch(
      `${API_URL}/DesasignarIncidencia/${usuarioId}`,
      {
          method: "POST"
      }
  );

  if (!res.ok) {

      const error = await res.text();

      throw new Error(
          error || "Error asignando incidencia"
      );

  }

  return await res.json();
}

export default{
    getAll, create, getById, edit, remove, deleteAll, asignarIncidencia, desasignarIncidencia
}
