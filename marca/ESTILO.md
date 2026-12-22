# Estilo de animación de la marca

Elegido el 21/12/2026: **dos estilos**, Historieta y Cine 3D. Reemplazan a los anteriores (serie v, src/cine plano) para todo video nuevo.
Referencia visual: [historieta.jpg](historieta.jpg) y [cine-3d.jpg](cine-3d.jpg).

## Cuándo va cada uno
| | Historieta | Cine 3D |
|---|---|---|
| Para | listas y trucos (el del 31, los diez códigos, las fotos) | historias ("Mi Claude labura de madrugada") |
| Título | Bangers, mayúsculas, inclinado -4°, borde de tinta de 22 px | Archivo Black, sin borde, derecho |
| Color de título | 1ª línea blanca, 2ª amarilla #FFC83D o roja #FF3B1F | 1ª línea #FFF4E6, 2ª naranja #FF7A3D |
| Fondo | rayos y puntitos. Naranja/amarillo = golpe, violeta = noche o lista, cian = resultado | casi negro #07060B, luz cálida de frente, naranja de atrás y azul de costado |
| Cámara | torcida entre 4° y 8°, salta en cada golpe, zoom de impacto | derecha, se mueve lento y continuo, corta solo al cambiar de escena |
| Movimiento | seco y exagerado, onomatopeyas (¡CRASH!, ¡PUM!) | con peso, polvo y fragmentos que caen |

Lo normal es un solo estilo por video. Mezclarlos vale si la idea lo justifica.

## Esto fija el look, no las ideas
Pedido del usuario (21/12): "no limitemos a la creatividad, era solo el estilo". Escenas, encuadres, metáforas, ritmo, lugares, objetos y personajes son libres, y cada video tiene que inventar los suyos.

**Lo que define el look (se mantiene):**
1. El acabado del estilo elegido: tinta, puntitos y color en Historieta; luz y materiales en Cine 3D.
2. El robot naranja #F2672A reconocible como Claude: cabeza redondeada, visor negro, ojos ámbar, chispa en la antena. Puede disfrazarse, multiplicarse, cambiar de tamaño, romperse o volar.
3. Las letras y la paleta como base. Se pueden sumar colores y lugares si la escena lo pide.
4. Lo que se dice, se ve, frase por frase, y un sonido en cada golpe.

**Puntos de partida, no reglas (cambiarlos cuando haya una idea mejor):**
- Título de dos líneas arriba, cámara, fondos y movimientos de la tabla de arriba.
- Subtítulos Archivo Black con la palabra clave en naranja. Lo único que importa es que se lean en un celular.
- Lista con cartel negro y cubos; cierre con el robot y el globo de comentario.
- Las seis escenas de las láminas: son muestras del look, no un molde para copiar.

## Evitar
Repetir la misma escena en dos videos, brillo en todo, gente que parezca caricatura barata, textos chicos y cualquier cosa que se sienta plantilla.

## Cómo producir
`fuente/lib3d.js` (robot, compu, celular, cama, tarjetas, escenas) y `fuente/styles.js` (materiales, luces y acabado). En el código, Historieta es `toon` y Cine 3D es `cine`.

- `new Kit(ST.toon)` da las piezas: `robot({l, r, look, tilt, happy, cara})`, `phone`, `pc`, `card`, `bed`. `l` y `r` son la posición [x,y,z] de cada mano: animar eso mueve los brazos. `cara`: `'sorpresa'` o `'furia'`.
- `r3d(estilo, n)` dibuja la escena n (0 gancho, 1 desarrollo, 2 resultado, 3 lista, 4 cierre, 5 caras). Son ejemplos fijos: para animar, armar la escena propia y pasarle el tiempo a posiciones, manos y cámara.
- Tamaño de salida: `r3d.html?w=1080` da 1080x1920. Se dibuja a 1215x2160 y se achica, por eso los grosores no cambian.
- Fuentes en `fuente/fuentes` (Bangers, Archivo Black, Inter; todas OFL). `r3d.html` espera `npm install` y un servidor en la raíz de la carpeta.
- Los títulos y subtítulos van encima, en HTML o Remotion. Ejemplos en `../bocetos/estilos/fuente/titles.js`.
- Un cuadro tarda entre 1 y 2 s sin placa de video, armando la escena de cero. Para un video: armar la escena una vez, mover solo lo que cambia y repartir los cuadros en 4 procesos. Los fondos de rayos quietos se dibujan una sola vez.
