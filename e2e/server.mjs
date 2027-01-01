// Serves a finished build the way ASF does: once from "/", and once below a path prefix.
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve(process.env.ASF_UI_DIST ?? 'dist');
if (!existsSync(path.join(dist, 'index.html'))) {
  console.error(`No build found in ${dist}, run "npm run deploy" first`);
  process.exit(1);
}

const contentTypes = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
};

function serve(port, prefix) {
  createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const insidePrefix = pathname === prefix || pathname.startsWith(`${prefix}/`);
    const relative = decodeURIComponent(pathname.slice(prefix.length)).replace(/^\/+/, '');
    const extension = path.extname(relative);
    // Paths without an extension are routes of the app, everything else has to be an existing file
    const file = path.join(dist, extension ? relative : 'index.html');

    if (!insidePrefix || !file.startsWith(dist) || !existsSync(file)) {
      response.writeHead(404).end();
      return;
    }

    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(file)] ?? 'application/octet-stream' });
    response.end(await readFile(file));
  }).listen(port, '127.0.0.1');
}

serve(4174, '/ASF');
serve(4173, '');
