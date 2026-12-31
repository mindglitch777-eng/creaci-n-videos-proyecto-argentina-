# Videos de Claude en Acción — reglas para Claude

## ESTÁNDAR DE ANIMACIÓN: estilo CINE (aprobado por el usuario 17/12/2026, para TODOS los videos de ahora en adelante)
Referencia: `src/cine/r01v2.tsx` (composición `r01-ranking-ias-v2`) y el kit `src/cine/base.tsx`. Guía completa: `docs/animacion-pro.md`.

Cada video nuevo se arma así (no con `src/heroes/*` ni con el Video.tsx viejo):
1. **Un mundo continuo + cámara**: una sola escena (tablero, escritorio, chat, mapa…) por la que la cámara viaja; desenfoque de movimiento con `FiltroMovimiento`; temblor (`temblor`) en cada golpe.
2. **Morph, no fundido**: cada elemento se transforma en el siguiente (fila → tarjeta → fila, ficha → caja → corona). Dejar fantasma (borde punteado) del estado inicial. Escalonar (stagger).
3. **Literal, frase por frase**: lo que dice la voz pasa en pantalla, sincronizado a la palabra (`W('palabra', 'tramo')` sobre `public/voz/<id>/timeline.json`).
4. **Tipografía editorial**: `F.pesada` (Archivo Black) + `F.serif` itálica (Instrument Serif) para números y acentos. Gancho = tipografía gigante con máscara.
5. **Paleta `C`**: negro cálido, tinta crema, naranja de marca; rojo/verde solo para veredictos. `Grano` (grano + viñeta) siempre.
6. **Sonido en cada golpe**: `PistaSfx` con `public/sfx/*.wav` (whoosh, golpe, pop, tic, riser, flash, ding, tecla, sub; se regeneran con `python3 tts/sfx_cine.py`).
7. **Subtítulos cinéticos** `Subs` (1-3 palabras, palabra clave en naranja), debajo de la zona de acción (top ≈ 1290).
8. **PROHIBIDO** (delata IA): glow en todo, degradé violeta-azul, nebulosas/estrellas, personajes SVG de caricatura, tres capas de texto al mismo tiempo, todo entrando a la vez, fundidos de imagen a imagen.
9. Cada video con su propio mundo y sus propias escenas: copiar la ESTRUCTURA de r01v2, nunca reusar las mismas escenas (no plantilla).
10. Antes de entregar: render borrador `--scale=0.4`, hoja de contacto de cuadros, revisar que nada se corte ni se tape; recién después render final.

Siguen valiendo: nombrar a Claude desde el seg 1, resultado antes que proceso, Kit Negocio en Marcha como revelación, español argentino, no inventar métricas ni prometer plata.

## REGLA DE GANCHO (usuario, 18/12/2026, para todos los videos)
- Abarcativo desde el seg 0: le habla a mucha gente ("Si usás Claude…", "Si todavía usás ChatGPT…"), no a un nicho chico.
- Entrada REPENTINA e iluminada: cuadro 0 = texto gigante ya en pantalla + flash blanco + golpe de sonido + temblor. Nada de fundidos, logos ni intro.
- En 0–1 s se ve la imagen literal del gancho; en 1–3 s se dice de qué trata y qué se lleva el espectador.
- Desarrollo que se entiende visualmente al instante: 1 corte/cambio de plano por segundo, contador visible (1/3, 2/3…), resultado antes que proceso.
- Ficha completa y desglose de los virales top: doc https://claude.ai/artifact/N25P7gyf1vJ9Jmr2X79CWA (sección "Ficha de gancho").

## Skills incluidas en `.claude/skills` (gratis)
- `remotion-best-practices` y `remotion-*`: skills oficiales de Remotion.
- `mg-*`: Motion Graphics Skill Pack de Charlie Hills (MIT, github.com/charlie947/motion-graphics-skills). Usar `mg-motion-effects` (16 recetas: chart morph, masked type, spring stack, glass focus, flowing paths…) como recetario para escenas; adaptarlas a Remotion (todo calculado desde el cuadro, sin HTML aparte).

## Render en la nube
`npx remotion render src/index.ts <id> out/<id>.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4`
Luego comprimir a `borradores/<id>.mp4` (crf 23) y pasar el link raw de GitHub (el usuario solo tiene celular).

## Estilos aprobados para la matriz (18/12/2026): stick figure y PS2, junto al CINE
Reparto: **stick** = explicativos (errores, mitos, códigos); **PS2** = historias de negocio (1-2 por semana, render 3D lento); **cine** = datos, rankings, comparaciones. Rotar los tres.
Skills de terceros (MIT, github.com/artemnovitckii/claude-animation-skills) vendorizadas en `.claude/skills/stick-figure`, `.claude/skills/ps2` y `.claude/kit`. No usan Remotion: renderizan HTML (canvas / three.js) con Playwright o HyperFrames.
- **Stick figure** (`estilos/s01-stick`): reel = `web/shots.js` (una escena por frase), `web/env2.js` (kiosco, robot Claude propio, Kit), `web/words.js` (tiempos por palabra). Render: `node .claude/skills/stick-figure/engine/tools/render.js segments ...` con `CHROME=/opt/pw-browsers/chromium-*/chrome-linux64/chrome` y `NODE_PATH` global. Sonido: `audio.py`.
- **PS2** (`estilos/g01-ps2`): escena propia `scene.js` sobre el kit de `ps2/template.html` (HUD propio: estrellas, radar, títulos dorados; sin logos ni nombres de juegos reales). `build_k.py` renderiza con HyperFrames; el video final se arma con ffmpeg (`armar.sh`).
- Voz: Gemini TTS (Charon). Tiempos por frase: silencios del audio (Parakeet/Kokoro de la skill no corren acá: huggingface bloqueado).

## Estilos de marca vigentes (21/12/2026): HISTORIETA y CINE 3D
Reemplazan a CINE, stick y PS2 como estándar. Guía: `marca/ESTILO.md`. Historieta = listas y trucos; Cine 3D = historias.
- La guía fija el LOOK (robot, colores, acabado), no las escenas: cada video con sus propias situaciones y composición (pedido del usuario: "no limitemos la creatividad").
- **Historieta** (referencias `h1`, `h2-soy-claude`, `h3-como-lo-hago`): cada video tiene su archivo de escenas `estilos/historieta/<v>.js` (una por frase, función del tiempo de la voz) sobre las piezas compartidas de `piezas.js` y el motor `motor.js`. `src/historieta/capa.tsx` agrega títulos, onomatopeyas, subtítulos, cortes y sonido.
- **Cine 3D** (referencia `d1-haceme-viral`): mismas piezas, con el nombre del archivo empezado en `d` para que use `cine3d.js` (materiales reales, luces, resplandor). Carteles con `placa` (Archivo Black). `src/historieta/cine.tsx` agrega títulos sin borde, viñeteado, grano y sonido. Sin rayos, onomatopeyas ni Bangers.
- Cuadros: `NODE_PATH=$(npm root -g) node estilos/historieta/render.cjs <v> <carpeta> <segundos>` (o `t=1,2.5` para pruebas); pasarlos con ffmpeg a `public/historieta/<v>.mp4` (30 fps, 1080x1920; no va al repo) y renderizar la composición. Zona libre: arriba 430 px para el título, subtítulos en y≈1640.

## Serie Instagram i01–i10 (22/12/2026): el molde más nuevo para reels
Pedido del usuario: animación AGRESIVA y FUERTE, muy fluida. Mismos dos estilos de marca, a **60 fps**.
- Cada video es UN archivo `estilos/historieta/iNN.js`: lista de escenas `[inicio, {a, b, tb: títulos, h: golpes, o: onomatopeyas, s: sonidos}, (t, u, k) => ({o, cam, luz|bg})]`, sincronizada por palabra con `w('palabra', 'tramo')`. Piezas y cámara en `serie.js` (logos en `logos.js`, foto de familia dibujada en `foto.js`).
- Historieta: i01, i03, i04, i05, i10, i11, i12, i14, i16, i18, i20 (desde i11: outliers). Cine 3D: i02, i06, i07, i08, i09, i13, i15, i17, i19, i21 (cada escena tiene su color de pared con `fondo`).
- Tiempos por palabra: `GEMINI_API_KEY=... python3 tts/alinear_trozos.py <id>` (corta la voz en las pausas; pedirle los segundos directo a Gemini adelanta hasta medio segundo).
- i17 intercala en el relato frases habladas y cantadas por Chimera (sintetizador MIT, `chimera render spanish|notes|beatbox`): `python3 tts/voz_i17.py` rearma voz y tiempos.
- En Historieta, `tit(a, b, tb)` (en `serie.js`) arma el título con el tamaño justo para que no se corte.
- `cae(t, a)` se clava justo en el momento `a`; el golpe (`h`) lleva ese mismo momento. Zona visible: x ±2.3 en z=0 (±1.5 cerca de cámara), y 0–5.
- Hoja de control: `render.cjs iNN <carpeta> t=1,2,3`. Final: `render.cjs iNN <carpeta> <segundos> 60 4` → ffmpeg a `public/historieta/iNN.mp4` → `npx remotion render src/index.ts <id>` (`src/historieta/serie.tsx`: títulos, latigazos, subtítulos, sonido).

## Outliers sin voz (d2, 23/12/2026)
`d2-claude-te-pide-permiso` y `d3-infidelidad-con-claude` (escenas `d3.js`, música `tts/musica_infiel.py`): Cine 3D a 60 fps, sin Remotion ni voz. Escenas en `estilos/historieta/d2.js`, música sintetizada (dominio público) en `tts/musica_permiso.py`, armado con `estilos/historieta/final_mudo.cjs` (textos por video adentro). La cámara apunta a y≈2.85 para dejar lugar al texto POV arriba.

## Serie J, ciudad gigante (26/12/2026): el molde vigente para reels nuevos
Pedido del usuario: "me mostrás el mismo ángulo siempre", quiere cosas mucho más locas y cámara que se mueva. Se acabó el cuarto con pared y Claude parado al lado de un objeto.
- Referencia: `estilos/historieta/j01.js` (24 planos en 34 s) sobre `ciudad.js` (ciudad, titán, derrumbes, humo, cámara). Look Historieta, 60 fps.
- **Cada plano tiene otra cámara y otra acción**: a ras del piso, helicóptero, montada en el puño, dron entre las piernas, cenital que gira, abajo de la suela, adentro de la heladera, tiempo congelado. No repetir dos encuadres parecidos seguidos ni en el video siguiente. El mundo también cambia de un video a otro (la ciudad es de j01).
- La cámara la maneja el plano entero: `vuelo(k, [[momento, posición, mira, fov, giro], …])` u `orbita(…)`. Lente ancha (60 a 90) cerca del piso para que algo se vea enorme.
- `motor.js` suma por escena: `cielo` (dirección del sol, degradé con `bg`), `niebla` [desde, hasta], `sombra` [x, y, z, radio], `vel` (líneas de velocidad), `tinte` (flash y clima). El humo cerca de la cámara tapa todo: ponerlo atrás de la acción.
- Cortes secos (`limpio`); el barrido queda solo en los planos con `lat: 1`. Carteles grandes: `tarj` de `ciudad.js`.
- Música: `python3 tts/musica_gigante.py j01` (después de `render.cjs`, lee los golpes) y `tts/mezcla_serie.py` la suma sola.

### j02 (28/12/2026): un estilo de animación por plano
- `estilos.js`: 24 acabados (plastilina, pixel, papel, neon, oleo, tejido, oro…) sobre las mismas piezas. Cada escena elige el suyo con `est: 'neon'`. Sin `est`, Historieta.
- Letra del título por estilo con `f` en la escena (`pixel`, `marcador`, `mono`, `neon`, `maquina`; tabla `LETRAS` en `serie.tsx`). En el gancho usar la de siempre: `maquina` se lee mal sobre fondos cargados.
- `img/laminas.jpg` = 96 miniaturas del robot (se rehacen con `jlaminas.js`). Música que cambia de timbre en cada corte: `python3 tts/musica_estilos.py <v>`.
- Los carteles 3D no van en la zona del subtítulo. Para corregir un tramo: borrar sus cuadros, volver a correr `render.cjs`, renderizar solo ese rango con `--frames` y empalmar con ffmpeg.
- Regalo de la palabra ESTILO: `docs/regalos/196-estilos` (página con buscador, publicada como artefacto).

### j03 a j07 (29/12/2026): "la respuesta al final" (regla de guion del usuario)
- Guion: gancho que pelea, promesa ("te lo digo al final"), Malo, Peor, Mucho peor, lo más vergonzoso, pelea con el que mira, y RECIÉN AHÍ la respuesta. Cada dato peor que el anterior. Datos siempre reales, con la salvedad a la vista. Guiones en `content/videos/j0N-*.json`.
- `elenco.js`: persona de frente con gestos (`humano`, `cabeza`), pulgar, manota, otra IA, teclado, ojo, reja. `G(...)` acepta listas pero no listas de listas: usar `flatMap`.
- Tiempos por palabra sin API: `python3 tts/alinear_ritmo.py <id>`. Con palabras repetidas (la, y, el, que) pasar el número a `w(...)`; si no, error "plano fuera de orden".
- Música que sube un escalón en cada "peor" y corta antes de la respuesta: `python3 tts/musica_escalada.py <id>`.
- j05 usa capturas reales de la casa 3D de `docs/regalos/plano` (atlas en `img/casa`), regalo de la palabra PLANO.
- Antes de unir con Remotion: `node estilos/historieta/capa_titulos.cjs <v>` achica los títulos que se salen del borde (en j03 y j04 hubo que emparchar). Al empalmar un tramo sobre `out/<v>-mix.mp4`, pasar todo por `scale=in_range=pc:out_range=tv,format=yuv420p` o cambia el color.

## Serie "Feo contra real" (f01, 29/12/2026)
Molde: Claude entrega una escena fea y ocho palabras la llevan a cine, una por vez. Sin voz, 36 s, 60 fps, sin Remotion.
- `estilos/feo-real/f01-mundo.js`: una sola escena three.js con `escena(nivel 0 a 8, t, cámara, foco)`; cada nivel suma una técnica real (sombras, escala, niebla, noche, reflejos, lluvia, gente, cine). `f01.js`: guion, cámaras, textos y portada (t=100). Para el próximo ángulo: copiar los dos, cambiar el mundo y dejar el ritmo (2,4 s por palabra, el cambio cae 0,5 s después de escribirla).
- Cuadros: `NODE_PATH=$(npm root -g) node estilos/feo-real/render.cjs f01 <carpeta> 36 60 4` (unos 25 minutos; con `t=1,2` prueba). Música que suma un instrumento por palabra: `python3 tts/musica_feo_real.py <salida.wav>`.
- Unir: ffmpeg con `scale=in_range=pc:out_range=tv,format=yuv420p`.
- Voz (f01): frases cortas en `content/videos/f01-*.json`, Charon con `generar_voz.py --motor gemini --una-llamada`; `python3 tts/voz_feo_real.py voz.wav musica.wav salida.wav` clava cada frase a su palabra y baja la música debajo (tabla `F01`, sacar los cortes de los silencios). Se mezcla sin volver a renderizar.
- En el texto del reel aclarar siempre que la primera versión se simplificó a propósito.

## Serie P, formatos outlier del nicho IA (p01 a p07, 30/12/2026)
Un video por cada formato de IA que explotó esa semana, cada uno con mundo propio y voz. Mirar primero el reel original y copiar el formato, no la escena.
- `estilos/formatos/`: `kit.js` (figuras orgánicas por SDF convertidas en malla, luces, posprocesado), `familia.js` y `robot.js` (elenco y Claude), `guion.js` (subtítulos por palabra y carteles), `pNN.js` (escenas, `t=100` es la portada) y `pNN.json` (tiempos por palabra). p03 es 2D en canvas (un chat que dibuja).
- Cuadros: `cd estilos/formatos; NODE_PATH=$(npm root -g) node render.cjs pNN <carpeta> <segundos> 30 4` (retoma si se corta; `t=1,2,3` prueba). Un solo render por vez.
- Sonido: `cd tts; python3 musica_formatos.py pNN m.wav && python3 voz_formatos.py pNN <voz.wav> m.wav salida.wav` (una función por video, golpes sincronizados a la escena; la voz baja la música).
- Unir con ffmpeg: `scale=in_range=pc:out_range=tv,format=yuv420p`, crf 20 y `-maxrate 14M`.
- Formatos: p01 preguntas incómodas de fin de año, p02 historia animada, p03 chat que dibuja, p04 boxeo de IA, p05 programador contra IA, p06 "lo dibujó Claude con código" + reto corporal, p07 palabras que lo vuelven real (aclarar siempre que la primera versión se simplificó a propósito).
- Errores que ya pasaron: personajes o plantas que tapan la cámara, huesos de la mano que se funden (bajar `k`), giros al revés vistos por el espectador, carteles que pisan la cabeza.
