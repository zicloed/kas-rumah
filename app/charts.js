// Grafik SVG tanpa pustaka: donat belanja per kategori dan batang tren bulanan.
// Semua angka dihitung dari data, bukan gambar statis.

import { rupiahShort } from './format.js';

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
  const [x1, y1] = polar(cx, cy, rOuter, startAngle);
  const [x2, y2] = polar(cx, cy, rOuter, endAngle);
  const [x3, y3] = polar(cx, cy, rInner, endAngle);
  const [x4, y4] = polar(cx, cy, rInner, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Donat belanja: slices = [{label, value, color}].
 * Mengembalikan string SVG lengkap dengan legenda di bawahnya.
 */
export function donutChart(slices, total, centerLabel) {
  const data = slices.filter((s) => s.value > 0);
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 100;
  const rInner = 62;
  if (data.length === 0) {
    return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Belum ada pengeluaran"><circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="#e2e8f0" stroke-width="38"/><text x="${cx}" y="${cy}" text-anchor="middle" class="donut-center">${escapeHtml(centerLabel)}</text></svg>`;
  }
  let angle = 0;
  const paths = data.map((s) => {
    const share = s.value / total;
    const start = angle;
    const end = angle + share * 360;
    angle = end;
    const gap = share >= 0.999 ? 0 : 1.5;
    const d = arcPath(cx, cy, rOuter, rInner, start + gap / 2, end - gap / 2);
    return `<path d="${d}" fill="${s.color}"><title>${escapeHtml(s.label)}: ${rupiahShort(s.value)}</title></path>`;
  });
  const legend = data
    .map(
      (s) => `<li><span class="dot" style="background:${s.color}"></span><span class="legend-name">${escapeHtml(s.label)}</span><span class="legend-value">${rupiahShort(s.value)}</span></li>`,
    )
    .join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Donat belanja per kategori"><g>${paths.join('')}</g><text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-center">${escapeHtml(centerLabel)}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-total">${escapeHtml(rupiahShort(total))}</text></svg><ul class="legend">${legend}</ul></div>`;
}

/**
 * Batang vertikal: bars = [{label, value, color}], satu batang per label.
 * Skala mengikuti nilai terbesar; nilai 0 tetap digambar sebagai garis dasar.
 */
export function barChart(bars, height = 180) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const width = 320;
  const bottom = height - 26;
  const top = 14;
  const slot = width / bars.length;
  const barW = Math.min(46, slot * 0.55);
  const gridLines = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = bottom - (bottom - top) * f;
    return `<line x1="0" y1="${y.toFixed(1)}" x2="${width}" y2="${y.toFixed(1)}" class="grid-line"/><text x="0" y="${(y - 4).toFixed(1)}" class="axis-label">${rupiahShort(max * f)}</text>`;
  });
  const columns = bars
    .map((b, i) => {
      const h = Math.max(2, ((bottom - top) * b.value) / max);
      const x = slot * i + (slot - barW) / 2;
      const y = bottom - h;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${b.color}"><title>${escapeHtml(b.label)}: ${rupiahShort(b.value)}</title></rect><text x="${(slot * i + slot / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis-label">${escapeHtml(b.label)}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="bars" role="img" aria-label="Grafik batang">${gridLines.join('')}<line x1="0" y1="${bottom}" x2="${width}" y2="${bottom}" class="axis-line"/>${columns}</svg>`;
}

/** Bilah kemajuan tipis untuk anggaran dan tabungan. */
export function progressBar(pct, color, label) {
  const clamped = Math.max(0, Math.min(1.5, pct));
  const width = Math.min(100, clamped * 100);
  const over = clamped > 1 ? ' over' : '';
  return `<div class="progress${over}" role="progressbar" aria-valuenow="${Math.round(clamped * 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(label)}"><span style="width:${width.toFixed(1)}%;background:${color}"></span></div>`;
}
