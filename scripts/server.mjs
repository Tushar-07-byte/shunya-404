// Local preview only; mimics vercel.json without needing Vercel credentials.
import http from 'node:http';
import {readFile, stat, open} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.mp3':  'audio/mpeg',
  '.ogg':  'audio/ogg',
  '.wav':  'audio/wav',
  '.mp4':  'video/mp4',
  '.webm': 'video/webm',
};
const aliases = {'/':'/index.html','/about':'/about.html','/about/':'/about.html','/archive':'/archive.html','/archive/':'/archive.html'};
const videoExts = new Set(['.mp4', '.webm', '.ogg', '.mp3', '.wav']);

http.createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { pathname = '/invalid'; }

  let filename = path.resolve(root, '.' + (aliases[pathname] ?? pathname));
  let status = 200;
  try {
    if (!filename.startsWith(root) || /^\/404(?:\.html)?\/?$/.test(pathname) || !(await stat(filename)).isFile())
      throw Error('missing');
  } catch {
    filename = path.join(root, '404.html');
    status = 404;
  }

  const ext = path.extname(filename);
  const contentType = mime[ext] ?? 'application/octet-stream';

  try {
    const fileInfo = await stat(filename);
    const fileSize = fileInfo.size;

    // Stream media files with Range support so browsers can play video/audio
    if (videoExts.has(ext) && req.headers.range) {
      const range = req.headers.range;
      const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
      const start = parseInt(startStr, 10);
      const end = endStr ? parseInt(endStr, 10) : Math.min(start + 1024 * 1024, fileSize - 1);
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
        'Cache-Control': 'no-store',
      });
      if (req.method === 'HEAD') { res.end(); return; }
      createReadStream(filename, {start, end}).pipe(res);
    } else {
      res.writeHead(status, {
        'Content-Type': contentType,
        'Content-Length': fileSize,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store',
      });
      if (req.method === 'HEAD') { res.end(); return; }
      createReadStream(filename).pipe(res);
    }
  } catch {
    res.writeHead(500);
    res.end('Preview server error');
  }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1', () =>
  console.log(`DEAD AIR: http://127.0.0.1:${process.env.PORT || 4173}`)
);
