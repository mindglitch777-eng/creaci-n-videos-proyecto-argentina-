# Claude en Acción · fábrica de videos

Videos verticales (1080×1920, 30 fps) para TikTok y Reels, hechos con código: animación 2D en **Remotion** y voz en off con **TTS open source**.
Los guiones son datos (JSON); el código de animación es reutilizable; cada video puede sumar su propia **escena héroe** a medida.

## Instalar (una vez)

Requisitos: Node 18+ (recomendado 22), Python 3.10+, ffmpeg y la app **VoiceStudio**.

```bash
npm install
python3 -m venv .venv && source .venv/bin/activate   # en Windows: .venv\Scripts\activate
pip install -r tts/requirements.txt
```

**VoiceStudio** (voz IA local, open source): bajalo de https://github.com/debpalash/VoiceStudio/releases/latest.
Dentro de la app:
1. En *Models* instalá **VoxCPM2** (licencia Apache-2.0, apto para uso comercial y habla español).
   Evitá el motor por defecto (OmniVoice) para estos videos: sus pesos son **no comerciales**.
2. Instalá también un modelo de transcripción (WhisperX viene por defecto): con eso los tiempos de cada palabra son exactos.
3. Creá la voz de la marca en *Voice design* (ej. "hombre argentino, 30 años, enérgico, cercano") o clonala desde una grabación tuya.
4. Con la app abierta: `npm run voz -- --listar-voces` y copiá el `voice_id`.

## Flujo de un video

1. **Guion** → `content/videos/<id>.json` (copiá `a3-peluqueria-24h.json`). Sumalo en `src/videos.ts`.
2. **Voz** → `npm run voz -- content/videos/<id>.json --voz <voice_id>` (con VoiceStudio abierto)
   Genera `public/voz/<id>/voz.wav` y `timeline.json` (tiempos de cada tramo y de cada palabra).
3. **Revisar** → `npm run studio` (abre Remotion Studio en el navegador, se ve y escucha en vivo).
4. **Exportar** → `npm run render -- <id>` → `out/<id>.mp4`. Borrador rápido: `npm run render -- <id> --borrador`.

Sin voz generada el video igual se previsualiza: usa los `segundos` del guion y subtítulos aproximados.

## Formato del guion

```jsonc
{
  "id": "a3-peluqueria-24h",          // solo letras, números y guiones
  "titulo": "…",
  "palabraClave": "PELUQUERÍA",       // se resalta en subtítulos y va en el cierre
  "resaltar": ["Claude", "turnos"],   // otras palabras en color de acento
  "acento": "#FF7A3D",                // opcional, cambia el color del video
  "tramos": [
    {"id": "golpe", "beat": "golpe", "segundos": 3,
     "vo": "Texto que dice la voz en off.",
     "escena": {"tipo": "titular", "texto": "24 HORAS", "estilo": "golpe", "entrada": "latigazo"}}
  ]
}
```

Los `[corchetes]` del guion son datos reales a completar; el generador de voz avisa si quedan.

### Escenas disponibles (`escena.tipo`)

| tipo | qué es | props |
|---|---|---|
| `titular` | tipografía cinética | `texto`, `estilo` (pop · golpe · subir · estirar · maquina), `resaltar[]`, `antetitulo` |
| `contador` | número que sube | `hasta`, `desde`, `prefijo`, `sufijo`, `etiqueta`, `estilo` (suave · tragamonedas) |
| `checklist` | tildes que se dibujan | `titulo`, `items[]` |
| `interruptores` | switches que se prenden | `titulo`, `items[]` |
| `chat` | conversación que se escribe sola | `titulo`, `mensajes[{de: usuario·claude·cliente, texto}]` |
| `notificaciones` | notificaciones apiladas | `items[{app, titulo, texto}]` |
| `sello` | sello que golpea | `texto`, `debajo`, `color` |
| `pasos` | mapa de pasos numerados | `pasos[]` |
| `barras` | gráfico de barras | `titulo`, `barras[{label, valor, destacada}]`, `sufijo` |
| `agenda` | agenda semanal que se llena | `dias[]`, `horas[]`, `huecos[[dia,hora]]`, `llenar` |
| `comentario` | cierre: se escribe la palabra clave | `palabra`, `arriba` |
| `heroe` | escena a medida en código | `heroe` (nombre en `src/heroes/index.ts`) + sus props |

Comunes a todas: `entrada` (zoom · deslizar · blur · latigazo · ninguna) y `enTelefono: true` para meterla en un celular.
Para ver todas juntas: composición **catalogo-estilos** en Remotion Studio.

### Escena héroe

Código libre en `src/heroes/`. Ejemplo: `RelojCuentaRegresiva.tsx`. Copialo, hacé la animación que quieras y registrala en `src/heroes/index.ts`.
Recibe `duracion` (frames del tramo) y `acento`.

## Voz (tts/generar_voz.py)

El script le pide a VoiceStudio (API local en `http://127.0.0.1:3900`, compatible con ElevenLabs) un audio por tramo **con el tiempo de cada palabra**, los une y deja todo listo para Remotion.

```bash
npm run voz -- content/videos/a3-peluqueria-24h.json --voz <voice_id>
npm run voz -- content/videos/a3-peluqueria-24h.json --voz <voice_id> --solo golpe,cta   # rehace solo esos tramos
```

Opciones: `--modelo voxcpm2` (por defecto), `--velocidad 1.08`, `--semilla 7` (misma toma cada vez), `--url` si VoiceStudio corre en otra PC
(en ese caso definí `OMNIVOICE_API_KEY`). Para no repetir la voz: `export VOICESTUDIO_VOZ=<voice_id>`.

Otros motores: `--motor archivos` usa audios que pongas a mano en `public/voz/<id>/tramos/<tramo>.wav` (exportados de VoiceStudio o grabados por vos);
`--motor prueba` genera silencio con la duración estimada, para probar sin VoiceStudio.

VoiceStudio marca el audio con una marca de agua IA inaudible, como todo lo que genera.

## Licencias a tener en cuenta

- **Remotion** es gratis para personas y empresas de hasta 3 empleados; más grandes necesitan licencia de empresa (remotion.dev/license).
- Fuentes Inter y JetBrains Mono: OFL, incluidas en `public/fuentes`.
- No uses logos o marcas de terceros sin revisar sus reglas de uso.

## Estructura

```
content/videos/   guiones (datos)
src/components/   piezas de animación (UI simulada, texto cinético, subtítulos, fondo)
src/scenes/       tipos de escena que se usan desde los guiones
src/heroes/       escenas a medida por video
src/theme.ts      colores, fuentes y zona segura de TikTok/Reels
tts/              voz con VoiceStudio + tiempos por palabra
```
