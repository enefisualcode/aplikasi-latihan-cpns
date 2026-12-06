import { CONFIG, BAGIAN, NAMA_BAGIAN } from "../config.js";
import { loadBank, getQuestions, getSimulation, summarize, countUnique } from "./questions.js";
import { scoreAnswer, scoreSession, evaluatePassing, xpFor } from "./scoring.js";
import { store, addHistory, addReport, addXp } from "./storage.js";

const $app = document.getElementById("app");
const $top = document.getElementById("top");
const $modal = document.getElementById("modal");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const HURUF = ["A", "B", "C", "D", "E"];
let bankById = new Map();
let S = null;          // sesi aktif
let timerId = null;

const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
const qs = () => S.ids.map((id) => bankById.get(id));

function header() {
  const p = store.get("profile", { xp: 0, streak: 0 });
  $top.innerHTML = `<a href="#" data-go="home">Latihan CPNS</a>
    <div class="stats">${S?.mode === "simulasi" && !S.selesai ? `<span id="timer">--:--</span>` : ""}
    <span title="Streak harian">🔥 ${p.streak}</span><span title="XP">⭐ ${p.xp}</span></div>`;
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-go]");
  if (!el) return;
  e.preventDefault();
  if (S && !S.selesai && S.mode === "simulasi" && el.dataset.go === "home") return render(); // jangan keluar tak sengaja
  go(el.dataset.go);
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

// ---------- HOME ----------
function viewHome() {
  const sum = summarize();
  const saved = store.get("session", null);
  const pakets = Object.keys(sum).map(Number).filter((p) => p !== CONFIG.paketLatihan).sort((a, b) => a - b);
  const namaPaket = (p) => (p === CONFIG.paketLatihan ? "Latihan tambahan" : `Paket ${p}`);
  const adaTambahan = !!sum[CONFIG.paketLatihan];
  $app.innerHTML = `
  ${saved && !saved.selesai ? `<div class="card"><b>Sesi ${esc(saved.mode)} belum selesai</b> <span class="muted">(${Object.keys(saved.answers).length}/${saved.ids.length} terjawab)</span>
    <div class="row" style="margin-top:.5rem"><button class="pri" id="resume">Lanjutkan</button><button id="drop">Hapus sesi</button></div></div>` : ""}
  <div class="card"><h2>Simulasi SKD</h2>
    <p class="muted">Satu paket utuh: ${CONFIG.skd.jumlah.TWK} TWK → ${CONFIG.skd.jumlah.TIU} TIU → ${CONFIG.skd.jumlah.TKP} TKP · ${CONFIG.skd.waktuMenit} menit · pembahasan setelah selesai.</p>
    <div class="grid">${CONFIG.paketSkd.filter((p) => sum[p]).map((p) => `<button class="pri" data-sim="${p}">Paket ${p}</button>`).join("")}</div></div>
  <div class="card"><h2>Mode Latihan</h2>
    <p class="muted">Pembahasan langsung muncul setelah menjawab.</p>
    <div class="row">
      <label>Bagian <select id="fb"><option value="">Semua</option>${BAGIAN.map((b) => `<option>${b}</option>`).join("")}</select></label>
      <label>Paket <select id="fp"><option value="">Semua</option>${pakets.map((p) => `<option value="${p}">Paket ${p}</option>`).join("")}${adaTambahan ? `<option value="${CONFIG.paketLatihan}">${namaPaket(CONFIG.paketLatihan)}</option>` : ""}</select></label>
      <label>Jumlah <select id="fj"><option value="10">10</option><option value="20">20</option><option value="">Semua</option></select></label>
      <label><input type="checkbox" id="fa" checked> Acak</label>
    </div>
    <p id="info" class="muted"></p>
    <button class="pri" id="lat">Mulai Latihan</button></div>
  <div class="card"><h3>Jumlah soal per paket</h3><table><tr><th>Paket</th><th>TWK</th><th>TIU</th><th>TKP</th></tr>
    ${[...pakets, ...(adaTambahan ? [CONFIG.paketLatihan] : [])].map((p) => `<tr><td>${namaPaket(p)}</td><td>${sum[p].TWK}</td><td>${sum[p].TIU}</td><td>${sum[p].TKP}</td></tr>`).join("")}</table>
    <p class="muted">Soal unik: ${countUnique()} (soal pakai ulang tidak dihitung dua kali). Latihan tambahan hanya untuk Mode Latihan.</p></div>
  <div class="row"><button data-go="history">Riwayat</button><button id="rep">Unduh laporan soal (${store.get("reports", []).length})</button></div>`;
  const $ = (id) => $app.querySelector("#" + id);
  const upd = () => { const n = getQuestions({ bagian: $("fb").value, paket: $("fp").value }).length; $("info").textContent = `${n} soal tersedia untuk pilihan ini.`; $("lat").disabled = n === 0; };
  $("fb").onchange = $("fp").onchange = upd; upd();
  $app.querySelectorAll("[data-sim]").forEach((b) => b.onclick = () => startSim(Number(b.dataset.sim)));
  $("lat").onclick = () => startPractice({ bagian: $("fb").value, paket: $("fp").value, jumlah: Number($("fj").value) || 0, acak: $("fa").checked });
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
function startSim(paket) {
  const list = getSimulation(paket);
  S = { mode: "simulasi", label: `Simulasi SKD · Paket ${paket}`, ids: list.map((q) => q.id), answers: {}, doubt: {}, idx: 0, mulai: Date.now(), akhir: Date.now() + CONFIG.skd.waktuMenit * 60000, selesai: false };
  save(); view = "quiz"; render();
}
function resume() { view = "quiz"; render(); }

// ---------- QUIZ ----------
function tick() {
  const sisa = S.akhir - Date.now();
  const el = document.getElementById("timer");
  if (el) { el.textContent = mmss(sisa); el.classList.toggle("low", sisa < 5 * 60000); }
  if (sisa <= 0) finish(true);
}
function viewQuiz() {
  if (!S) return go("home");
  if (S.selesai) return viewResult();
  const sim = S.mode === "simulasi";
  const list = qs(), q = list[S.idx], pilih = S.answers[q.id];
  const dikunci = !sim && pilih; // latihan: terkunci setelah menjawab
  const nama = q.bagian;
  $app.innerHTML = `
  <div class="card">
    <div class="row between"><span class="tag">${nama}</span><span class="muted">${esc(S.label)} · Soal ${S.idx + 1}/${list.length} · ${esc(q.id)}</span></div>
    <div class="bar" style="margin:.5rem 0"><i style="width:${(Object.keys(S.answers).length / list.length) * 100}%"></i></div>
    <p class="soal">${esc(q.soal)}</p>
    ${HURUF.map((h) => {
      let c = "opsi";
      if (dikunci) { if (q.bagian !== "TKP" && h === q.kunci) c += " ok"; else if (h === pilih && q.bagian !== "TKP") c += " bad"; else if (h === pilih) c += " sel"; }
      else if (h === pilih) c += " sel";
      return `<button class="${c}" data-o="${h}" ${dikunci ? "disabled" : ""}><b>${h}.</b><span>${esc(q.opsi[h])}</span></button>`;
    }).join("")}
    ${dikunci ? feedback(q, pilih) : ""}
    <div class="row between" style="margin-top:.8rem">
      <div class="row"><button id="prev" ${S.idx === 0 ? "disabled" : ""}>‹ Sebelumnya</button>
      <button id="next" ${S.idx === list.length - 1 ? "disabled" : ""}>Berikutnya ›</button></div>
      <div class="row">${sim ? `<label><input type="checkbox" id="ragu" ${S.doubt[q.id] ? "checked" : ""}> Ragu-ragu</label>` : ""}
      <button id="lap" title="Laporkan salah ketik">⚑ Laporkan</button></div>
    </div>
  </div>
  ${sim ? `<div class="card"><div class="nav">${list.map((x, i) => `<button data-n="${i}" class="${S.answers[x.id] ? "done" : ""} ${S.doubt[x.id] ? "ragu" : ""} ${i === S.idx ? "cur" : ""}">${i + 1}</button>`).join("")}</div>
    <p class="muted">Biru = terjawab · Kuning = ragu-ragu · Putih = belum dijawab</p></div>` : ""}
  <div class="row"><button class="${sim ? "danger" : "pri"}" id="fin">${sim ? "Selesai" : "Selesai & lihat hasil"}</button>${sim ? "" : `<button data-go="home">Keluar</button>`}</div>`;
  const $ = (id) => $app.querySelector("#" + id);
  $app.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => answer(q, b.dataset.o));
  $app.querySelectorAll("[data-n]").forEach((b) => b.onclick = () => { S.idx = Number(b.dataset.n); save(); render(); });
  $("prev").onclick = () => { S.idx--; save(); render(); };
  $("next").onclick = () => { S.idx++; save(); render(); };
  $("lap").onclick = () => reportBox(q.id);
  if (sim) $("ragu").onchange = (e) => { S.doubt[q.id] = e.target.checked; save(); render(); };
  $("fin").onclick = () => {
    const kosong = list.length - Object.keys(S.answers).length;
    confirmBox(kosong ? `Masih ${kosong} soal belum dijawab. Yakin selesai?` : "Yakin mengakhiri tes?", "Ya, selesai", () => finish(false));
  };
}
function feedback(q, pilih) {
  const info = q.bagian === "TKP"
    ? `<b>Poin Anda: ${q.poin[pilih]}/5</b> (poin terbaik: ${HURUF.find((h) => q.poin[h] === 5)})`
    : pilih === q.kunci ? `<b class="pass">Benar!</b>` : `<b class="fail">Salah.</b> Kunci: ${q.kunci}`;
  return `<div class="pembahasan">${info}<br>${esc(q.pembahasan)}</div>`;
}
function answer(q, h) {
  const sim = S.mode === "simulasi";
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
  addHistory(entry);
  if (S.mode === "simulasi") addXp(list.reduce((s, q) => s + xpFor(q, S.answers[q.id]), 0));
  store.del("session"); store.set("lastResult", S);
  view = "quiz"; render();
}

// ---------- RESULT ----------
function viewResult() {
  const list = qs(), skor = scoreSession(list, S.answers), sim = S.mode === "simulasi";
  const ev = sim ? evaluatePassing(skor) : null;
  const filter = S.filter || "salah";
  const tampil = list.filter((q) => {
    const p = S.answers[q.id];
    if (filter === "semua") return true;
    return q.bagian === "TKP" ? scoreAnswer(q, p) < 5 : p !== q.kunci; // salah/kosong; TKP: belum optimal
  });
  $app.innerHTML = `
  <div class="card"><h2>Hasil ${esc(S.label)}</h2>
    ${S.otomatis ? `<p class="fail">Waktu habis — tes diselesaikan otomatis.</p>` : ""}
    <table><tr><th>Bagian</th><th>Skor</th>${sim ? "<th>Batas</th><th>Status</th>" : ""}<th>Rincian</th></tr>
    ${BAGIAN.filter((b) => skor[b].jumlah).map((b) => { const h = skor[b]; return `<tr><td>${b}</td><td><b>${h.skor}</b> / ${sim ? CONFIG.skd.skorMaks[b] : h.maks}</td>
      ${sim ? `<td>${CONFIG.skd.passingGrade[b]}</td><td class="${ev.detail[b].lulus ? "pass" : "fail"}">${ev.detail[b].lulus ? "Lulus" : "Belum"}</td>` : ""}
      <td class="muted">${b === "TKP" ? `${h.jumlah - h.kosong} terjawab` : `${h.benar} benar · ${h.salah} salah`} · ${h.kosong} kosong</td></tr>`; }).join("")}
    <tr><td><b>Total</b></td><td><b>${skor.total}</b> / ${sim ? 550 : skor.maks}</td>${sim ? "<td></td><td></td>" : ""}<td></td></tr></table>
    ${sim ? `<h3 class="${ev.lulus ? "pass" : "fail"}">${ev.lulus ? "LULUS passing grade SKD" : "BELUM LULUS — semua komponen harus mencapai batas"}</h3>` : ""}
  </div>
  <div class="card"><div class="row between"><h3>Review soal</h3>
    <label>Tampilkan <select id="flt"><option value="salah" ${filter === "salah" ? "selected" : ""}>Salah / belum optimal</option><option value="semua" ${filter === "semua" ? "selected" : ""}>Semua</option></select></label></div>
    ${tampil.length ? tampil.map((q) => { const p = S.answers[q.id]; return `<hr><div class="row between"><span class="tag">${q.bagian}</span><span class="muted">${esc(q.id)}</span></div>
      <p class="soal">${esc(q.soal)}</p>
      ${HURUF.map((h) => `<div class="opsi ${q.bagian !== "TKP" && h === q.kunci ? "ok" : h === p ? (q.bagian === "TKP" ? "sel" : "bad") : ""}"><b>${h}.</b><span>${esc(q.opsi[h])}${q.bagian === "TKP" ? ` <span class="muted">(poin ${q.poin[h]})</span>` : ""}${h === p ? " ← jawaban Anda" : ""}</span></div>`).join("")}
      ${p ? "" : `<p class="fail">Tidak dijawab</p>`}
      <div class="pembahasan">${esc(q.pembahasan)}</div>
      <button data-lap="${esc(q.id)}">⚑ Laporkan</button>`; }).join("") : `<p class="pass">Tidak ada soal untuk ditampilkan 🎉</p>`}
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

// ---------- ROUTER ----------
function render() {
  stopTimer(); header();
  if (view === "history") viewHistory();
  else if (view === "quiz") viewQuiz();
  else viewHome();
  if (S && !S.selesai && S.mode === "simulasi" && view === "quiz") { tick(); timerId = setInterval(tick, 500); }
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
