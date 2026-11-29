// Tampilan Tabungan: tujuan keluarga, progres, dan tambah dana.

import { state, addToGoal } from './store.js';
import { rupiah, percent } from './format.js';
import { progressBar } from './charts.js';

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals
    .map((g) => {
      const pct = g.target > 0 ? g.saved / g.target : 0;
      const left = g.target - g.saved;
      return `<article class="goal-card">
        <div class="goal-head"><h3>${escapeHtml(g.name)}</h3><span class="goal-pct">${percent(pct * 100, 0)}</span></div>
        <p class="goal-note">${escapeHtml(g.note)}</p>
        <p class="goal-numbers"><strong>${rupiah(g.saved)}</strong> <span class="muted">dari ${rupiah(g.target)}</span></p>
        ${progressBar(pct, g.color, `${g.name}: ${percent(pct * 100, 0)} tercapai`)}
        <p class="goal-foot"><span>Sisa ${rupiah(left)}</span><span>${percent(pct * 100, 0)} tercapai</span></p>
        <form class="goal-add" data-goal="${g.id}">
          <label>Tambah dana (Rp) <input type="number" name="amount" min="1000" step="10000" required inputmode="numeric" placeholder="250000"></label>
          <button type="submit">Tambah</button>
        </form>
      </article>`;
    })
    .join('');
  return `<h1 class="page-title">Tabungan &amp; Tujuan</h1>
  <p class="page-sub">Total terkumpul <strong>${rupiah(totalSaved)}</strong> dari target keseluruhan <strong>${rupiah(totalTarget)}</strong> (${percent((totalSaved / totalTarget) * 100, 0)}). Target tabungan bulanan keluarga ini ${rupiah(state.savingsTarget)}.</p>
  <section class="goal-grid" aria-label="Tujuan tabungan">${cards}</section>
  <section class="panel"><div class="panel-head"><h2>Urutan Menabung yang Masuk Akal</h2><span class="panel-note">Dana darurat dulu, liburan belakangan</span></div>
  <ol class="steps">
    <li><strong>Dana darurat sampai 3 bulan pengeluaran</strong> (sekitar ${rupiah(3 * 10000000)} untuk keluarga ini) sebelum menambah tujuan lain. Sekarang sudah ${percent((9250000 / 15000000) * 100, 0)} dari target 6 bulan.</li>
    <li><strong>Liburan keluarga</strong> diisi dari sisa bulanan setelah dana darurat terpenuhi — target berangkat akhir tahun masih ${rupiah(8000000 - 3400000)} lagi.</li>
    <li><strong>Renovasi dapur</strong> bisa menunggu sampai dana darurat penuh; kerjakan bertahap agar tidak menggerus tabungan lain.</li>
    <li><strong>Dana pendidikan anak</strong> adalah maraton: sisihkan tetap tiap bulan, berapa pun jumlahnya, dan jangan diambil untuk kebutuhan lain.</li>
  </ol></section>
  <p class="fine-print">Dana yang ditambahkan langsung memperbarui progres dan tersimpan di peramban ini.</p>`;
}

export function bindGoals(root, rerender) {
  root.querySelectorAll('.goal-add').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = form.querySelector('input[name="amount"]');
      addToGoal(form.dataset.goal, input.value);
      rerender();
    });
  });
}
