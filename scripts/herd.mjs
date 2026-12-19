// Herd-immunity threshold: how much of the tissue must be protected for an
// outbreak to die out, and how waning protection moves that threshold.
// Writes docs/herd_immunity.csv and docs/herd_immunity.svg.
//
//   node scripts/herd.mjs            (default: 20 seeds per point, 300 ticks)
import { writeFileSync, mkdirSync } from 'node:fs';
import { DEFAULT_CONFIG, criticalCoverage } from '../src/model/markov.js';

const seeds = Number(process.argv[2] || 20);
const coverages = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
const beta = 0.15; // a virus that persists in every unprotected run
const scenarios = [
    { label: 'lasting protection (ω = 0)', waningRate: 0, colour: '#0b7a75' },
    { label: 'waning 1% per step', waningRate: 0.01, colour: '#e09f3e' },
    { label: 'waning 2% per step', waningRate: 0.02, colour: '#d62839' },
];

const results = scenarios.map(sc => ({
    ...sc,
    ...criticalCoverage({ coverages, seeds, config: { ...DEFAULT_CONFIG, infectionRate: beta, waningRate: sc.waningRate } }),
}));

mkdirSync('docs', { recursive: true });
writeFileSync('docs/herd_immunity.csv', 'waning_rate,coverage,p_persist,mean_cumulative_incidence\n' +
    results.flatMap(r => r.curve.map(c => [r.waningRate, c.coverage, c.persist.toFixed(2), c.cumulativeIncidence.toFixed(3)].join(','))).join('\n') + '\n');

const W = 640, H = 380, L = 70, T = 50, PW = 420, PH = 260;
const x = c => L + c * (PW / 0.9);
const y = p => T + PH - p * PH;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Inter, Arial, sans-serif" font-size="12">
<rect width="100%" height="100%" fill="#fff"/>
<text x="${L}" y="26" font-size="15" font-weight="600">Herd-immunity threshold (β = ${beta}, ${seeds} runs per point)</text>
<rect x="${L}" y="${T}" width="${PW}" height="${PH}" fill="none" stroke="#ccc"/>`;
for (const p of [0, 0.25, 0.5, 0.75, 1]) svg += `<line x1="${L}" x2="${L + PW}" y1="${y(p)}" y2="${y(p)}" stroke="#eee"/><text x="${L - 8}" y="${y(p) + 4}" text-anchor="end">${p * 100}%</text>`;
for (const c of [0, 0.2, 0.4, 0.6, 0.8]) svg += `<text x="${x(c)}" y="${T + PH + 18}" text-anchor="middle">${c * 100}%</text>`;
svg += `<text x="${L + PW / 2}" y="${T + PH + 42}" text-anchor="middle">share of tissue protected (vaccine coverage)</text>`;
svg += `<text transform="translate(18 ${T + PH / 2}) rotate(-90)" text-anchor="middle">runs where the virus survives</text>`;
results.forEach((r, i) => {
    svg += `<polyline fill="none" stroke="${r.colour}" stroke-width="2.5" points="${r.curve.map(c => `${x(c.coverage)},${y(c.persist)}`).join(' ')}"/>`;
    r.curve.forEach(c => { svg += `<circle cx="${x(c.coverage)}" cy="${y(c.persist)}" r="3" fill="${r.colour}"/>`; });
    const ly = T + 14 + i * 40;
    svg += `<line x1="${L + PW + 18}" x2="${L + PW + 38}" y1="${ly}" y2="${ly}" stroke="${r.colour}" stroke-width="3"/>`;
    svg += `<text x="${L + PW + 44}" y="${ly + 4}">${r.label}</text>`;
    svg += `<text x="${L + PW + 44}" y="${ly + 20}" fill="#555">threshold ${r.threshold === null ? '> 90%' : Math.round(r.threshold * 100) + '%'}</text>`;
});
svg += '</svg>\n';
writeFileSync('docs/herd_immunity.svg', svg);

for (const r of results) console.log(`${r.label}: threshold ${r.threshold === null ? '> 90%' : Math.round(r.threshold * 100) + '%'}`);
console.log('Wrote docs/herd_immunity.csv and docs/herd_immunity.svg');
