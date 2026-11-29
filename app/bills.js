// Tampilan Tagihan: jadwal tagihan rutin, status lunas, dan total bulan depan.

import { MONTH_NAMES, HOUSEHOLD } from './data.js';
import { state, setBillPaid, categoryById } from './store.js';
import { rupiah } from './format.js';

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderBills() {
  const month = state.month;
  const bills = state.bills.slice().sort((a, b) => a.dueDay - b.dueDay);
  const unpaid = bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((sum, b) => sum + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((sum, b) => sum + b.amount, 0);
  const rows = bills
    .map((b) => {
      const cat = categoryById(b.category);
      const status = b.paid
        ? `<span class="tag ok">Lunas${b.paidDay ? ` tgl ${b.paidDay}` : ''}</span>`
        : `<span class="tag warn">Belum lunas</span>`;
      const action = b.paid
        ? `<button type="button" class="btn-ghost" data-bill="${b.id}" data-paid="0">Batalkan lunas</button>`
        : `<button type="button" class="btn-primary" data-bill="${b.id}" data-paid="1">Tandai lunas</button>`;
      return `<li class="bill-row${b.paid ? ' is-paid' : ''}">
        <span class="bill-name"><span class="dot" style="background:${cat.color}"></span>${escapeHtml(b.name)}</span>
        <span class="bill-cat">${escapeHtml(cat.name)}</span>
        <span class="bill-due">Jatuh tempo tgl ${b.dueDay}</span>
        <span class="bill-amount">${rupiah(b.amount)}</span>
        ${status}${action}
      </li>`;
    })
    .join('');
  const nextMonth = month === '2026-11' ? 'Desember 2026' : MONTH_NAMES[month];
  return `<h1 class="page-title">Tagihan Rutin</h1>
  <p class="page-sub">Tagihan ${escapeHtml(MONTH_NAMES[month])}: ${bills.filter((b) => b.paid).length} dari ${bills.length} sudah lunas (${rupiah(paidTotal)}). ${unpaid.length > 0 ? `<strong>${unpaid.length} tagihan belum lunas, total ${rupiah(unpaidTotal)}.</strong>` : 'Semua tagihan bulan ini sudah lunas.'}</p>
  <section class="panel"><div class="panel-head"><h2>Jadwal Tagihan</h2><span class="panel-note">Diurutkan menurut tanggal jatuh tempo</span></div>
  <ul class="bill-list detailed">${rows}</ul></section>
  <section class="panel"><div class="panel-head"><h2>Bulan Depan: ${escapeHtml(nextMonth)}</h2><span class="panel-note">Perkiraan tagihan tetap</span></div>
  <p>Tagihan rutin yang sama jatuh tempo lagi bulan depan dengan jumlah yang hampir sama: total perkiraan <strong>${rupiah(bills.reduce((s, b) => s + b.amount, 0))}</strong>. Sisihkan jumlah ini di awal bulan — tanggal 1 sampai 10 adalah minggu tagihan tersibuk keluarga ini (SPP, cicilan, internet, dan BPJS).</p>
  <ul class="next-list">
    <li><strong>Tgl 1&ndash;5:</strong> SPP sekolah, cicilan motor, iuran RT &mdash; ${rupiah(1500000 + 1750000 + 75000)}.</li>
    <li><strong>Tgl 10:</strong> Internet rumah dan BPJS Kesehatan &mdash; ${rupiah(350000 + 350000)}.</li>
    <li><strong>Tgl 15&ndash;20:</strong> Air PDAM dan listrik PLN &mdash; ${rupiah(180000 + 650000)}.</li>
  </ul>
  <p class="panel-foot">Catatan: tagihan streaming bulan ini belum lunas karena pembayaran otomatis gagal. Periksa kartu atau saldo dompet digital sebelum tanggal 18 bulan depan agar tidak kena denda keterlambatan.</p></section>
  <p class="fine-print">Status lunas tersimpan di peramban ini. Hari ini ${HOUSEHOLD.today.slice(8, 10)} November 2026.</p>`;
}

export function bindBills(root, rerender) {
  root.querySelectorAll('[data-bill]').forEach((button) => {
    button.addEventListener('click', () => {
      setBillPaid(button.dataset.bill, button.dataset.paid === '1');
      rerender();
    });
  });
}
