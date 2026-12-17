/**
 * Serves a built site the way a static host does: files only, under the base
 * path, text compressed, and 404.html for anything that is missing.
 *
 *   node scripts/serve.mjs [--dir dist] [--base /] [--port 4321]
 *
 * --base defaults to BASE_PATH. The gates import startServer() from here.
 */
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createGzip } from 'node:zlib';
import { basePath, withSlashes } from './lib/site.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
};
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.mjs', '.json', '.xml', '.txt', '.svg']);

const stat = (path) => {
  try {
    return statSync(path);
  } catch {
    return undefined;
  }
};

function handler(root, prefix) {
  const send = (req, res, file, status) => {
    const ext = extname(file).toLowerCase();
    const headers = { 'Content-Type': TYPES[ext] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' };
    const gzip = COMPRESSIBLE.has(ext) && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''));
    if (gzip) {
      headers['Content-Encoding'] = 'gzip';
      headers.Vary = 'Accept-Encoding';
    } else {
      headers['Content-Length'] = statSync(file).size;
    }
    res.writeHead(status, headers);
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file);
    stream.on('error', () => res.destroy());
    if (gzip) stream.pipe(createGzip()).pipe(res);
    else stream.pipe(res);
  };

  const notFound = (req, res) => {
    const page = join(root, '404.html');
    if (stat(page)?.isFile()) return send(req, res, page, 404);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  };

  return (req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    } catch {
      return notFound(req, res);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      return res.end();
    }
    if (`${pathname}/` === prefix) {
      res.writeHead(301, { Location: prefix });
      return res.end();
    }
    // Nothing exists outside the base path, so a link that forgets the base fails.
    if (!pathname.startsWith(prefix)) return notFound(req, res);

    let file = resolve(root, `.${sep}${pathname.slice(prefix.length)}`);
    if (file !== root && !file.startsWith(root + sep)) return notFound(req, res);

    if (stat(file)?.isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(301, { Location: `${pathname}/` });
        return res.end();
      }
      file = join(file, 'index.html');
    }
    if (!stat(file)?.isFile()) return notFound(req, res);
    return send(req, res, file, 200);
  };
}

const listen = (server, port, host) =>
  new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(port, host, () => {
      server.off('error', fail);
      done(server.address().port);
    });
  });

/**
 * @param {{ dir?: string, base?: string, port?: number }} [options] port 0 picks a free port.
 * @returns {Promise<{ origin: string, url: string, close: () => Promise<void> }>}
 */
export async function startServer({ dir = 'dist', base = basePath, port = 0 } = {}) {
  const root = resolve(dir);
  if (!stat(root)?.isDirectory()) throw new Error(`Nothing to serve: ${root} does not exist. Run "npm run build" first.`);
  const prefix = withSlashes(base);
  const onRequest = handler(root, prefix);

  // "localhost" can mean 127.0.0.1 or ::1, depending on the machine. Listen on both.
  const servers = [createServer(onRequest)];
  const actualPort = await listen(servers[0], port, '127.0.0.1');
  try {
    const v6 = createServer(onRequest);
    await listen(v6, actualPort, '::1');
    servers.push(v6);
  } catch {
    // No IPv6 loopback here, or the port is taken there. IPv4 is enough.
  }

  const origin = `http://localhost:${actualPort}`;
  return {
    origin,
    url: `${origin}${prefix}`,
    close: () =>
      Promise.all(
        servers.map(
          (server) =>
            new Promise((done) => {
              server.close(() => done());
              server.closeAllConnections();
            }),
        ),
      ).then(() => undefined),
  };
}

// Run from the command line.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const option = (name, fallback) => {
    const index = args.indexOf(`--${name}`);
    return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
  };
  const dir = option('dir', 'dist');
  const server = await startServer({
    dir,
    base: option('base', basePath),
    port: Number(option('port', process.env.PORT ?? 4321)),
  });
  console.log(`Serving ${dir} at ${server.url}`);
}
