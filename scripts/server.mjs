// Local preview only; mimics vercel.json without needing Vercel credentials.
import http from 'node:http';import {readFile,stat} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
const root=fileURLToPath(new URL('../public/',import.meta.url));const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.mp4':'video/mp4','.mp3':'audio/mpeg','.m4a':'audio/mp4','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'};
const aliases={'/':'/index.html','/about':'/about.html','/about/':'/about.html','/archive':'/archive.html','/archive/':'/archive.html'};
async function serveMedia(req, res, filename, size) {
  const headers = { 'Content-Type': mime[path.extname(filename)], 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
  const range = req.method === 'GET' && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  let start = 0;
  let end = size - 1;
  let status = 200;
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(Number(range[2]), end);
    } else {
      start = Math.max(0, size - Number(range[2]));
    }
    if (start > end) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` });
      res.end();
      return;
    }
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  res.writeHead(status, { ...headers, 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD' || !size) res.end();
  else await pipeline(createReadStream(filename, { start, end }), res);
}

http.createServer(async(req,res)=>{
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname); }
  catch { pathname = '/invalid'; }
  let filename = path.resolve(root,'.'+(aliases[pathname]??pathname));
  let status = 200;
  let file;
  try {
    if (!filename.startsWith(root) || /^\/404(?:\.html)?\/?$/.test(pathname)) throw Error('missing');
    file = await stat(filename);
    if (!file.isFile()) throw Error('missing');
  } catch {
    filename = path.join(root,'404.html');
    status = 404;
  }
  try {
    const extension = path.extname(filename);
    if (status === 200 && (extension === '.mp4' || extension === '.mp3' || extension === '.m4a')) {
      await serveMedia(req, res, filename, file.size);
      return;
    }
    const data = await readFile(filename);
    res.writeHead(status, { 'Content-Type': mime[extension] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    if (res.destroyed) return;
    if (res.headersSent) res.destroy();
    else {
      res.writeHead(500);
      res.end('Preview server error');
    }
  }
}).listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log(`SHUNYA: http://127.0.0.1:${process.env.PORT||4173}`));
