import { API_BASE } from "../config";

const API_URL = `${API_BASE}/api/heridos`;

const mapHerido = (h) => ({
  id: h.id ?? h.Id,
  rev: h._rev ?? h._Rev,
  nombre: h.nombre ?? h.Nombre,
  gravedad: h.gravedad ?? h.Gravedad,
  descripcion: h.descripcion ?? h.Descripcion,
  causa: h.causa ?? h.Causa,
  ubicacion: h.ubicacion ?? h.Ubicacion,
  pais: h.pais ?? h.Pais,
  provincia: h.provincia ?? h.Provincia,
  ciudad: h.ciudad ?? h.Ciudad,
  latitud: h.latitud ?? h.Latitud,
  longitud: h.longitud ?? h.Longitud,
  imagenBase64: h.imagenBase64 ?? h.ImagenBase64,
  createdBy: h.createdBy ?? h.CreatedBy,
  updatedBy: h.updatedBy ?? h.UpdatedBy,
  estado: h.estado ?? h.Estado,
});

const crear = async (herido) => {
    const res = await fetch(API_URL + "/Crear", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(herido),
  });

  const data = await res.json();

  if (!res.ok) {
      throw new Error(
          JSON.stringify(data.errors)
      );
  }

  return mapHerido(data);
}

const editar = async (id, herido) => {
  const res = await fetch(`${API_URL}/Editar/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(herido),
  });

  const data = await res.json();

  if (!res.ok) {
      throw new Error(
          JSON.stringify(data.errors)
      );
  }

  return mapHerido(data);
}

const getAll = async () => {
  const res = await fetch(API_URL + "/GetAll");

  if (!res.ok) throw new Error("Error cargando heridos");

  const data = await res.json();
  return data.map(mapHerido);
};

const getById = async (id) => {
  const res = await fetch(`${API_URL}/${id}`);
  const data = await res.json();
  return mapHerido(data);
};

const create = async (herido) => {
  const res = await fetch(API_URL + "/Create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(herido),
  });

  const data = await res.json();
  return mapHerido(data);
};

const remove = async (id) => {
  const res = await fetch(`${API_URL}/Delete/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) throw new Error("Error eliminando herido");
};

const borrarTodo = async () => {
  const res = await fetch(API_URL + "/clear", {
    method: "DELETE"
  });

  if (!res.ok) {
    throw new Error("Error borrando la base de datos");
  }

  return res.json();
};

const edit = async (id, herido) => {
  const res = await fetch(
    `${API_URL}/edit/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(herido)
    }
  );

  if (!res.ok) {
    throw new Error("Error editando herido");
  }

  return true;
};

export default {
  crear,
  editar,
  getAll,
  getById,
  create,
  edit,
  delete: remove,
  borrarTodo,
};
