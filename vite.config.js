import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { RUTE, SITUS } from "./src/lib/rute.js";

// Bank soal tetap di folder data/ (dipakai skrip Python); di sini hanya disajikan dan disalin ke dist/.
const FILES = ["bank_skd_5paket.json", "bank_sisa_latihan.json", "bank_paket6.json", "bank_paket7.json", "bank_paket8.json", "bank_paket9.json", "bank_paket10.json", "bank_paket11.json"];
const bankSoal = () => ({
  name: "bank-soal",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const f = req.url?.match(/^\/data\/([\w.-]+\.json)(\?.*)?$/)?.[1];
      if (f && FILES.includes(f)) { res.setHeader("Content-Type", "application/json"); res.end(readFileSync(`data/${f}`)); }
      else next();
    });
  },
  closeBundle() {
    mkdirSync("dist/data", { recursive: true });
    for (const f of FILES) cpSync(`data/${f}`, `dist/data/${f}`);
  },
});

// SEO: tiap halaman publik mendapat HTML sendiri (judul, deskripsi, canonical, og) agar terbaca tanpa JavaScript
// saat dibagikan atau dirayapi, ditambah sitemap.xml. Vercel (cleanUrls) menyajikan /tryout dari tryout.html.
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const seo = () => ({
  name: "seo-halaman",
  apply: "build",
  closeBundle() {
    const dasar = readFileSync("dist/index.html", "utf8");
    const home = RUTE.home;
    for (const r of Object.values(RUTE)) {
      if (r === home) continue;
      const url = SITUS + r.path;
      const html = dasar
        .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
        .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(r.desc)}`)
        .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(r.desc)}`)
        .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(r.title)}`)
        .replace(/(<meta name="robots" content=")[^"]*/, `$1${r.index ? "index, follow" : "noindex, follow"}`)
        .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
        .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
      writeFileSync(`dist${r.path}.html`, html);
    }
    const tgl = new Date().toISOString().slice(0, 10);
    const urls = Object.values(RUTE).filter((r) => r.index)
      .map((r) => `  <url><loc>${SITUS}${r.path}</loc><lastmod>${tgl}</lastmod></url>`).join("\n");
    writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  },
});

export default defineConfig({ plugins: [react(), bankSoal(), seo()], server: { port: 5180, strictPort: true } }); // port tetap agar tidak bentrok dengan proyek lain di 5173
