import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { RUTE, SITUS, FAQ, NAMA_SITUS } from "./src/lib/rute.js";
import { HALAMAN, htmlKonten } from "./src/data/konten.js";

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
const jsonLd = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const seo = () => ({
  name: "seo-halaman",
  apply: "build",
  closeBundle() {
    const dasar = readFileSync("dist/index.html", "utf8");
    const home = RUTE.home;
    const hero = '<link rel="preload" as="image" href="/img/hero-wanita-2.webp" type="image/webp" fetchpriority="high">';
    const nav = '<nav><a href="/">Beranda</a> · <a href="/tryout">Try out SKD</a> · <a href="/latihan">Latihan per sub tes</a> · <a href="/informasi-cpns">Informasi CPNS 2026</a> · <a href="/passing-grade-skd-cpns-2026">Passing grade SKD</a> · <a href="/kisi-kisi-skd-cpns-2026">Kisi-kisi SKD</a></nav>';
    for (const [kunci, r] of Object.entries(RUTE)) {
      const url = SITUS + r.path;
      const isiRoot = HALAMAN[kunci] ? `<div id="root"><main>${htmlKonten(HALAMAN[kunci])}${nav}</main></div>` : r.h1 ? `<div id="root"><main><h1>${esc(r.h1)}</h1><p>${esc(r.isi)}</p>${nav}${r === home ? `<h2>Pertanyaan yang sering diajukan</h2>${FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}` : ""}</main></div>` : null;
      const crumb = { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: NAMA_SITUS, item: SITUS + "/" },
        { "@type": "ListItem", position: 2, name: r.h1, item: url }] };
      const faqLd = (f) => ({ "@type": "FAQPage", mainEntity: f.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
      const ld = HALAMAN[kunci] ? jsonLd({ "@context": "https://schema.org", "@graph": [crumb, faqLd(HALAMAN[kunci].faq)] }) : r === home
        ? jsonLd({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) })
        : r.index ? jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: NAMA_SITUS, item: SITUS + "/" },
            { "@type": "ListItem", position: 2, name: r.h1, item: url }] }) : "";
      let html = dasar
        .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
        .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(r.desc)}`)
        .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(r.desc)}`)
        .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(r.title)}`)
        .replace(/(<meta name="robots" content=")[^"]*/, `$1${r.index ? "index, follow, max-image-preview:large, max-snippet:-1" : "noindex, follow"}`)
        .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
        .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
        .replace("</head>", `<meta name="twitter:title" content="${esc(r.title)}">\n<meta name="twitter:description" content="${esc(r.desc)}">\n<meta name="twitter:image" content="${SITUS}/asset/logo-latihan-cpns-latar-biru.png">\n<link rel="alternate" hreflang="id" href="${url}">\n${r === home ? hero + "\n" : ""}${ld}\n</head>`);
      if (isiRoot) html = html.replace(/<div id="root">[\s\S]*?<\/noscript>\s*<\/div>/, isiRoot);
      writeFileSync(r === home ? "dist/index.html" : `dist${r.path}.html`, html);
    }
    const tgl = new Date().toISOString().slice(0, 10);
    const prio = { home: "1.0", tryout: "0.9", passing: "0.9", kisi: "0.9", jadwal: "0.9", instansi: "0.8", twk: "0.8", tiu: "0.8", tkp: "0.8", tips: "0.8", dashboard: "0.8", info: "0.8" };
    const urls = Object.entries(RUTE).filter(([, r]) => r.index)
      .map(([k, r]) => `  <url><loc>${SITUS}${r.path}</loc><lastmod>${tgl}</lastmod><priority>${prio[k] || "0.5"}</priority></url>`).join("\n");
    writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  },
});

export default defineConfig({ plugins: [react(), bankSoal(), seo()], server: { port: 5180, strictPort: true } }); // port tetap agar tidak bentrok dengan proyek lain di 5173
