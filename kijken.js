// Toont deze map op deze computer. Alleen om te bekijken; hoort niet bij de website.
const http = require('node:http'), fs = require('node:fs'), pad = require('node:path');
const MAP = __dirname, POORT = Number(process.env.POORT) || 4307;
const SOORT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.woff': 'font/woff', '.woff2': 'font/woff2' };

function zoekBestand(url) {
  try {
    const naam = decodeURIComponent(new URL(url, 'http://x').pathname);
    const vol = pad.join(MAP, naam === '/' ? 'index.html' : naam);
    return vol.startsWith(MAP + pad.sep) && fs.statSync(vol).isFile() ? vol : null;
  } catch { return null; }
}

http.createServer((vraag, antwoord) => {
  const vol = zoekBestand(vraag.url);
  if (!vol) { antwoord.writeHead(404).end('Niet gevonden'); return; }
  const grootte = fs.statSync(vol).size;
  const kop = { 'Content-Type': SOORT[pad.extname(vol)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  const deel = /^bytes=(\d+)-(\d*)$/.exec(vraag.headers.range || '');
  const van = deel ? Number(deel[1]) : 0;
  const tot = deel && deel[2] ? Math.min(Number(deel[2]), grootte - 1) : grootte - 1;
  if (deel && van > tot) { antwoord.writeHead(416, { 'Content-Range': `bytes */${grootte}` }).end(); return; }
  if (deel) kop['Content-Range'] = `bytes ${van}-${tot}/${grootte}`;
  antwoord.writeHead(deel ? 206 : 200, { ...kop, 'Content-Length': tot - van + 1 });
  fs.createReadStream(vol, { start: van, end: tot }).on('error', () => antwoord.destroy()).pipe(antwoord);
}).listen(POORT, '127.0.0.1');
