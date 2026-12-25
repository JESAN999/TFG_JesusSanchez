"""Prueba suelta con GeoCLIP. Uso: python main_geoclip.py ruta/a/la/imagen"""
import sys

from geoclip import GeoCLIP

if len(sys.argv) != 2:
    sys.exit(__doc__)

model = GeoCLIP()

gps, prob = model.predict(sys.argv[1], top_k=5)

for i in range(5):
    print(gps[i], prob[i])
