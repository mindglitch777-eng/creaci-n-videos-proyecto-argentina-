// Arma d2 completo: cuadros a 60 fps + texto POV + viñeteado y grano + música.  node estilos/historieta/final_d2.cjs <carpeta de cuadros> <salida.mp4>
const {chromium} = require('playwright'), {execFileSync: x} = require('child_process'), fs = require('fs'), path = require('path');
const [, , cuadros, out] = process.argv, raiz = path.resolve(__dirname, '../..'), F = fs.readFileSync(path.join(raiz, 'marca/fuente/fuentes/archivo-black-latin-400-normal.woff2')).toString('base64');
const T = ['POV: Claude te pide<br>permiso <b>para hacer algo</b>', 'Y le diste<br><b>“para siempre”</b>'];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1080, height: 1920}});
  for (const [i, t] of T.entries()) { await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${F})}body{margin:0}div{position:absolute;top:165px;width:1080px;text-align:center;font:${i ? 98 : 74}px/1.14 A;letter-spacing:-2px;color:#FFF4E6;paint-order:stroke;-webkit-text-stroke:16px #100c14}b{font-weight:400;color:#FFB36B}</style><div>${t}</div>`); await p.evaluate(() => document.fonts.ready); await p.screenshot({path: `/tmp/d2t${i}.png`, omitBackground: true}); }
  await b.close();
  x('ffmpeg', ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(cuadros, '%05d.jpg'), '-i', '/tmp/d2t0.png', '-i', '/tmp/d2t1.png', '-i', path.join(raiz, 'public/historieta/d2.wav'), '-filter_complex', "[0:v]vignette=PI/7,noise=alls=5:allf=t[v];[v][1:v]overlay=enable='lt(t,8.6)'[a];[a][2:v]overlay=enable='gte(t,8.6)',format=yuv420p[o]", '-map', '[o]', '-map', '3:a', '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out], {stdio: 'inherit'});
})();
