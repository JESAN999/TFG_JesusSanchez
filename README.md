# Plataforma de gestión de emergencias

Aplicación web para coordinar incidencias con heridos: se registran, se sitúan en el mapa
y se asignan a una ambulancia, con todos los puestos conectados en tiempo real.

Es el Trabajo de Fin de Grado de Jesús Sánchez.

> [!WARNING]
> **Proyecto académico.** No es apto para emergencias reales. No está desplegado, y tiene
> [limitaciones de seguridad conocidas](#limitaciones). Ante una emergencia, llama al 112.

![Panel principal con el mapa y la lista de incidencias activas](docs/capturas/panel.png)

## Qué problema resuelve

En una emergencia, la información llega incompleta y por varias vías: una llamada, una nota
de voz o una foto sin dirección. El proyecto la reúne en un solo panel y ayuda a completarla:

- **Descripción hablada o escrita:** un modelo de lenguaje que funciona en local extrae el
  nombre, la gravedad, la causa y la ubicación.
- **Foto sin dirección:** la API la compara con imágenes de calle ya situadas en el mapa
  para estimar dónde se tomó.
- **Coordinación:** cada cambio de estado llega al momento a todos los puestos conectados.

## Capturas

Todos los datos que aparecen son ficticios.

| Crear una incidencia | Asignar una ambulancia |
|---|---|
| ![Formulario para crear una incidencia](docs/capturas/crear-incidencia.png) | ![Ventana para asignar un trabajador](docs/capturas/asignar.png) |
| **Mapa de calor** | **Usuarios** |
| ![Mapa de calor de incidencias](docs/capturas/mapa-calor.png) | ![Lista de usuarios y su estado](docs/capturas/usuarios.png) |

## Arquitectura

```mermaid
flowchart LR
    F["Frontend<br/>React + Leaflet"] <-->|"REST y SignalR"| B["Backend<br/>ASP.NET Core 8"]
    B --> D[("SQLite")]
    B -->|"descripción"| O["Ollama<br/>Qwen3 8B"]
    B -->|"foto"| A["Reconocimiento de lugares<br/>FastAPI"]
    A --> V["AnyLoc: DINOv2 + VLAD"]
    V --> X[("Índice FAISS<br/>imágenes de Mapillary")]
    B -->|"direcciones"| N["Nominatim<br/>OpenStreetMap"]
    B -->|"mapa de calor"| M["Script de Python<br/>Folium"]
```

**Cómo se estima el lugar de una foto.** DINOv2 extrae las características de la imagen y VLAD
las resume en un único descriptor. FAISS busca las 10 imágenes más parecidas, y la posición es
la media de sus coordenadas, ponderada por el parecido.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| `backend/` | C#, .NET 8, ASP.NET Core, Entity Framework Core, SQLite, JWT, SignalR |
| `frontend/` | React 19, Vite, React Router, Leaflet, Tailwind CSS |
| `analytics/` | Python 3.10, FastAPI, PyTorch, AnyLoc, DINOv2, VLAD, FAISS, Folium |
| IA local | Qwen3 8B con Ollama |

## Cómo arrancarlo

Con el backend y el frontend ya se puede usar la aplicación. Qwen y el reconocimiento de
lugares son opcionales: sin ellos, los datos y la ubicación se rellenan a mano.

### 1. Backend

Necesita el [SDK de .NET 8](https://dotnet.microsoft.com/download/dotnet/8.0).

```bash
cd backend
cp .env.example .env
```

Rellena en `backend/.env` estas dos variables:

| Variable | Para qué sirve |
|---|---|
| `Jwt__Key` | Firma las sesiones. Texto aleatorio de 32 caracteres o más |
| `Admin__Password` | Contraseña del usuario `admin`, que se crea la primera vez |

```bash
dotnet run
```

Queda en `http://localhost:5000`, con la documentación de la API en `/swagger`. La base de
datos se crea sola al arrancar.

El **mapa de calor** necesita además Python con Folium (`pip install folium`). Si `python` no
está en el `PATH`, indica su ruta en `Python__Ejecutable`.

### 2. Frontend

Necesita Node.js 22 o posterior.

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173` y entra con el usuario `admin` y la contraseña que hayas puesto.

### 3. Extracción de datos con Qwen (opcional)

Instala [Ollama](https://ollama.com/) y descarga el modelo:

```bash
ollama pull qwen3:8b
```

El dictado por voz usa el reconocimiento del navegador, que no todos ofrecen.

### 4. Reconocimiento de lugares (opcional)

Necesita Conda. El modelo es grande y está configurado para ejecutarse en la CPU, así que
crear los descriptores de todas las imágenes es lento.

1. Crea el entorno y descarga AnyLoc:

   ```bash
   cd analytics
   conda env create -f environment.yml
   conda activate AnyLoc310
   git clone https://github.com/AnyLoc/AnyLoc
   ```

2. Consigue el vocabulario VLAD siguiendo las instrucciones de
   [AnyLoc](https://github.com/AnyLoc/AnyLoc) y colócalo en
   `AnyLoc/cache/vocabulary/dinov2_vitg14/l31_value_c32/urban/c_centers.pt`.

3. Copia `.env.example` como `.env`, pon tu token de
   [Mapillary](https://www.mapillary.com/dashboard/developers) y descarga las imágenes:

   ```bash
   python download_mapillary/download_dataset.py
   ```

   Con `--limite 20` descarga solo las 20 primeras.

4. Crea el índice y arranca el servicio, que queda en `http://localhost:8000`:

   ```bash
   python generate_database.py
   python create_faiss_index.py
   python main.py
   ```

## Limitaciones

- **Seguridad.** Las contraseñas se guardan sin cifrar y casi ningún endpoint exige haber
  iniciado sesión. Debe usarse solo en local y con datos ficticios.
- **Zona cubierta.** El reconocimiento de lugares solo sirve para Elche, Santa Pola y sus
  alrededores, de donde son las 2.084 imágenes de referencia.
- **Fotos solo por la API.** El panel web todavía no permite subir una foto para situarla.
- **La IA puede equivocarse.** Lo que propone, incluida la gravedad, debe revisarlo siempre
  una persona.
- **Servicios externos.** Los mapas y la búsqueda de direcciones necesitan conexión a internet.
- **Sin pruebas automáticas.**

## Autoría y créditos

Desarrollado por **Jesús Sánchez** como Trabajo de Fin de Grado.

<a href="https://www.mapillary.com/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/mapillary-claro.png">
    <img src="docs/mapillary-oscuro.png" alt="Mapillary" width="180">
  </picture>
</a>

- **Imágenes de calle:** [Mapillary](https://www.mapillary.com/) y las personas que las aportan,
  con licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). El
  repositorio incluye solo [12 como muestra](analytics/muestra/README.md), con el enlace a cada
  original.
- **Mapas y direcciones:** © colaboradores de
  [OpenStreetMap](https://www.openstreetmap.org/copyright).
- **Reconocimiento de lugares:** [AnyLoc](https://github.com/AnyLoc/AnyLoc) y
  [DINOv2](https://github.com/facebookresearch/dinov2).
