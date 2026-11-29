// Tampilan Beranda: ringkasan bulan, donat belanja, tagihan mendesak, transaksi terbaru.

import { CATEGORIES, MONTH_NAMES, HOUSEHOLD } from './data.js';
import { monthSummary, budgetRows, state } from './store.js';
import { rupiah, rupiahShort, percent, shortDate } from './format.js';
import { donutChart, progressBar } from './charts.js';

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function summaryCards(summary) {
  const rate = summary.income > 0 ? (summary.remaining / summary.income) * 100 : 0;
  const health = summary.remaining >= 0 ? 'Aman' : 'Defisit';
  const healthClass = summary.remaining >= 0 ? 'good' : 'bad';
  return `<section class="cards" aria-label="Ringkasan bulan">
    <article class="card card-income"><p class="card-label">Pemasukan</p><p class="card-value">${rupiah(summary.income)}</p><p class="card-note">Gaji + usaha sampingan</p></article>
    <article class="card card-spent"><p class="card-label">Pengeluaran</p><p class="card-value">${rupiah(summary.spent)}</p><p class="card-note">${summary.count} transaksi tercatat</p></article>
    <article class="card card-left"><p class="card-label">Sisa Uang</p><p class="card-value">${rupiah(summary.remaining)}</p><p class="card-note">Tingkat tabungan ${percent(rate)}</p></article>
    <article class="card card-health"><p class="card-label">Kesehatan Anggaran</p><p class="card-value ${healthClass}">${health}</p><p class="card-note">${rate >= 20 ? 'Di atas target 20%' : rate >= 0 ? 'Di bawah target 20%, masih aman' : 'Pengeluaran melebihi pemasukan'}</p></article>
  </section>`;
}

function topBudgets(month) {
  const rows = budgetRows(month)
    .filter((r) => r.spent > 0)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);
  const items = rows
    .map((r) => {
      const status = r.pct > 1 ? `<span class="tag over">Lewat ${rupiah(Math.abs(r.left))}</span>` : r.pct > 0.85 ? `<span class="tag warn">Hampir habis</span>` : `<span class="tag ok">Sisa ${rupiah(r.left)}</span>`;
      return `<li><div class="budget-line"><span class="budget-name"><span class="dot" style="background:${r.color}"></span>${escapeHtml(r.name)}</span><span class="budget-numbers">${rupiahShort(r.spent)} / ${rupiahShort(r.limit)}</span></div>${progressBar(r.pct, r.color, `${r.name}: ${percent(r.pct * 100, 0)} dari anggaran`)}<div class="budget-foot"><span>${percent(r.pct * 100, 0)} terpakai</span>${status}</div></li>`;
    })
    .join('');
  return `<section class="panel"><div class="panel-head"><h2>Anggaran Paling Ketat</h2><a class="link" href="#/anggaran">Lihat semua anggaran &rarr;</a></div><ul class="budget-list">${items}</ul></section>`;
}

function upcomingBills() {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paidCount = state.bills.length - unpaid.length;
  const rows = state.bills
    .slice()
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((b) => {
      const cat = CATEGORIES.find((c) => c.id === b.category);
      const status = b.paid
        ? `<span class="tag ok">Lunas ${b.paidDay ? `tgl ${b.paidDay}` : ''}</span>`
        : `<span class="tag warn">Belum lunas</span>`;
      return `<li><span class="bill-name"><span class="dot" style="background:${cat ? cat.color : '#94a3b8'}"></span>${escapeHtml(b.name)}</span><span class="bill-due">Jatuh tempo tgl ${b.dueDay}</span><span class="bill-amount">${rupiah(b.amount)}</span>${status}</li>`;
    })
    .join('');
  return `<section class="panel"><div class="panel-head"><h2>Tagihan Bulan Ini</h2><span class="panel-note">${paidCount} dari ${state.bills.length} lunas</span></div><ul class="bill-list">${rows}</ul><p class="panel-foot"><a class="link" href="#/tagihan">Kelola tagihan &rarr;</a>${unpaid.length > 0 ? ` &middot; <strong>${unpaid.length} tagihan menunggu dibayar.</strong>` : ''}</p></section>`;
}

function recentTransactions(month) {
  const rows = state.transactions
    .filter((t) => t.month === month)
    .sort((a, b) => b.day - a.day)
    .slice(0, 6);
  const items = rows
    .map((t) => {
      const cat = CATEGORIES.find((c) => c.id === t.category);
      const sign = t.kind === 'in' ? '+' : '&minus;';
      const cls = t.kind === 'in' ? 'in' : 'out';
      return `<li><span class="tx-date">${shortDate(month, t.day)}</span><span class="tx-note">${escapeHtml(t.note)}</span><span class="tx-cat">${cat ? escapeHtml(cat.name) : 'Pemasukan'}</span><span class="tx-amount ${cls}">${sign} ${rupiah(t.amount)}</span></li>`;
    })
    .join('');
  return `<section class="panel"><div class="panel-head"><h2>Transaksi Terbaru</h2><a class="link" href="#/transaksi">Semua transaksi &rarr;</a></div><ul class="tx-list">${items}</ul></section>`;
}

export function renderDashboard() {
  const month = state.month;
  const summary = monthSummary(month);
  const slices = CATEGORIES.map((c) => ({
    label: c.name,
    value: summary.byCategory[c.id] || 0,
    color: c.color,
  })).filter((s) => s.value > 0);
  const topSlice = slices.slice().sort((a, b) => b.value - a.value)[0];
  return `<h1 class="page-title">Beranda Anggaran</h1>
  <p class="page-sub">${escapeHtml(HOUSEHOLD.name)} &middot; ${escapeHtml(MONTH_NAMES[month])} &middot; ${HOUSEHOLD.members} anggota keluarga &middot; ${escapeHtml(HOUSEHOLD.city)}</p>
  ${summaryCards(summary)}
  <div class="grid-2">
    <section class="panel"><div class="panel-head"><h2>Ke Mana Uang Pergi</h2><span class="panel-note">Pengeluaran per kategori</span></div>
    ${donutChart(slices, summary.spent, 'Total belanja')}
    <p class="panel-foot">Kategori terbesar: <strong>${topSlice ? escapeHtml(topSlice.label) : '&mdash;'}</strong>${topSlice ? ` (${rupiah(topSlice.value)}, ${percent((topSlice.value / summary.spent) * 100, 0)} dari belanja)` : ''}. <a class="link" href="#/anggaran">Atur anggaran tiap kategori &rarr;</a></p>
    </section>
    ${topBudgets(month)}
  </div>
  <div class="grid-2">
    ${upcomingBills()}
    ${recentTransactions(month)}
  </div>
  <section class="tip"><h2>Tips bulan ini</h2><p>Belanja harian adalah pos belanja terbesar keluarga ini. Belanja mingguan dengan daftar belanja tertulis biasanya memangkas 10&ndash;15% dari pos ini tanpa mengurangi menu keluarga. Coba catat setiap belanja pasar minggu depan dan bandingkan dengan anggaran ${rupiah(3000000)}.</p></section>`;
}
