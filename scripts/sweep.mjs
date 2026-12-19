// Parameter sweep: how infection rate (beta) and immune clearance (gamma) decide
// whether an outbreak burns out or persists. Writes docs/sweep.csv and docs/phase_diagram.svg.
//
//   node scripts/sweep.mjs            (default: 10 seeds per point, 300 ticks)
import { writeFileSync, mkdirSync } from 'node:fs';
import { DEFAULT_CONFIG, runToEnd } from '../src/model/markov.js';

const betas = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6];
const gammas = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
const seeds = Number(process.argv[2] || 10);
const maxTicks = 300;

const rows = [];
for (const beta of betas) {
    for (const gamma of gammas) {
        let persisted = 0, peak = 0, healthy = 0;
        for (let s = 1; s <= seeds; s++) {
            const r = runToEnd({ config: { ...DEFAULT_CONFIG, infectionRate: beta, wbcKillRate: gamma }, seed: s, maxTicks });
            if (!r.extinct) persisted++;
            peak += r.peakInfected;
            healthy += r.finalHealthy;
        }
        rows.push({ beta, gamma, persist: persisted / seeds, peak: peak / seeds, healthy: healthy / seeds });
    }
}

mkdirSync('docs', { recursive: true });
writeFileSync('docs/sweep.csv', 'beta,gamma,p_persist,mean_peak_infected,mean_final_healthy\n' +
    rows.map(r => [r.beta, r.gamma, r.persist.toFixed(2), r.peak.toFixed(3), r.healthy.toFixed(3)].join(',')).join('\n') + '\n');

// Heatmap: colour = share of runs where the virus is still present after maxTicks.
const cell = 46, left = 70, top = 50, w = gammas.length * cell, h = betas.length * cell;
const colour = p => {
    const a = [234, 246, 245], b = [214, 40, 57]; // pale teal -> red
    const c = a.map((x, i) => Math.round(x + (b[i] - x) * p));
    return `rgb(${c.join(',')})`;
};
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${left + w + 150}" height="${top + h + 70}" font-family="Inter, Arial, sans-serif" font-size="12">
<rect width="100%" height="100%" fill="#fff"/>
<text x="${left}" y="24" font-size="15" font-weight="600">Does the outbreak persist? (${seeds} runs per square, ${maxTicks} steps)</text>`;
betas.forEach((beta, i) => {
    const y = top + (betas.length - 1 - i) * cell;
    svg += `<text x="${left - 8}" y="${y + cell / 2 + 4}" text-anchor="end">${beta}</text>`;
    gammas.forEach((gamma, j) => {
        const r = rows.find(x => x.beta === beta && x.gamma === gamma);
        const x = left + j * cell;
        svg += `<rect x="${x}" y="${y}" width="${cell - 2}" height="${cell - 2}" fill="${colour(r.persist)}"/>`;
        svg += `<text x="${x + cell / 2 - 1}" y="${y + cell / 2 + 4}" text-anchor="middle" fill="${r.persist > 0.55 ? '#fff' : '#333'}">${Math.round(r.persist * 100)}</text>`;
    });
});
gammas.forEach((g, j) => { svg += `<text x="${left + j * cell + cell / 2 - 1}" y="${top + h + 16}" text-anchor="middle">${g}</text>`; });
svg += `<text x="${left + w / 2}" y="${top + h + 40}" text-anchor="middle">immune clearance per step (gamma)</text>`;
svg += `<text transform="translate(18 ${top + h / 2}) rotate(-90)" text-anchor="middle">infection rate per neighbour (beta)</text>`;
svg += `<text x="${left + w + 16}" y="${top + 14}">% of runs where</text><text x="${left + w + 16}" y="${top + 30}">the virus survives</text>`;
svg += '</svg>\n';
writeFileSync('docs/phase_diagram.svg', svg);

const show = rows.filter(r => r.gamma === DEFAULT_CONFIG.wbcKillRate);
console.log(`gamma = ${DEFAULT_CONFIG.wbcKillRate}:`);
for (const r of show) console.log(`  beta ${r.beta}: persists in ${Math.round(r.persist * 100)}% of runs, mean peak infected ${(r.peak * 100).toFixed(1)}%`);
console.log('Wrote docs/sweep.csv and docs/phase_diagram.svg');
