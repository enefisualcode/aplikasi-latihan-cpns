import test from "node:test";
import assert from "node:assert/strict";
import { JADWAL, statusTahap } from "../src/data/infoCpns.js";

const pada = (wib) => new Date(`${wib}+07:00`);

test("status tahap mengikuti tanggal WIB", () => {
  const s = (w) => statusTahap("2026-11-27", "2026-12-27", pada(w));
  assert.deepEqual(s("2026-11-26T23:59:00"), { status: "nanti" });
  assert.deepEqual(s("2026-12-23T05:03:00"), { status: "jalan", sisa: 4 });
  assert.deepEqual(s("2026-12-27T23:59:00"), { status: "jalan", sisa: 0 });
  assert.deepEqual(s("2026-12-28T00:00:00"), { status: "selesai" });
});

test("tanggal setiap tahap cocok dengan teks jadwalnya", () => {
  const bulan = (iso) => new Date(iso).toLocaleDateString("id-ID", { month: "long", timeZone: "UTC" });
  for (const [kegiatan, teks, mulai, akhir] of JADWAL) {
    assert.ok(mulai <= akhir, kegiatan);
    assert.ok(teks.includes(`s.d. ${Number(akhir.slice(8))} ${bulan(akhir)} ${akhir.slice(0, 4)}`), kegiatan);
    assert.ok(teks.startsWith(`${Number(mulai.slice(8))} `), kegiatan);
  }
});

test("jumlah per instansi sama dengan total pelamar dan submit", async () => {
  const { PELAMAR } = await import("../src/data/pelamar.js");
  const jumlah = (i) => PELAMAR.instansi.reduce((a, r) => a + r[i], 0);
  // Rincian bisa lebih lama daripada total (unggahan BKN tidak selalu memuatnya): saat itu jumlahnya tidak boleh melebihi total.
  const cek = PELAMAR.rincianPer === PELAMAR.per ? assert.equal : (a, b) => assert.ok(a <= b, `${a} > ${b}`);
  cek(jumlah(1), PELAMAR.totalPelamar);
  cek(jumlah(2), PELAMAR.totalSubmit);
});
