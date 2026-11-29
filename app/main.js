// Titik masuk situs: router hash, pemilih bulan, dan pemasangan tampilan.
// Rute: #/dashboard, #/anggaran, #/transaksi, #/tagihan, #/tabungan, #/laporan.

import { HOUSEHOLD, MONTH_NAMES } from './data.js';
import { state, setMonth } from './store.js';
import { renderDashboard } from './views.js';
import { renderBudget, bindBudget } from './budget.js';
import { renderTransactions, bindTransactions } from './transactions.js';
import { renderBills, bindBills } from './bills.js';
import { renderGoals, bindGoals } from './goals.js';
import { renderReports } from './reports.js';

const ROUTES = [
  { path: '/dashboard', label: 'Beranda', render: renderDashboard },
  { path: '/anggaran', label: 'Anggaran', render: renderBudget, bind: bindBudget },
  { path: '/transaksi', label: 'Transaksi', render: renderTransactions, bind: bindTransactions },
  { path: '/tagihan', label: 'Tagihan', render: renderBills, bind: bindBills },
  { path: '/tabungan', label: 'Tabungan', render: renderGoals, bind: bindGoals },
  { path: '/laporan', label: 'Laporan', render: renderReports },
];

function currentRoute() {
  const hash = location.hash || '#/dashboard';
  const path = hash.slice(1).split('?')[0];
  return ROUTES.find((r) => r.path === path) || ROUTES[0];
}

function renderNav(route) {
  const nav = document.getElementById('nav');
  nav.innerHTML = ROUTES.map(
    (r) => `<a href="#${r.path}"${r.path === route.path ? ' aria-current="page"' : ''}>${r.label}</a>`,
  ).join('');
}

function renderMonthPicker() {
  const picker = document.getElementById('month-picker');
  picker.innerHTML = HOUSEHOLD.months
    .map((m) => `<option value="${m}"${m === state.month ? ' selected' : ''}>${MONTH_NAMES[m]}</option>`)
    .join('');
}

function render() {
  const route = currentRoute();
  const view = document.getElementById('view');
  view.innerHTML = route.render();
  if (route.bind) route.bind(view, render);
  renderNav(route);
  document.title = `${route.label} — Kas Rumah`;
  window.scrollTo(0, 0);
}

function boot() {
  const picker = document.getElementById('month-picker');
  renderMonthPicker();
  picker.addEventListener('change', () => {
    setMonth(picker.value);
    render();
  });
  document.getElementById('reset-data').addEventListener('click', () => {
    if (window.confirm('Kembalikan semua data ke contoh awal Keluarga Mahesa? Perubahan Anda akan hilang.')) {
      localStorage.removeItem('kas-rumah-v1');
      location.reload();
    }
  });
  window.addEventListener('hashchange', render);
  render();
}

boot();
