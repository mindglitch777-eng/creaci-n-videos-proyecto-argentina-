// Arma un video sin voz (d2, d3…): cuadros a 60 fps + texto POV + viñeteado y grano + música.  node estilos/historieta/final_mudo.cjs <video> <carpeta de cuadros> <salida.mp4>
const {chromium} = require('playwright'), {execFileSync: x} = require('child_process'), fs = require('fs'), path = require('path');
const [, , v, cuadros, out] = process.argv, raiz = path.resolve(__dirname, '../..'), F = fs.readFileSync(path.join(raiz, 'marca/fuente/fuentes/archivo-black-latin-400-normal.woff2')).toString('base64');
// textos: [desde, tamaño, html]
const TXT = {
  d2: [[0, 74, 'POV: Claude te pide<br>permiso <b>para hacer algo</b>'], [8.6, 98, 'Y le diste<br><b>“para siempre”</b>']],
  d3: [[0, 78, 'Mi mayor infidelidad<br>del año fue<br><b>usar Claude</b>'], [3.55, 72, 'Gemini y ChatGPT no me<br><b>trataban como yo quería</b>'], [7.1, 84, '(En fin…<br><b>me descuidaron)</b>'], [9, 92, 'Y justo<br><b>nos encontraron</b>']],
};
const T = TXT[v];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1080, height: 1920}});
  for (const [i, [, z, t]] of T.entries()) { await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${F})}body{margin:0}div{position:absolute;top:165px;width:1080px;text-align:center;font:${z}px/1.14 A;letter-spacing:-2px;color:#FFF4E6;paint-order:stroke;-webkit-text-stroke:16px #100c14}b{font-weight:400;color:#FFB36B}</style><div>${t}</div>`); await p.evaluate(() => document.fonts.ready); await p.screenshot({path: `/tmp/${v}t${i}.png`, omitBackground: true}); }
  await b.close();
  const n = T.length, capas = T.map(([a], i) => `[${i ? 'c' + i : 'v'}][${i + 1}:v]overlay=enable='gte(t,${a})*lt(t,${T[i + 1]?.[0] ?? 999})'[c${i + 1}]`).join(';');
  x('ffmpeg', ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(cuadros, '%05d.jpg'), ...T.flatMap((_, i) => ['-i', `/tmp/${v}t${i}.png`]), '-i', path.join(raiz, `public/historieta/${v}.wav`), '-filter_complex', `[0:v]vignette=PI/7,noise=alls=5:allf=t[v];${capas};[c${n}]format=yuv420p[o]`, '-map', '[o]', '-map', `${n + 1}:a`, '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out], {stdio: 'inherit'});
})();
