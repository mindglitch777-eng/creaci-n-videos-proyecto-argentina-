// node estilos/historieta/render.cjs <video: h1, h2…> <carpeta> <duración s> [fps] [procesos]   |   ... <video> <carpeta> t=1,2.5,9
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '../..'), [, , video, out, dur, fps = 30, N = 4] = process.argv;
const tipo = {'.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2'};
const srv = http.createServer((q, r) => { const f = path.join(raiz, path.normalize(q.url.split('?')[0])); if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', tipo[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  fs.mkdirSync(out, {recursive: true}); fs.mkdirSync(path.join(raiz, 'public/historieta'), {recursive: true}); const T = dur.startsWith('t=') ? dur.slice(2).split(',').map(Number) : Array.from({length: Math.round(dur * fps)}, (_, i) => i / fps);
  let sig = 0; const t0 = Date.now();
  await Promise.all(Array.from({length: Math.min(+N, T.length)}, async () => {
    const b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}); const p = await b.newPage();
    p.on('pageerror', (e) => { console.log('ERR', e.message); setTimeout(() => process.exit(1), 300); }); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 400)));
    await p.goto(`http://127.0.0.1:${srv.address().port}/estilos/historieta/index.html?v=${video}`); await p.waitForFunction('window.ok', null, {timeout: 300000});
    if (/^[ij]/.test(video)) fs.writeFileSync(path.join(raiz, 'public/historieta', video + '.json'), JSON.stringify(await p.evaluate('window.META')));
    for (let i; (i = sig++) < T.length;) { const f = path.join(out, String(i).padStart(5, '0') + '.jpg'); if (!dur.startsWith('t=') && fs.existsSync(f)) continue; const d = await p.evaluate((t) => window.cuadro(t), T[i]); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); if (i % 100 === 0) console.log(i, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
    await b.close();
  })); console.log('listo', T.length, ((Date.now() - t0) / 1000).toFixed(1) + 's'); srv.close(); });
