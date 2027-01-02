# Radar viral

Busca videos cortos de IA en español que rompieron, los mira enteros y dice qué molde conviene repetir. Corre en GitHub, sin Claude.

- `informe.md`: lo único que hay que leer antes de armar una tanda.
- `afuera.json`: videos que rompieron. Los de Instagram son la base medida el 29/12/2026.
- `propios.json`: nuestros videos. `molde` se pone a mano al publicar; `pauta: true` saca del cálculo a los promocionados.
- `config.json`: búsquedas, cortes y moldes.
- `orden.json`: cambiarlo y subirlo dispara una corrida desde esta rama. El horario diario anda recién cuando esto esté en `main`.

**La búsqueda corre en `proyecto-youtube-futbol-quiz`, carpeta `radar_ia/`**, porque ahí ya están las claves de YouTube y Gemini. Este código es la copia de referencia: si cambia acá, copiarlo allá. Antes de una tanda, traer de ahí `afuera.json`.

Secretos: `YOUTUBE_API_KEY` y `GEMINI_API_KEY` (gratis), `COMPOSIO_API_KEY` (opcional, lee nuestras vistas).

Probar: `python radar/test_radar.py`. Recalcular sin red: `python radar/radar.py --informe`.

Puntaje = raíz de las cuentas que rompieron × logaritmo de cuánto rompieron × lo que rinde ese molde en nuestra cuenta. Es un criterio para elegir, no una promesa de vistas.
