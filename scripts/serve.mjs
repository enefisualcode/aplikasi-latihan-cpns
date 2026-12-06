// Server statis sederhana tanpa dependensi. Pemakaian: npm run web  (PORT=3000 untuk ganti port)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const port = Number(process.env.PORT) || 8000;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon" };

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = join(root, normalize(p));
    if (!file.startsWith(root)) { res.writeHead(403).end("Forbidden"); return; }
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" }).end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
});

function listen(p, tries = 20) {
  const onError = (e) => {
    if (e.code === "EADDRINUSE" && tries > 0) { console.log(`Port ${p} dipakai, mencoba ${p + 1}…`); listen(p + 1, tries - 1); }
    else throw e;
  };
  server.once("error", onError);
  server.listen(p, () => { server.off("error", onError); console.log(`Aplikasi berjalan di http://localhost:${p}`); });
}
listen(port);
