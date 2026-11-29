// Penyimpanan keadaan: benih dari data.js, perubahan pengguna disimpan di localStorage.
// Semua hitung-hitungan ringkasan bulan tinggal di sini agar setiap tampilan sepakat.

import { CATEGORIES, TRANSACTIONS, BILLS, GOALS, SAVINGS_TARGET, HOUSEHOLD } from './data.js';

const KEY = 'kas-rumah-v1';

function seedTransactions() {
  return TRANSACTIONS.map(([month, day, kind, category, note, amount], i) => ({
    id: `t${i + 1}`,
    month,
    day,
    kind,
    category,
    note,
    amount,
  }));
}

function seedState() {
  return {
    month: HOUSEHOLD.month,
    transactions: seedTransactions(),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    savingsTarget: SAVINGS_TARGET,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh atau diblokir: situs tetap jalan untuk sesi ini.
  }
}

export function resetState() {
  const fresh = seedState();
  state.month = fresh.month;
  state.transactions = fresh.transactions;
  state.bills = fresh.bills;
  state.goals = fresh.goals;
  state.budgets = fresh.budgets;
  state.savingsTarget = fresh.savingsTarget;
  saveState();
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Lain-lain', color: '#94a3b8', budget: 0 };
}

export function monthTransactions(month) {
  return state.transactions
    .filter((t) => t.month === month)
    .sort((a, b) => a.day - b.day || (a.kind === 'in' ? -1 : 1));
}

/** Ringkasan satu bulan: pemasukan, pengeluaran, sisa, dan belanja per kategori. */
export function monthSummary(month) {
  const rows = monthTransactions(month);
  let income = 0;
  let spent = 0;
  const byCategory = {};
  for (const t of rows) {
    if (t.kind === 'in') income += t.amount;
    else {
      spent += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    }
  }
  return { income, spent, remaining: income - spent, byCategory, count: rows.length };
}

/** Anggaran vs realisasi per kategori untuk satu bulan. */
export function budgetRows(month) {
  const { byCategory } = monthSummary(month);
  return CATEGORIES.map((c) => {
    const limit = state.budgets[c.id] ?? c.budget;
    const spent = byCategory[c.id] || 0;
    return { ...c, limit, spent, left: limit - spent, pct: limit > 0 ? spent / limit : 0 };
  });
}

export function totalBudget() {
  return CATEGORIES.reduce((sum, c) => sum + (state.budgets[c.id] ?? c.budget), 0);
}

let nextId = 1000;

export function addTransaction({ month, day, kind, category, note, amount }) {
  const tx = {
    id: `u${Date.now().toString(36)}${nextId++}`,
    month,
    day,
    kind,
    category,
    note: note.trim(),
    amount: Math.max(0, Math.round(Number(amount) || 0)),
  };
  state.transactions.push(tx);
  saveState();
  return tx;
}

export function deleteTransaction(id) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i >= 0) {
    state.transactions.splice(i, 1);
    saveState();
    return true;
  }
  return false;
}

export function setBudget(categoryId, limit) {
  state.budgets[categoryId] = Math.max(0, Math.round(Number(limit) || 0));
  saveState();
}

export function setBillPaid(id, paid) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paid = paid;
  bill.paidDay = paid ? Number(HOUSEHOLD.today.slice(8, 10)) : null;
  saveState();
  return true;
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(Number(amount) || 0)));
  saveState();
  return true;
}

export function setMonth(month) {
  state.month = month;
  saveState();
}
