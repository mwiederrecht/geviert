// Tiny static server for the playground (ES modules need http, not file://).
// npm run playground → http://localhost:4470/playground/

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, sep } from 'node:path';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.css': 'text/css', '.pdf': 'application/pdf' };
const PORT = +(process.env.PORT || 4470);

http.createServer(async (req, res) => {
  let p = join(process.cwd(), decodeURIComponent(req.url.split('?')[0]));
  if (p.endsWith(sep)) p += 'index.html';
  try {
    const d = await readFile(p);
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' });
    res.end(d);
  } catch {
    res.writeHead(404); res.end('404');
  }
}).listen(PORT, () => console.log(`geviert playground → http://localhost:${PORT}/playground/`));
