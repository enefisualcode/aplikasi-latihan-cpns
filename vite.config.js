import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cpSync, mkdirSync, readFileSync } from "node:fs";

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

export default defineConfig({ plugins: [react(), bankSoal()], server: { port: 5180, strictPort: true } }); // port tetap agar tidak bentrok dengan proyek lain di 5173
