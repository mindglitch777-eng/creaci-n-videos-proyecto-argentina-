// Uso: npm run render -- <id-del-video> [--borrador]
// Renderiza content/videos/<id>.json a out/<id>.mp4 (1080x1920, 30 fps, H.264 listo para TikTok/Reels).
import {spawnSync} from 'node:child_process';

const [id, ...resto] = process.argv.slice(2);
if (!id) {
  console.error('Falta el id. Ej: npm run render -- a3-peluqueria-24h');
  process.exit(1);
}
const borrador = resto.includes('--borrador');
const args = ['remotion', 'render', 'src/index.ts', id, `out/${id}${borrador ? '-borrador' : ''}.mp4`];
if (borrador) args.push('--scale=0.5', '--crf=28');
const r = spawnSync('npx', args, {stdio: 'inherit', shell: process.platform === 'win32'});
process.exit(r.status ?? 1);
