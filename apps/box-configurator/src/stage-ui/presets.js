const uri = (svg) => 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
const leaf = (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g fill="${c}"><path d="M60 108V52"  stroke="${c}" stroke-width="5" fill="none"/><path d="M60 62C36 62 22 46 22 22c26 0 38 14 38 40z"/><path d="M60 62c24 0 38-16 38-40-26 0-38 14-38 40z"/><path d="M60 92C42 92 32 80 32 62c18 0 28 12 28 30z"/><path d="M60 92c18 0 28-12 28-30-18 0-28 12-28 30z"/></g></svg>`;
const sale = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><polygon fill="#E02F3C" points="60,4 71,18 88,10 92,28 110,30 104,47 118,58 104,69 110,86 92,90 88,108 71,102 60,116 49,102 32,108 28,90 10,86 16,69 2,58 16,47 10,30 28,28 32,10 49,18"/><text x="60" y="68" font-family="Impact,Arial Black,sans-serif" font-size="30" fill="#fff" text-anchor="middle">SALE</text></svg>`;
const qr = (() => {
  let r = ''; const m = (x, y, s) => `<rect x="${x}" y="${y}" width="${s}" height="${s}"/>`;
  const f = (x, y) => m(x, y, 28) .replace('/>', ' fill="#111"/>') + m(x + 5, y + 5, 18).replace('/>', ' fill="#fff"/>') + m(x + 10, y + 10, 8).replace('/>', ' fill="#111"/>');
  r += f(6, 6) + f(86, 6) + f(6, 86);
  for (let i = 0; i < 40; i++) { const x = 6 + ((i * 37) % 17) * 6.5 | 0, y = 6 + ((i * 53) % 17) * 6.5 | 0; if ((x < 40 && y < 40) || (x > 80 && y < 40) || (x < 40 && y > 80)) continue; r += m(x, y, 6).replace('/>', ' fill="#111"/>'); }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="6" fill="#fff"/>${r}</svg>`;
})();
const wheat = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g fill="#8a5a24">${[0,1,2,3,4].map(i => `<ellipse cx="${34 + i * 13}" cy="${70 - (i % 2) * 14}" rx="6" ry="14" transform="rotate(${-20 + i * 10} ${34 + i * 13} 70)"/>`).join('')}</g><g fill="#a06a2c">${[0,1,2,3].map(i => `<ellipse cx="${40 + i * 13}" cy="${40 + (i % 2) * 10}" rx="5" ry="11" transform="rotate(${-15 + i * 10} ${40 + i * 13} 40)"/>`).join('')}</g></svg>`;
const stripes = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#fff"/><g stroke="#555" stroke-width="8">${[-100,-80,-60,-40,-20,0,20,40,60,80,100,120].map(o => `<path d="M${o} 120L${o + 120} 0"/>`).join('')}</g></svg>`;
export const GRAPHIC_PRESETS = [
  { id: 'leaf', label: 'Leaf', src: uri(leaf('#5b3b7a')) },
  { id: 'sale', label: 'Sale', src: uri(sale) },
  { id: 'qr', label: 'QR', src: uri(qr) },
  { id: 'wheat', label: 'Wheat', src: uri(wheat) },
  { id: 'stripes', label: 'Stripes', src: uri(stripes) },
];
