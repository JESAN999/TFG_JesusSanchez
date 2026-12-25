import sys
import json
import folium
from folium.plugins import HeatMap
sys.stdout.reconfigure(encoding='utf-8')

data = sys.stdin.read()
heridos = json.loads(data)

def limpiar_coordenada(valor):
    if valor is None:
        return None
    try:
        return float(str(valor).replace(",", "."))
    except:
        return None

# Normaliza los campos a minúscula y coge solo los relevantes
heridos = [
    {
        "nombre": h.get("nombre") or h.get("Nombre", "Desconocido"),
        "causa": h.get("causa") or h.get("Causa", ""),
        "gravedad": h.get("gravedad") or h.get("Gravedad", ""),
        "ubicacion": h.get("ubicacion") or h.get("Ubicacion", ""),
        "latitud": limpiar_coordenada(h.get("latitud") or h.get("Latitud")),
        "longitud": limpiar_coordenada(h.get("longitud") or h.get("Longitud")),
        "fecha": h.get("updatedAt") or h.get("UpdatedAt", "Sin fecha"),
    }
    for h in heridos
]

heridos = [h for h in heridos if h["latitud"] is not None and h["longitud"] is not None]

if not heridos:
    print("<p>No hay heridos con coordenadas válidas.</p>")
    sys.exit(0)

centro_lat = sum(h["latitud"] for h in heridos) / len(heridos)
centro_lon = sum(h["longitud"] for h in heridos) / len(heridos)

mapa = folium.Map(location=[centro_lat, centro_lon], zoom_start=13)

puntos_calor = [[h["latitud"], h["longitud"]] for h in heridos]
HeatMap(puntos_calor, radius=30, blur=20, min_opacity=0.4).add_to(mapa)

COLORES_CAUSA = {
    "accidente": "blue",
    "traumatismo": "orange",
    "violencia": "red",
    "respiracion": "purple",
    "arma": "darkred",
}

def color_por_causa(causa):
    if not causa:
        return "gray"
    for categoria, color in COLORES_CAUSA.items():
        if causa.startswith(categoria):
            return color
    return "gray"

ETIQUETAS_CAUSA = {
    "accidente_trafico": "Accidente de tráfico",
    "accidente_bici_patinete": "Accidente bicicleta / VMP",
    "accidente_atropello": "Atropello de peatón",
    "traumatismo_caida_propia_altura": "Caída desde propia altura",
    "traumatismo_precipitacion": "Precipitación / Caída desde altura",
    "traumatismo_contusion_golpe": "Contusión / Golpe",
    "traumatismo_corte_laceracion": "Corte / Laceración",
    "traumatismo_aplastamiento": "Aplastamiento / Atrapamiento",
    "traumatismo_amputacion": "Amputación traumática",
    "traumatismo_empalamiento": "Empalamiento",
    "violencia_arma_blanca": "Arma blanca",
    "violencia_arma_fuego": "Arma de fuego",
    "violencia_agresion_fisica": "Agresión física",
    "violencia_explosion": "Explosión",
    "respiracion_ahogamiento": "Ahogamiento",
    "respiracion_asfixia": "Asfixia",
    "respiracion_inhalacion_humos": "Inhalación de humos",
}

for h in heridos:
    causa_legible = ETIQUETAS_CAUSA.get(h["causa"], h["causa"] or "Desconocida")
    folium.CircleMarker(
        location=[h["latitud"], h["longitud"]],
        radius=6,
        color=color_por_causa(h["causa"]),
        fill=True,
        fill_opacity=0.8,
        popup=folium.Popup(
            f"""
            <b>Nombre:</b> {h['nombre']}<br>
            <b>Causa:</b> {causa_legible}<br>
            <b>Gravedad:</b> {h['gravedad']}<br>
            <b>Ubicación:</b> {h['ubicacion']}<br>
            <b>Coordenadas:</b> {h['latitud']:.4f}, {h['longitud']:.4f}
            """,
            max_width=200
        )
    ).add_to(mapa)

leyenda = """
<div style="position: fixed; bottom: 30px; left: 30px; z-index: 1000;
     background: white; padding: 12px 16px; border-radius: 8px;
     border: 1px solid #ccc; font-family: sans-serif; font-size: 13px;">
  <b>Categorías</b><br><br>
  <span style="color:blue">&#9679;</span> Accidentes<br>
  <span style="color:orange">&#9679;</span> Traumatismos<br>
  <span style="color:red">&#9679;</span> Violencia<br>
  <span style="color:purple">&#9679;</span> Respiración<br>
  <span style="color:darkred">&#9679;</span> Armas<br>
  <span style="color:gray">&#9679;</span> Otros
</div>
"""
mapa.get_root().html.add_child(folium.Element(leyenda))

print(mapa._repr_html_())