# Bocetos de estilos de animación

14 estilos con la misma historia (gancho, desarrollo, resultado) para elegir el look de la marca.

- `lib3d.js`: robot, compu, celular y cama en three.js. `styles.js`: materiales, luces y acabado de cada estilo 3D.
- `d2.js`: estilos planos (papel, afiche, cuaderno, collage, pantalla real). `titles.js`: nombres y títulos.
- Para regenerar: copiar esta carpeta a `/tmp/est`, `npm install`, `node srv.cjs &`, `node r3d.cjs cine clay toon noir iso lego ps2 pixel plano`, `node comp.cjs <estilo>` y `node ov.cjs`. Usa Playwright con Chromium.
