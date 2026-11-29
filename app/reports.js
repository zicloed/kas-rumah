// Tampilan Laporan: tren tiga bulan, perbandingan kategori, dan kesimpulan.

import { CATEGORIES, MONTH_NAMES, HOUSEHOLD } from './data.js';
import { monthSummary, budgetRows, state } from './store.js';
import { rupiah, rupiahShort, percent } from './format.js';
import { barChart } from './charts.js';

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderReports() {
  const months = HOUSEHOLD.months;
  const summaries = months.map((m) => ({ month: m, ...monthSummary(m) }));
  const bars = summaries.map((s, i) => ({
    label: MONTH_NAMES[s.month].split(' ')[0].slice(0, 3),
    value: s.spent,
    color: i === summaries.length - 1 ? '#2e7d5b' : '#94a3b8',
  }));
  const incomeBars = summaries.map((s, i) => ({
    label: MONTH_NAMES[s.month].split(' ')[0].slice(0, 3),
    value: s.income,
    color: i === summaries.length - 1 ? '#2563eb' : '#cbd5e1',
  }));
  const rows = summaries
    .map((s) => {
      const rate = s.income > 0 ? (s.remaining / s.income) * 100 : 0;
      return `<tr><th scope="row">${escapeHtml(MONTH_NAMES[s.month])}</th><td>${rupiah(s.income)}</td><td>${rupiah(s.spent)}</td><td>${rupiah(s.remaining)}</td><td>${percent(rate)}</td><td>${s.count}</td></tr>`;
    })
    .join('');
  const latest = summaries[summaries.length - 1];
  const previous = summaries[summaries.length - 2];
  const delta = latest.spent - previous.spent;
  const deltaPct = previous.spent > 0 ? (delta / previous.spent) * 100 : 0;
  const topCats = CATEGORIES.map((c) => ({
    ...c,
    spent: latest.byCategory[c.id] || 0,
    prev: previous.byCategory[c.id] || 0,
  }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5)
    .map((c) => {
      const d = c.spent - c.prev;
      const arrow = d > 0 ? `naik ${rupiah(Math.abs(d))}` : d < 0 ? `turun ${rupiah(Math.abs(d))}` : 'sama';
      return `<li><span class="dot" style="background:${c.color}"></span><span class="report-cat">${escapeHtml(c.name)}</span><span class="report-value">${rupiah(c.spent)}</span><span class="report-delta">${arrow} dari Oktober</span></li>`;
    })
    .join('');
  const overRows = budgetRows(latest.month).filter((r) => r.pct > 1);
  const overText =
    overRows.length > 0
      ? overRows.map((r) => `${r.name} melewati anggaran ${rupiah(r.limit)} sebesar ${rupiah(r.spent - r.limit)}`).join('; ')
      : 'tidak ada kategori yang melewati anggaran';
  const rateLatest = latest.income > 0 ? (latest.remaining / latest.income) * 100 : 0;
  const gapToTarget = Math.max(0, Math.round(latest.income * 0.2 - latest.remaining));
  return `<h1 class="page-title">Laporan Bulanan</h1>
  <p class="page-sub">Tiga bulan terakhir: September sampai November 2026. Pemasukan November ${rupiah(latest.income)} (termasuk lembur ${rupiah(750000)}), jadi yang berubah adalah sisi belanja.</p>
  <div class="grid-2">
    <section class="panel"><div class="panel-head"><h2>Pengeluaran per Bulan</h2><span class="panel-note">Batang hijau: bulan berjalan</span></div>
    ${barChart(bars)}
    <p class="panel-foot">November ${delta >= 0 ? 'naik' : 'turun'} ${rupiah(Math.abs(delta))} (${percent(Math.abs(deltaPct), 1)}) dibanding Oktober. Penyebab terbesar: belanja harian yang melewati anggaran.</p></section>
    <section class="panel"><div class="panel-head"><h2>Pemasukan per Bulan</h2><span class="panel-note">Gaji + usaha sampingan</span></div>
    ${barChart(incomeBars)}
    <p class="panel-foot">Pemasukan rata-rata ${rupiahShort(summaries.reduce((s, x) => s + x.income, 0) / summaries.length)} per bulan. Usaha sampingan menyumbang 20% dan menutup selisih saat belanja naik.</p></section>
  </div>
  <section class="panel"><div class="panel-head"><h2>Ringkasan Tiga Bulan</h2><span class="panel-note">Semua angka dalam rupiah</span></div>
  <div class="table-wrap"><table class="report-table">
    <thead><tr><th scope="col">Bulan</th><th scope="col">Pemasukan</th><th scope="col">Pengeluaran</th><th scope="col">Sisa</th><th scope="col">Tingkat tabungan</th><th scope="col">Transaksi</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div></section>
  <section class="panel"><div class="panel-head"><h2>Lima Kategori Terbesar — November</h2><span class="panel-note">Dibandingkan Oktober 2026</span></div>
  <ul class="report-list">${topCats}</ul></section>
  <section class="tip"><h2>Kesimpulan November</h2><p>1) <strong>${escapeHtml(overText)}</strong> — pantau dua pos kecil ini sebelum membesar. 2) <strong>Cicilan dan pendidikan adalah pos tetap</strong> (${rupiah(1750000 + 1500000)}), tidak bisa dipangkas tanpa mengubah komitmen. 3) <strong>Tingkat tabungan ${percent(rateLatest)}</strong> masih positif, tapi di bawah target 20% — selisih ke target ${rupiah(gapToTarget)}; menutupnya cukup dengan memangkas belanja variabel bulan depan. 4) Tagihan streaming yang gagal dibayar (${rupiah(54000)}) kecil, tapi tandai segera agar tidak berulang.</p></section>`;
}
