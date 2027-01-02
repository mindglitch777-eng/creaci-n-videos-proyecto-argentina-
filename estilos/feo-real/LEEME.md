# Feo contra real
- b01 (el bondi): `b01-mundo.js` es la avenida de f01 más un colectivo con interior; `b01.js` tiene guion, tomas (`TOMAS`, una por versión), textos y portada (t=100).
- Necesita `three@0.170` en node_modules. Cuadros: `NODE_PATH=$(npm root -g) node estilos/feo-real/render.cjs b01 <carpeta> 28.6 30 4` (unos 5 minutos; `t=1,2` prueba; retoma lo que falta).
- Sonido: `python3 tts/musica_b01.py m.wav` y `python3 tts/voz_feo_real.py voz.wav m.wav salida.wav b01`. La voz está en /mnt/project-files/voces/b01-el-bondi.
- Para el próximo: dos preguntas abiertas, un tropiezo a mitad de camino y corte en la respuesta.
