// Tampilan Anggaran: batas tiap kategori, realisasi, dan panduan alokasi 50/30/20.

import { ALLOCATION_GUIDE } from './data.js';
import { budgetRows, totalBudget, setBudget, monthSummary, state } from './store.js';
import { rupiah, rupiahShort, percent } from './format.js';
import { progressBar } from './charts.js';

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderBudget() {
  const month = state.month;
  const summary = monthSummary(month);
  const rows = budgetRows(month);
  const totalLimit = totalBudget();
  const over = rows.filter((r) => r.pct > 1);
  const cards = rows
    .map((r) => {
      const status =
        r.pct > 1
          ? `<span class="tag over">Lewat ${rupiah(Math.abs(r.left))}</span>`
          : r.pct > 0.85
            ? `<span class="tag warn">Hampir habis</span>`
            : `<span class="tag ok">Sisa ${rupiah(r.left)}</span>`;
      return `<article class="budget-card">
        <div class="budget-card-head"><span class="budget-name"><span class="dot" style="background:${r.color}"></span>${escapeHtml(r.name)}</span>${status}</div>
        <p class="budget-big">${rupiah(r.spent)} <span class="muted">dari ${rupiah(r.limit)}</span></p>
        ${progressBar(r.pct, r.color, `${r.name}: ${percent(r.pct * 100, 0)} dari anggaran`)}
        <p class="budget-foot"><span>${percent(r.pct * 100, 0)} terpakai</span><span>${rupiahShort(r.limit)} / bulan</span></p>
        <form class="budget-edit" data-category="${r.id}">
          <label>Ubah anggaran <span class="sr-only">${escapeHtml(r.name)}</span><input type="number" name="limit" min="0" step="10000" value="${r.limit}" inputmode="numeric"></label>
          <button type="submit">Simpan</button>
        </form>
      </article>`;
    })
    .join('');
  const guide = ALLOCATION_GUIDE.map(
    (g) => `<li><strong>${g.pct}% &middot; ${escapeHtml(g.label)}</strong><span>${escapeHtml(g.desc)}</span><span class="guide-amount">${rupiah(Math.round((summary.income * g.pct) / 100))} dari pemasukan bulan ini</span></li>`,
  ).join('');
  return `<h1 class="page-title">Anggaran Bulanan</h1>
  <p class="page-sub">Total anggaran ${rupiah(totalLimit)} dari pemasukan ${rupiah(summary.income)}. ${over.length > 0 ? `<strong>${over.length} kategori melewati anggaran: ${over.map((r) => escapeHtml(r.name)).join(', ')}.</strong> Turunkan batasnya bulan depan atau pindahkan sisa dari kategori lain.` : 'Semua kategori masih dalam batas.'}</p>
  <section class="budget-grid" aria-label="Anggaran per kategori">${cards}</section>
  <section class="panel guide"><div class="panel-head"><h2>Panduan Alokasi 50 / 30 / 20</h2><span class="panel-note">Aturan praktis untuk gaji ${rupiah(summary.income)}</span></div>
  <ul class="guide-list">${guide}</ul>
  <p class="panel-foot">Cara memakai: jumlahkan semua batas kategori kebutuhan, lalu bandingkan dengan 50% pemasukan. Jika kebutuhan sudah di atas 60%, cari satu langganan atau cicilan yang bisa dinegosiasikan sebelum menambah batas hiburan.</p></section>
  <p class="fine-print">Mengubah angka di atas langsung tersimpan di peramban ini dan dipakai semua halaman. Tidak ada data yang dikirim ke mana pun.</p>`;
}

export function bindBudget(root, rerender) {
  root.querySelectorAll('.budget-edit').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = form.querySelector('input[name="limit"]');
      setBudget(form.dataset.category, input.value);
      rerender();
    });
  });
}
