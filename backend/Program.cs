using backend;
using backend.Services;
using backend.Data;
using backend.Hubs;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

// Carga backend/.env antes de leer la configuración.
ArchivoEnv.Cargar(Path.Combine(Directory.GetCurrentDirectory(), ".env"));

var builder = WebApplication.CreateBuilder(args);

var claveJwt = builder.Configuration["Jwt:Key"];

if (string.IsNullOrWhiteSpace(claveJwt))
    throw new InvalidOperationException(
        "Falta Jwt__Key. Defínela en backend/.env (ver .env.example).");

// =====================================================
// AUTENTICACIÓN JWT
// =====================================================

builder.Services.AddAuthentication(
    JwtBearerDefaults.AuthenticationScheme
)
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,

        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],

        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(
                claveJwt
            )
        )
    };

    // =================================================
    // PERMITIR JWT EN SIGNALR
    // =================================================

    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken =
                context.Request.Query["access_token"];

            var path =
                context.HttpContext.Request.Path;

            if (!string.IsNullOrEmpty(accessToken) &&
                path.StartsWithSegments("/incidenciasHub"))
            {
                context.Token = accessToken;
            }

            return Task.CompletedTask;
        }
    };
});

// =====================================================
// SERVICIOS
// =====================================================

builder.Services.AddControllers();

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen();

builder.Services.AddSignalR();

builder.Services.AddScoped<AuthService>();

builder.Services.AddScoped<UsuarioService>();

builder.Services.AddScoped<HeridosService>();

builder.Services.AddScoped<EstadisticasService>();

builder.Services.AddScoped<QwenService>();

// =====================================================
// CORS
// =====================================================

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// =====================================================
// BASE DE DATOS
// =====================================================

builder.Services.AddDbContext<AppDbContext>(
    options =>
        options.UseSqlite("Data Source=heridos.db")
);

// =====================================================
// SERVIDOR
// =====================================================

builder.WebHost.UseUrls(
    "http://0.0.0.0:5000"
);

var app = builder.Build();

// =====================================================
// MIDDLEWARE
// =====================================================

app.UseCors("AllowFrontend");

app.UseAuthentication();

app.UseAuthorization();

// =====================================================
// ENDPOINTS
// =====================================================

app.MapControllers();

app.MapHub<IncidenciasHub>(
    "/incidenciasHub"
);

// =====================================================
// SWAGGER
// =====================================================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();

    app.UseSwaggerUI();
}

// =====================================================
// SEED
// =====================================================

using (var scope = app.Services.CreateScope())
{
    var context =
        scope.ServiceProvider
            .GetRequiredService<AppDbContext>();

    context.Database.Migrate();

    DbSeeder.Seed(context, app.Configuration);
}

app.Run();
