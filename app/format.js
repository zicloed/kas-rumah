// Format angka, tanggal, dan persen untuk tampilan berbahasa Indonesia.

/** Rp 1.234.500 — tanpa desimal, pemisah ribuan titik. */
export function rupiah(amount) {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '-' : '';
  const digits = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${digits}`;
}

/** Rp 1,2 jt — bentuk singkat untuk sumbu grafik. */
export function rupiahShort(amount) {
  const n = Number(amount) || 0;
  if (Math.abs(n) >= 1000000) return `Rp ${(n / 1000000).toFixed(1).replace('.', ',')} jt`;
  if (Math.abs(n) >= 1000) return `Rp ${Math.round(n / 1000)} rb`;
  return rupiah(n);
}

/** 29 Nov 2026. */
export function shortDate(month, day) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const [y, m] = month.split('-').map(Number);
  return `${day} ${months[m - 1]} ${y}`;
}

/** 12,5% — koma sebagai pemisah desimal. */
export function percent(value, digits = 1) {
  return `${(Number(value) || 0).toFixed(digits).replace('.', ',')}%`;
}

/** Bilangan dengan pemisah ribuan titik, tanpa Rp. */
export function plainNumber(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
