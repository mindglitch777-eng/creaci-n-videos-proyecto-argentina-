# Animación nivel creador top (sin pagar nada)

## Qué adoptamos
1. **Estilo CINE** (`src/cine/base.tsx`): kit propio sobre Remotion, ya usado en `r01-ranking-ias-v2`.
   - Mundo continuo + cámara que viaja (con desenfoque de movimiento direccional por SVG, cuesta casi nada).
   - Morph: cada elemento se transforma en el siguiente (la fila del ranking se abre en tarjeta y se vuelve a cerrar), nunca "fundido a otra imagen".
   - Tipografía editorial: Archivo Black + Instrument Serif itálica (Google Fonts, licencia OFL, en `public/fuentes`).
   - Máscaras en la tipografía, escalonado (stagger), fantasma del estado inicial, temblor de cámara en cada golpe.
   - Grano de película + viñeta. Paleta sobria: negro cálido + naranja; rojo/verde solo para veredictos.
   - Prohibido (delata IA): glow en todo, degradé violeta-azul, nebulosas, personajes SVG de caricatura, 3 capas de texto a la vez.
2. **Sonido en cada golpe**: `tts/sfx_cine.py` sintetiza whoosh, golpe, pop, tic, riser, flash, ding, tecla y sub (sin bancos ni licencias).
3. **Skills gratis para guiar a Claude** (instalables en Claude Code):
   - Remotion Agent Skills oficiales: `npx remotion skills add` (buenas prácticas, captions, render).
   - Motion Graphics Skill Pack de Charlie Hills (MIT): github.com/charlie947/motion-graphics-skills — 16 recetas de efectos premium (chart morph, masked type, spring stack, glass focus, flowing paths...). De acá salen las reglas de arriba.
   - `npx skills add emilkowalski/skills --skill apple-design` para auditar "por qué se ve barato".
4. Opcionales a futuro: Lottie (`@remotion/lottie` ya instalado, animaciones gratis de LottieFiles), Three.js (`@remotion/three`) para 3D real, HyperFrames (HeyGen, HTML→MP4).

## Lo que NO conviene
- Motion Canvas: bueno pero es otro motor; reescribir todo no paga. Remotion ya hace lo mismo.
- GSAP: ahora es gratis, pero en Remotion todo se calcula desde el número de cuadro; GSAP suma poco.
- Packs pagos de "skills": las recetas gratis de arriba cubren lo mismo.

## Cómo re-animar otro video
Copiar `src/cine/r01v2.tsx` como base: un solo mundo, una cámara, un morph por frase, sfx en cada golpe.
Timeline de voz con palabras en `public/voz/<id>/timeline.json`.
