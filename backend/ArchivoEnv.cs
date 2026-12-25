namespace backend;

/// <summary>
/// Lee un archivo .env sencillo (CLAVE=valor) y lo carga como variables de entorno.
/// No sustituye las variables que ya estén definidas en el sistema.
/// </summary>
public static class ArchivoEnv
{
    public static void Cargar(string ruta)
    {
        if (!File.Exists(ruta))
            return;

        foreach (var linea in File.ReadAllLines(ruta))
        {
            var texto = linea.Trim();
            var separador = texto.IndexOf('=');

            if (texto.StartsWith('#') || separador <= 0)
                continue;

            var clave = texto[..separador].Trim();
            var valor = texto[(separador + 1)..].Trim().Trim('"');

            if (valor.Length > 0 && Environment.GetEnvironmentVariable(clave) == null)
                Environment.SetEnvironmentVariable(clave, valor);
        }
    }
}
