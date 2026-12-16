// Tiny static server for the demo app (no dependencies).
// APP_VARIANT chooses which build to serve: "good" or one of the seeded-bug variants.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VARIANTS } from './variants.mjs';

const appRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app');
const port = Number(process.env.PORT ?? 4321);
const variant = process.env.APP_VARIANT ?? 'good';

if (!VARIANTS.includes(variant)) {
  console.error(`Unknown APP_VARIANT "${variant}". Use one of: ${VARIANTS.join(', ')}`);
  process.exit(1);
}

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

http
  .createServer(async (req, res) => {
    const urlPath = new URL(req.url, 'http://localhost').pathname;
    const fileName = urlPath === '/' ? 'login.html' : urlPath.slice(1);
    const filePath = path.join(appRoot, fileName);

    // Never serve anything outside app/.
    if (!filePath.startsWith(appRoot + path.sep)) {
      res.writeHead(403).end();
      return;
    }

    try {
      let body = await readFile(filePath);
      const ext = path.extname(filePath);
      if (ext === '.html') {
        // Tell the page which build it is.
        body = body
          .toString()
          .replace('</head>', `  <script>window.APP_VARIANT = ${JSON.stringify(variant)};</script>\n</head>`);
      }
      res.writeHead(200, {
        'Content-Type': contentTypes[ext] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      res.end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  })
  .listen(port, () => console.log(`Demo app (${variant}) running at http://localhost:${port}`));
