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

Un video usa un solo estilo de punta a punta.

## Lo que nunca cambia (así se reconoce la marca)
1. **El robot naranja está desde el segundo 1**, siempre igual: cabeza redondeada, visor negro, ojos ámbar, chispa en la antena, luz verde en el pecho, manos claras. Naranja #F2672A.
2. **Solo hablan los ojos y los brazos.** Caras: contento ^ ^, concentrado – –, sorprendido, furioso.
3. **Título de dos líneas arriba**, blanca y de color, máximo 5 palabras.
4. **Subtítulos** Archivo Black 62 px (base 810 de ancho) con borde oscuro y la palabra clave en naranja, a 210 px del borde de abajo.
5. **Lista:** cartel negro con el texto a copiar, el número arriba y cubos que se van llenando de naranja.
6. **Cierre:** el robot festeja debajo de un globo de comentario con la palabra. "Comentá [PALABRA] y te paso la lista".
7. **Lo que se dice, se ve**, frase por frase, y un sonido en cada golpe.

## Prohibido
Mezclar los dos estilos en un video, brillo en todo, personas con cara tipo caricatura (si hay gente: de espaldas, tapada, o solo las manos), repetir la misma escena en dos videos, textos chicos.

## Cómo producir
`fuente/lib3d.js` (robot, compu, celular, cama, tarjetas, escenas) y `fuente/styles.js` (materiales, luces y acabado). En el código, Historieta es `toon` y Cine 3D es `cine`.

- `new Kit(ST.toon)` da las piezas: `robot({l, r, look, tilt, happy, cara})`, `phone`, `pc`, `card`, `bed`. `l` y `r` son la posición [x,y,z] de cada mano: animar eso mueve los brazos. `cara`: `'sorpresa'` o `'furia'`.
- `r3d(estilo, n)` dibuja la escena n (0 gancho, 1 desarrollo, 2 resultado, 3 lista, 4 cierre, 5 caras). Son ejemplos fijos: para animar, armar la escena propia y pasarle el tiempo a posiciones, manos y cámara.
- Tamaño de salida: `r3d.html?w=1080` da 1080x1920. Se dibuja a 1215x2160 y se achica, por eso los grosores no cambian.
- Fuentes en `fuente/fuentes` (Bangers, Archivo Black, Inter; todas OFL). `r3d.html` espera `npm install` y un servidor en la raíz de la carpeta.
- Los títulos y subtítulos van encima, en HTML o Remotion. Ejemplos en `../bocetos/estilos/fuente/titles.js`.
- Un cuadro tarda entre 1 y 2 s sin placa de video, armando la escena de cero. Para un video: armar la escena una vez, mover solo lo que cambia y repartir los cuadros en 4 procesos. Los fondos de rayos quietos se dibujan una sola vez.
