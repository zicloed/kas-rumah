// Tampilan Transaksi: buku kas lengkap, filter kategori, dan formulir tambah transaksi.

import { CATEGORIES, HOUSEHOLD } from './data.js';
import { monthTransactions, monthSummary, addTransaction, deleteTransaction, categoryById, state } from './store.js';
import { rupiah, shortDate } from './format.js';

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

let filterCategory = 'all';

export function renderTransactions() {
  const month = state.month;
  const summary = monthSummary(month);
  const all = monthTransactions(month);
  const rows = filterCategory === 'all' ? all : all.filter((t) => t.category === filterCategory);
  const options = ['all', ...CATEGORIES.map((c) => c.id)]
    .map((id) => {
      const label = id === 'all' ? 'Semua kategori' : categoryById(id).name;
      const count = id === 'all' ? all.length : all.filter((t) => t.category === id).length;
      return `<option value="${id}"${filterCategory === id ? ' selected' : ''}>${escapeHtml(label)} (${count})</option>`;
    })
    .join('');
  const items = rows
    .map((t) => {
      const cat = t.kind === 'in' ? { name: 'Pemasukan', color: '#16a34a' } : categoryById(t.category);
      const sign = t.kind === 'in' ? '+' : '&minus;';
      const cls = t.kind === 'in' ? 'in' : 'out';
      return `<li class="tx-row">
        <span class="tx-date">${shortDate(month, t.day)}</span>
        <span class="tx-note">${escapeHtml(t.note)}</span>
        <span class="tx-cat"><span class="dot" style="background:${cat.color}"></span>${escapeHtml(cat.name)}</span>
        <span class="tx-amount ${cls}">${sign} ${rupiah(t.amount)}</span>
        <button type="button" class="tx-delete" data-id="${t.id}" aria-label="Hapus ${escapeHtml(t.note)}">Hapus</button>
      </li>`;
    })
    .join('');
  const dayOptions = Array.from({ length: 31 }, (_, i) => i + 1)
    .map((d) => `<option value="${d}"${d === Number(HOUSEHOLD.today.slice(8, 10)) ? ' selected' : ''}>${d}</option>`)
    .join('');
  const categoryOptions = CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
  return `<h1 class="page-title">Transaksi</h1>
  <p class="page-sub">Buku kas ${month === '2026-11' ? 'November 2026' : month}. Pemasukan ${rupiah(summary.income)}, pengeluaran ${rupiah(summary.spent)}, sisa ${rupiah(summary.remaining)}.</p>
  <section class="panel form-panel"><div class="panel-head"><h2>Catat Transaksi Baru</h2><span class="panel-note">Tersimpan di peramban ini</span></div>
  <form id="add-tx" class="tx-form">
    <label>Tanggal <select name="day">${dayOptions}</select></label>
    <label>Jenis <select name="kind"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>
    <label>Kategori <select name="category">${categoryOptions}</select></label>
    <label class="wide">Keterangan <input type="text" name="note" required maxlength="80" placeholder="cth. Belanja pasar pagi"></label>
    <label>Jumlah (Rp) <input type="number" name="amount" min="1" step="1000" required inputmode="numeric" placeholder="150000"></label>
    <button type="submit">Tambah transaksi</button>
  </form></section>
  <section class="panel"><div class="panel-head"><h2>Daftar Transaksi</h2><label class="filter">Filter <select id="tx-filter">${options}</select></label></div>
  <p class="panel-note">${rows.length} transaksi ditampilkan dari ${all.length} transaksi bulan ini.</p>
  <ul class="tx-list detailed">${items || '<li class="empty">Belum ada transaksi untuk filter ini.</li>'}</ul></section>`;
}

export function bindTransactions(root, rerender) {
  const form = root.querySelector('#add-tx');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      addTransaction({
        month: state.month,
        day: Number(data.get('day')),
        kind: String(data.get('kind')),
        category: String(data.get('category')),
        note: String(data.get('note')),
        amount: Number(data.get('amount')),
      });
      form.reset();
      rerender();
    });
  }
  const filter = root.querySelector('#tx-filter');
  if (filter) {
    filter.addEventListener('change', () => {
      filterCategory = filter.value;
      rerender();
    });
  }
  root.querySelectorAll('.tx-delete').forEach((button) => {
    button.addEventListener('click', () => {
      deleteTransaction(button.dataset.id);
      rerender();
    });
  });
}
