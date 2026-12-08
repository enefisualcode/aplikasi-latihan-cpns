import { CONFIG, BAGIAN, NAMA_BAGIAN } from "../config.js";
import { loadBank, getQuestions, shuffle, getSimulation, summarize } from "./questions.js";
import { scoreAnswer, scoreSession, evaluatePassing, xpFor } from "./scoring.js";
import { store, addHistory, addReport, addXp } from "./storage.js";

const $app = document.getElementById("app");
const $top = document.getElementById("top");
const $modal = document.getElementById("modal");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON = { // lucide, garis 1.5
  flame: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z",
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  trend: "M22 7l-8.5 8.5-5-5L2 17M16 7h6v6",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  flag: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7",
  left: "M15 18l-6-6 6-6",
  right: "M9 18l6-6-6-6",
  back: "M19 12H5M12 19l-7-7 7-7"
};
const ic = (n, sz = 16) => `<svg class="ic" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const HURUF = ["A", "B", "C", "D", "E"];
let bankById = new Map();
let S = null;          // sesi aktif
let timerId = null;

const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
const isSim = (x = S) => x?.mode === "simulasi" || x?.mode === "subtes"; // berwaktu, pembahasan di akhir
const qs = () => S.ids.map((id) => bankById.get(id));

function header() {
  const p = store.get("profile", { xp: 0, streak: 0 });
  const act = view === "quiz" ? "" : view;
  const link = (v, t) => `<a href="#" data-go="${v}" class="${act === v ? "on" : ""}">${t}</a>`;
  $top.innerHTML = `<a href="#" data-go="home" class="brand"><span class="logo">C</span>Latihan CPNS</a>
    <nav>${link("home", "Home")}${link("tryout", "Try Out")}${link("dashboard", "Latihan")}${link("progress", "Progres")}${link("history", "Riwayat")}</nav>
    <div class="stats"><span title="Streak harian">${ic("flame")} ${p.streak}</span><span title="XP">${ic("star")} ${p.xp}</span></div>
    <button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu-nav"><i></i><i></i><i></i></button>`;
  $top.querySelector("nav").id = "menu-nav";
}
document.addEventListener("click", (e) => { // menu hamburger (tampilan HP)
  const b = e.target.closest(".burger");
  if (b) { const buka = $top.classList.toggle("open"); b.setAttribute("aria-expanded", buka); return; }
  if (!e.target.closest("#top")) $top.classList.remove("open");
});
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-go]");
  if (!el) return;
  e.preventDefault();
  const tujuan = el.dataset.go;
  if (S && !S.selesai && isSim() && view === "quiz") { // jangan keluar ujian tak sengaja
    return confirmBox("Keluar dari ujian? Jawaban tersimpan, sesi bisa dilanjutkan lewat tombol “Lanjutkan”.", "Keluar", () => { save(); stopTimer(); S = null; go(tujuan); });
  }
  go(tujuan);
});
function go(v) { if (v === "home") { stopTimer(); if (S?.selesai) S = null; } view = v; render(); }
let view = "home";

function save() { if (S && !S.selesai) store.set("session", S); }
function stopTimer() { clearInterval(timerId); timerId = null; }

function modal(html, onMount) {
  $modal.innerHTML = `<div class="card">${html}</div>`; $modal.hidden = false;
  onMount?.($modal);
  return () => { $modal.hidden = true; $modal.innerHTML = ""; };
}
function confirmBox(text, okLabel, onOk) {
  const close = modal(`<p>${text}</p><div class="row"><button id="no">Batal</button><button id="yes" class="pri">${okLabel}</button></div>`, (m) => {
    m.querySelector("#no").onclick = () => close(); m.querySelector("#yes").onclick = () => { close(); onOk(); };
  });
}
function reportBox(id) {
  const close = modal(`<h3>Laporkan soal ${esc(id)}</h3><textarea id="cat" rows="4" placeholder="Mis. salah ketik pada opsi C…"></textarea>
    <div class="row" style="margin-top:.5rem"><button id="no">Batal</button><button id="yes" class="pri">Simpan</button></div>`, (m) => {
    m.querySelector("#no").onclick = () => close();
    m.querySelector("#yes").onclick = () => { addReport(id, m.querySelector("#cat").value.trim()); close(); };
  });
}

// ---------- LANDING ----------
function resumeBanner() {
  const saved = store.get("session", null);
  if (!saved || saved.selesai) return "";
  return `<div class="resume"><span><b>Sesi ${esc(saved.label)} belum selesai</b> (${Object.keys(saved.answers).length}/${saved.ids.length} terjawab)</span>
    <button class="pri" id="resume">Lanjutkan</button></div>`;
}
function bindResume() {
  const saved = store.get("session", null), b = $app.querySelector("#resume");
  if (b && saved) b.onclick = () => { S = saved; resume(); };
}
function viewLanding() {
  $app.className = "full";
  $app.innerHTML = `${resumeBanner()}
  <section class="land">
    <div class="land-copy">
      <span class="badge">CPNS 2026 telah resmi dibuka</span>
      <h1>Siap SKD? Jangan tunggu "nanti aja".</h1>
      <p class="tagline">Platform latihan tes CPNS gratis full fitur</p>
      <p>Pendaftaran CPNS sudah di depan mata. Latih TWK, TIU, dan TKP dengan soal berwaktu ala CAT, lengkap dengan pembahasan.</p>
      <button class="cta cta-desk">Coba try out gratis sekarang</button>
    </div>
    <div class="land-fig"><img class="land-photo" src="img/hero-orang.webp" alt="Peserta berbatik KORPRI" width="604" height="1075" fetchpriority="high">
      <button class="cta cta-mob">Coba try out gratis sekarang</button></div>
  </section>`;
  $app.querySelectorAll(".cta").forEach((b) => b.onclick = () => go("tryout"));
  bindResume();
}

// ---------- DAFTAR TRYOUT ----------
function viewTryout() {
  const sum = summarize();
  const pakets = CONFIG.paketSkd.filter((p) => sum[p]);
  const total = CONFIG.skd.jumlah.TWK + CONFIG.skd.jumlah.TIU + CONFIG.skd.jumlah.TKP;
  $app.className = "wide";
  $app.innerHTML = `${resumeBanner()}
  <button class="link back" data-go="home">${ic("back")} Kembali</button>
  <h2>Pilih try out SKD</h2>
  <div class="tolist">${pakets.map((p) => { const t = CONFIG.tingkat[p] || "Sedang"; return `<article class="to">
    <div class="cover"><span class="yr">2026</span><strong>Seleksi Kompetensi Dasar</strong><em>SKD CPNS</em><small>TWK · TIU · TKP</small></div>
    <div class="to-body"><h3>Try Out SKD ${p}</h3>
    <p class="meta">Tingkat kesulitan <span class="lv lv-${t.replace(/\s/g, "").toLowerCase()}">${esc(t)}</span></p>
    <p class="meta">${total} soal · ${CONFIG.skd.waktuMenit} menit</p>
    <button class="pri wide-btn" data-sim="${p}">Mulai try out</button></div></article>`; }).join("")}</div>`;
  $app.querySelectorAll("[data-sim]").forEach((b) => b.onclick = () => startSim(Number(b.dataset.sim)));
  bindResume();
}

// ---------- DASHBOARD ----------
function viewHome() {
  const sum = summarize();
  const saved = store.get("session", null);
  const pakets = Object.keys(sum).map(Number).filter((p) => p !== CONFIG.paketLatihan).sort((a, b) => a - b);
  const namaPaket = (p) => (p === CONFIG.paketLatihan ? "Latihan tambahan" : `Paket ${p}`);
  const adaTambahan = !!sum[CONFIG.paketLatihan];
  const hist = store.get("history", []), lemah = store.get("weak", []).filter((id) => bankById.has(id));
  const nSim = hist.filter((e) => isSim(e)).length;
  $app.className = "wide";
  $app.innerHTML = `
  ${saved && !saved.selesai ? `<div class="card"><b>Sesi ${esc(saved.label)} belum selesai</b> <span class="muted">(${Object.keys(saved.answers).length}/${saved.ids.length} terjawab)</span>
    <div class="row" style="margin-top:.5rem"><button class="pri" id="resume">Lanjutkan</button><button id="drop">Hapus sesi</button></div></div>` : ""}
  <div class="hero"><div><h2>Latihan SKD CPNS</h2></div>
    <div class="row"><div class="stat"><b>${nSim}</b><span>tes dikerjakan</span></div><button data-go="progress">${ic("trend")} Progres</button><button data-go="history">Riwayat</button></div></div>
  <h3>Paket try out SKD</h3>
  <div class="cards">${CONFIG.paketSkd.filter((p) => sum[p]).map((p) => `<div class="pkg">
    <div class="cover"><span class="yr">2026</span><strong>Seleksi Kompetensi Dasar</strong><em>SKD CPNS</em><small>TWK · TIU · TKP</small></div>
    <h4>Paket ${p}</h4><p class="muted">${CONFIG.skd.jumlah.TWK + CONFIG.skd.jumlah.TIU + CONFIG.skd.jumlah.TKP} soal · ${CONFIG.skd.waktuMenit} menit</p>
    <button class="pri" data-sim="${p}">Mulai simulasi penuh</button>
    <p class="muted sublbl">Per sub tes</p>
    <div class="row">${BAGIAN.map((bg) => `<button class="sub b-${bg}" data-sub="${bg}" data-p="${p}" title="${NAMA_BAGIAN[bg]}">${bg}</button>`).join("")}</div></div>`).join("")}</div>
  <div class="card"><h3>Mode latihan</h3>
    <p class="muted">Tanpa timer, pembahasan langsung muncul setelah menjawab.</p>
    <div class="row">
      <label>Bagian <select id="fb"><option value="">Semua</option>${BAGIAN.map((b) => `<option>${b}</option>`).join("")}</select></label>
      <label>Paket <select id="fp"><option value="">Semua</option>${pakets.map((p) => `<option value="${p}">Paket ${p}</option>`).join("")}${adaTambahan ? `<option value="${CONFIG.paketLatihan}">${namaPaket(CONFIG.paketLatihan)}</option>` : ""}</select></label>
      <label>Jumlah <select id="fj"><option value="10">10</option><option value="20">20</option><option value="">Semua</option></select></label>
      <label><input type="checkbox" id="fa" checked> Acak</label>
    </div>
    <p id="info" class="muted"></p>
    <div class="row"><button class="pri" id="lat">Mulai latihan</button><button id="lemah" ${lemah.length ? "" : "disabled"}>Ulangi soal yang salah (${lemah.length})</button></div></div>
  <div class="row" style="margin-top:16px"><button id="rep">Unduh laporan soal (${store.get("reports", []).length})</button></div>
  <p class="muted" style="margin-top:16px">Aplikasi latihan mandiri, tidak berafiliasi dengan BKN. Hasil latihan tidak menjamin kelulusan.</p>`;
  const $ = (id) => $app.querySelector("#" + id);
  const upd = () => { const n = getQuestions({ bagian: $("fb").value, paket: $("fp").value }).length; $("info").textContent = `${n} soal tersedia untuk pilihan ini.`; $("lat").disabled = n === 0; };
  $("fb").onchange = $("fp").onchange = upd; upd();
  $app.querySelectorAll("[data-sim]").forEach((b) => b.onclick = () => startSim(Number(b.dataset.sim)));
  $app.querySelectorAll("[data-sub]").forEach((b) => b.onclick = () => aturSubtes(b.dataset.sub, Number(b.dataset.p)));
  $("lat").onclick = () => startPractice({ bagian: $("fb").value, paket: $("fp").value, jumlah: Number($("fj").value) || 0, acak: $("fa").checked });
  $("lemah").onclick = () => startWeak(lemah);
  $("rep").onclick = () => {
    const blob = new Blob([JSON.stringify(store.get("reports", []), null, 2)], { type: "application/json" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "laporan-soal.json" }); a.click();
  };
  if (saved && !saved.selesai) {
    $("resume").onclick = () => { S = saved; resume(); };
    $("drop").onclick = () => { store.del("session"); render(); };
  }
}

// ---------- START ----------
const namaPaketLabel = (p) => (Number(p) === CONFIG.paketLatihan ? "Latihan tambahan" : `Paket ${p}`);
function startPractice({ bagian, paket, jumlah, acak }) {
  const list = getQuestions({ bagian, paket, jumlah, acak });
  S = { mode: "latihan", label: [bagian || "Semua bagian", paket !== "" && paket != null ? namaPaketLabel(paket) : "Semua paket"].join(" · "), ids: list.map((q) => q.id), answers: {}, doubt: {}, idx: 0, mulai: Date.now(), selesai: false };
  save(); view = "quiz"; render();
}
function startWeak(ids) {
  const list = shuffle(ids).slice(0, 20);
  S = { mode: "latihan", label: "Ulangi soal yang salah", ids: list, answers: {}, doubt: {}, idx: 0, mulai: Date.now(), selesai: false };
  save(); view = "quiz"; render();
}
function startSim(paket) {
  const list = getSimulation(paket);
  S = { mode: "simulasi", label: `Simulasi SKD · Paket ${paket}`, ids: list.map((q) => q.id), answers: {}, doubt: {}, idx: 0, mulai: Date.now(), akhir: Date.now() + CONFIG.skd.waktuMenit * 60000, selesai: false };
  save(); view = "quiz"; render();
}
const waktuSubtes = (b) => Math.round((CONFIG.skd.waktuMenit * CONFIG.skd.jumlah[b]) / (CONFIG.skd.jumlah.TWK + CONFIG.skd.jumlah.TIU + CONFIG.skd.jumlah.TKP));
function startSubtes(bagian, paket, n, menit) {
  const semua = getQuestions({ bagian, paket });
  if (!semua.length) return;
  const list = n >= semua.length ? semua : shuffle(semua).slice(0, n).sort((x, y) => x.no - y.no);
  S = { mode: "subtes", bagian, label: `${bagian} · Paket ${paket}`, ids: list.map((q) => q.id), skala: list.length / semua.length, answers: {}, doubt: {}, idx: 0, mulai: Date.now(), akhir: menit ? Date.now() + menit * 60000 : null, selesai: false };
  save(); view = "quiz"; render();
}
function aturSubtes(bagian, paket) {
  const maks = getQuestions({ bagian, paket }).length;
  if (!maks) return;
  const menitDefault = (n) => Math.max(1, Math.round((waktuSubtes(bagian) * n) / maks));
  const MAKS_MENIT = 180;
  const close = modal(`<h3>${esc(NAMA_BAGIAN[bagian])} · Paket ${paket}</h3>
    <p class="muted">Atur sendiri sesuai kemampuan Anda.</p>
    <label class="atur"><span>Jumlah soal</span>
      <div class="row"><input type="range" id="rn" min="1" max="${maks}" value="${maks}"><input type="number" id="n" min="1" max="${maks}" value="${maks}"></div>
      <small class="muted">Minimal 1, maksimal ${maks} soal</small></label>
    <label class="atur"><span>Lama mengerjakan (menit) <button type="button" id="nt" class="sub-toggle" aria-pressed="false">Tanpa waktu</button></span>
      <div class="row"><input type="range" id="rm" min="1" max="${MAKS_MENIT}" value="${menitDefault(maks)}"><input type="number" id="m" min="1" max="${MAKS_MENIT}" value="${menitDefault(maks)}"></div>
      <small class="muted">Minimal 1, maksimal ${MAKS_MENIT} menit</small></label>
    <div class="row" style="margin-top:1rem;justify-content:flex-end"><button id="no">Batal</button><button id="yes" class="pri">Mulai</button></div>`, (m) => {
    const $ = (id) => m.querySelector(id);
    const klem = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v)) || lo));
    let menitManual = false;
    const setN = (v) => { const n = klem(v, 1, maks); $("#n").value = $("#rn").value = n; if (!menitManual) setM(menitDefault(n)); };
    const setM = (v) => { $("#m").value = $("#rm").value = klem(v, 1, MAKS_MENIT); };
    $("#rn").oninput = (e) => setN(e.target.value);
    $("#n").onchange = (e) => setN(e.target.value);
    $("#rm").oninput = (e) => { menitManual = true; setM(e.target.value); };
    $("#m").onchange = (e) => { menitManual = true; setM(e.target.value); };
    let tanpaWaktu = false;
    $("#nt").onclick = () => {
      tanpaWaktu = !tanpaWaktu;
      $("#nt").setAttribute("aria-pressed", tanpaWaktu);
      $("#nt").classList.toggle("on", tanpaWaktu);
      for (const id of ["#rm", "#m"]) $(id).disabled = tanpaWaktu;
    };
    $("#no").onclick = () => close();
    $("#yes").onclick = () => { const n = klem($("#n").value, 1, maks), mnt = tanpaWaktu ? null : klem($("#m").value, 1, MAKS_MENIT); close(); startSubtes(bagian, paket, n, mnt); };
  });
}
function resume() { view = "quiz"; render(); }

// ---------- QUIZ ----------
function tick() {
  if (!S.akhir) return;
  const sisa = S.akhir - Date.now();
  const el = document.getElementById("timer");
  if (el) { el.textContent = mmss(sisa); el.classList.toggle("low", sisa < 5 * 60000); }
  if (sisa <= 0) finish(true);
}
function viewQuiz() {
  if (!S) return go("home");
  if (S.selesai) return viewResult();
  const sim = isSim();
  const list = qs(), q = list[S.idx], pilih = S.answers[q.id];
  const dikunci = !sim && pilih; // latihan: terkunci setelah menjawab
  const nama = q.bagian;
  const terjawab = Object.keys(S.answers).length, ragu = list.filter((x) => S.doubt[x.id]).length;
  $app.className = "wide";
  $app.innerHTML = `
  <div class="exam">
    <aside class="panel">
      <div class="panel-h">${ic("grid")} Navigasi soal · ${esc(S.label)}</div>
      <div class="nav">${list.map((x, i) => `<button data-n="${i}" class="b-${x.bagian} ${S.answers[x.id] ? "done" : ""} ${S.doubt[x.id] ? "ragu" : ""} ${i === S.idx ? "cur" : ""}">${i + 1}</button>`).join("")}</div>
      <div class="legend"><span><i class="d b-TWK"></i>TWK</span><span><i class="d b-TIU"></i>TIU</span><span><i class="d b-TKP"></i>TKP</span><span><i class="d dr"></i>Ragu</span><span><i class="d db"></i>Belum</span></div>
      <div class="legend muted"><span><b>${terjawab}</b> dijawab</span><span><b>${ragu}</b> ragu</span><span><b>${list.length - terjawab}</b> belum</span></div>
    </aside>
    <section class="panel">
      <div class="panel-h between"><span><span class="tagw">Soal ${S.idx + 1}</span> <span class="tagb b-${nama}">${nama}</span></span>
        ${sim ? (S.akhir ? `<span id="timer" class="timer">--:--</span>` : `<span class="muted-w">Tanpa batas waktu</span>`) : `<span class="muted-w">${esc(q.id)}</span>`}</div>
      <div class="body">
        <p class="soal">${esc(q.soal)}</p>
        ${HURUF.map((h) => {
          let c = "opsi";
          if (dikunci) { if (q.bagian !== "TKP" && h === q.kunci) c += " ok"; else if (h === pilih && q.bagian !== "TKP") c += " bad"; else if (h === pilih) c += " sel"; }
          else if (h === pilih) c += " sel";
          return `<button class="${c}" data-o="${h}" ${dikunci ? "disabled" : ""}><b>${h}</b><span>${esc(q.opsi[h])}</span></button>`;
        }).join("")}
        ${dikunci ? feedback(q, pilih) : ""}
      </div>
      <div class="foot">
        <div class="row">${sim ? `<button class="ragu-btn ${S.doubt[q.id] ? "on" : ""}" id="ragu">Ragu</button>` : ""}
          <button id="prev" ${S.idx === 0 ? "disabled" : ""}>${ic("left")} Prev</button>
          <button id="next" ${S.idx === list.length - 1 ? "disabled" : ""}>Next ${ic("right")}</button>
          <button id="lap" title="Laporkan salah ketik" aria-label="Laporkan salah ketik">${ic("flag")}</button></div>
        <div class="row"><button class="danger" id="fin">Selesai</button>${sim ? "" : `<button data-go="home">Keluar</button>`}</div>
      </div>
    </section>
  </div>`;
  const $ = (id) => $app.querySelector("#" + id);
  $app.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => answer(q, b.dataset.o));
  $app.querySelectorAll("[data-n]").forEach((b) => b.onclick = () => { S.idx = Number(b.dataset.n); save(); render(); });
  $("prev").onclick = () => { S.idx--; save(); render(); };
  $("next").onclick = () => { S.idx++; save(); render(); };
  $("lap").onclick = () => reportBox(q.id);
  if (sim) $("ragu").onclick = () => { S.doubt[q.id] = !S.doubt[q.id]; save(); render(); };
  $("fin").onclick = () => {
    const kosong = list.length - Object.keys(S.answers).length;
    confirmBox(kosong ? `Masih ${kosong} soal belum dijawab. Yakin selesai?` : "Yakin mengakhiri tes?", "Ya, selesai", () => finish(false));
  };
}
function feedback(q, pilih) {
  const info = q.bagian === "TKP"
    ? `<b>Poin Anda: ${q.poin[pilih]}/5</b> (poin terbaik: ${HURUF.find((h) => q.poin[h] === 5)})`
    : pilih === q.kunci ? `<b class="pass">Benar</b>` : `<b class="fail">Salah</b> · kunci: ${q.kunci}`;
  return `<div class="pembahasan">${info}<br>${esc(q.pembahasan)}</div>`;
}
function answer(q, h) {
  const sim = isSim();
  if (!sim && S.answers[q.id]) return;
  S.answers[q.id] = h;
  if (!sim) { const p = addXp(xpFor(q, h)); header(); }
  save(); render();
}

function finish(otomatis) {
  stopTimer();
  const list = qs();
  S.selesai = true; S.berakhir = Date.now(); S.otomatis = otomatis;
  const skor = scoreSession(list, S.answers);
  const entry = { waktu: S.berakhir, mode: S.mode, label: S.label, skor: Object.fromEntries(BAGIAN.map((b) => [b, skor[b].skor])), total: skor.total, maks: skor.maks, jumlah: list.length };
  if (S.mode === "simulasi") entry.lulus = evaluatePassing(skor).lulus;
  if (S.mode === "subtes") {
    const f = S.skala ?? 1, b = S.bagian;
    entry.bagian = b;
    entry.lulus = skor[b].skor >= CONFIG.skd.passingGrade[b] * f; // batas diskalakan sesuai jumlah soal
    entry.skor[b] = Math.round(skor[b].skor / f); // disetarakan ke skala penuh agar sebanding di grafik progres
  }
  addHistory(entry);
  const lemah = new Set(store.get("weak", [])); // soal salah/belum optimal; hilang bila kelak dijawab benar
  for (const q of list) { const p = S.answers[q.id]; if (p && scoreAnswer(q, p) === 5) lemah.delete(q.id); else lemah.add(q.id); }
  store.set("weak", [...lemah]);
  if (isSim()) addXp(list.reduce((s, q) => s + xpFor(q, S.answers[q.id]), 0));
  store.del("session"); store.set("lastResult", S);
  view = "quiz"; render();
}

// ---------- RESULT ----------
function viewResult() {
  $app.className = "wide";
  const list = qs(), skor = scoreSession(list, S.answers), sim = isSim(), penuh = S.mode === "simulasi";
  const ev = sim ? evaluatePassing(skor) : null;
  const filter = S.filter || "salah";
  const tampil = list.filter((q) => {
    const p = S.answers[q.id];
    if (filter === "semua") return true;
    return q.bagian === "TKP" ? scoreAnswer(q, p) < 5 : p !== q.kunci; // salah/kosong; TKP: belum optimal
  });
  $app.innerHTML = `
  <div class="card"><h2>Hasil · ${esc(S.label)}</h2>
    ${S.otomatis ? `<p class="fail">Waktu habis, tes diselesaikan otomatis</p>` : ""}
    <table><tr><th>Bagian</th><th>Skor</th>${sim ? "<th>Batas</th><th>Status</th>" : ""}<th>Rincian</th></tr>
    ${BAGIAN.filter((b) => skor[b].jumlah).map((b) => { const h = skor[b]; return `<tr><td>${b}</td><td><b>${h.skor}</b> / ${sim && penuh ? CONFIG.skd.skorMaks[b] : h.maks}</td>
      ${sim ? `<td>${penuh ? CONFIG.skd.passingGrade[b] : Math.ceil(CONFIG.skd.passingGrade[b] * (S.skala ?? 1))}</td><td class="${(penuh ? ev.detail[b].lulus : h.skor >= CONFIG.skd.passingGrade[b] * (S.skala ?? 1)) ? "pass" : "fail"}">${(penuh ? ev.detail[b].lulus : h.skor >= CONFIG.skd.passingGrade[b] * (S.skala ?? 1)) ? "Lulus" : "Belum"}</td>` : ""}
      <td class="muted">${b === "TKP" ? `${h.jumlah - h.kosong} terjawab` : `${h.benar} benar · ${h.salah} salah`} · ${h.kosong} kosong</td></tr>`; }).join("")}
    <tr><td><b>Total</b></td><td><b>${skor.total}</b> / ${penuh ? 550 : skor.maks}</td>${sim ? "<td></td><td></td>" : ""}<td></td></tr></table>
    ${penuh ? `<h3 class="${ev.lulus ? "pass" : "fail"}">${ev.lulus ? "Lulus passing grade SKD" : "Belum lulus: semua komponen harus mencapai batas"}</h3>` : ""}
  </div>
  <div class="card"><div class="row between"><h3>Review soal</h3>
    <label>Tampilkan <select id="flt"><option value="salah" ${filter === "salah" ? "selected" : ""}>Salah / belum optimal</option><option value="semua" ${filter === "semua" ? "selected" : ""}>Semua</option></select></label></div>
    ${tampil.length ? tampil.map((q) => { const p = S.answers[q.id]; return `<hr><div class="row between"><span class="tag">${q.bagian}</span><span class="muted">${esc(q.id)}</span></div>
      <p class="soal">${esc(q.soal)}</p>
      ${HURUF.map((h) => `<div class="opsi ${q.bagian !== "TKP" && h === q.kunci ? "ok" : h === p ? (q.bagian === "TKP" ? "sel" : "bad") : ""}"><b>${h}.</b><span>${esc(q.opsi[h])}${q.bagian === "TKP" ? ` <span class="muted">(poin ${q.poin[h]})</span>` : ""}${h === p ? " (jawaban Anda)" : ""}</span></div>`).join("")}
      ${p ? "" : `<p class="fail">Tidak dijawab</p>`}
      <div class="pembahasan">${esc(q.pembahasan)}</div>
      <button data-lap="${esc(q.id)}">${ic("flag")} Laporkan</button>`; }).join("") : `<p class="pass">Tidak ada soal untuk ditampilkan</p>`}
  </div>
  <button class="pri" data-go="home">Kembali ke beranda</button>`;
  $app.querySelector("#flt").onchange = (e) => { S.filter = e.target.value; render(); };
  $app.querySelectorAll("[data-lap]").forEach((b) => b.onclick = () => reportBox(b.dataset.lap));
}

// ---------- HISTORY ----------
function viewHistory() {
  const h = store.get("history", []);
  $app.innerHTML = `<div class="card"><h2>Riwayat</h2>${h.length ? `<table><tr><th>Waktu</th><th>Jenis</th><th>Skor</th><th></th></tr>${h.map((e) => `<tr>
    <td>${new Date(e.waktu).toLocaleString("id-ID")}</td><td>${esc(e.label)}</td><td>${e.total}/${e.maks}</td>
    <td>${e.lulus === undefined ? "" : e.lulus ? '<span class="pass">Lulus</span>' : '<span class="fail">Belum</span>'}</td></tr>`).join("")}</table>` : `<p class="muted">Belum ada riwayat.</p>`}</div>
    <button class="pri" data-go="home">Kembali</button>`;
}

// ---------- PROGRESS ----------
function viewProgress() {
  const h = store.get("history", []).filter((e) => isSim(e)).reverse(); // lama -> baru
  const nilai = (e, b) => (e.mode === "simulasi" || e.bagian === b ? e.skor[b] : null);
  const blok = BAGIAN.map((b) => {
    const rows = h.map((e) => ({ e, v: nilai(e, b) })).filter((r) => r.v !== null).slice(-12);
    const maks = CONFIG.skd.skorMaks[b], batas = CONFIG.skd.passingGrade[b];
    const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.v, 0) / rows.length) : null;
    return `<div class="card"><div class="row between"><h3><span class="tagb b-${b}">${b}</span> ${NAMA_BAGIAN[b]}</h3>
      <span class="muted num">${rows.length ? `rata-rata <b>${avg}</b> · terbaik <b>${Math.max(...rows.map((r) => r.v))}</b> · batas ${batas}` : "belum ada data"}</span></div>
      ${rows.length ? `<div class="chart b-${b}"><i class="limit" style="bottom:${(batas / maks) * 100}%"><em>batas ${batas}</em></i>${rows.map((r) => `<div class="col" title="${esc(r.e.label)} · ${r.v}/${maks}"><b>${r.v}</b><span class="${r.v >= batas ? "ok" : ""}" style="height:${(r.v / maks) * 100}%"></span></div>`).join("")}</div>` : ""}</div>`;
  }).join("");
  const lemah = store.get("weak", []).filter((id) => bankById.has(id));
  const per = Object.fromEntries(BAGIAN.map((b) => [b, lemah.filter((id) => bankById.get(id).bagian === b).length]));
  $app.innerHTML = `<h2>Progres</h2><p class="muted">Dari simulasi penuh dan per sub tes (12 terakhir). Batang biru tua = di atas batas lulus.</p>${h.length ? blok : `<div class="card muted">Belum ada simulasi yang selesai. Kerjakan satu paket atau satu sub tes dulu.</div>`}
    <div class="card"><h3>Soal yang perlu diulang</h3><p>${lemah.length ? BAGIAN.map((b) => `${b}: <b>${per[b]}</b>`).join(" · ") : "Belum ada."}</p><p class="muted">Pakai tombol “Ulangi soal yang salah” di menu Latihan.</p></div>
    <button class="pri" data-go="home">Kembali</button>`;
}

// ---------- ROUTER ----------
function render() {
  stopTimer(); header(); $app.className = "";
  if (view === "history") viewHistory();
  else if (view === "progress") viewProgress();
  else if (view === "quiz") viewQuiz();
  else if (view === "tryout") viewTryout();
  else if (view === "dashboard") viewHome();
  else viewLanding();
  if (S && !S.selesai && isSim() && view === "quiz") { tick(); timerId = setInterval(tick, 500); }
  window.scrollTo(0, 0);
}

(async () => {
  try {
    const bank = await loadBank();
    bankById = new Map(bank.map((q) => [q.id, q]));
    const lama = store.get("session", null); // sesi dari bank lama (id tak dikenal) dibuang
    if (lama && !lama.ids.every((id) => bankById.has(id))) store.del("session");
    render();
  } catch (e) {
    $app.innerHTML = `<div class="card fail">${esc(e.message)}<p class="muted">Jalankan lewat server: <code>python -m http.server</code> lalu buka http://localhost:8000</p></div>`;
  }
})();
