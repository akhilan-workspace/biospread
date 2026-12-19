// Run with: npm test   (uses Node's built-in test runner, no extra packages)
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    CELL_TYPES, GRID_MODES, DEFAULT_CONFIG, atLeastOne, createGrid, step, census,
    makeRng, neighbourCells, runToEnd, cellKey, criticalCoverage,
} from '../src/model/markov.js';

test('k independent neighbours give 1 - (1 - p)^k', () => {
    assert.equal(atLeastOne(0.25, 0), 0);
    assert.equal(atLeastOne(0.25, 1), 0.25);
    assert.ok(Math.abs(atLeastOne(0.25, 2) - 0.4375) < 1e-12);
});

test('infection frequency matches the formula', () => {
    // one healthy cell with exactly two infected neighbours, many trials
    const rng = makeRng(7);
    const cfg = { ...DEFAULT_CONFIG, infectionRate: 0.3, wbcKillRate: 0, virusLifespan: 99 };
    let hits = 0;
    const trials = 8000;
    for (let i = 0; i < trials; i++) {
        const g = createGrid({ mode: GRID_MODES.TWO_D, randomize: false });
        g[cellKey(5, 5, 0, '2D')].type = CELL_TYPES.HEALTHY;
        g[cellKey(6, 5, 0, '2D')].type = CELL_TYPES.VIRUS;
        g[cellKey(4, 5, 0, '2D')].type = CELL_TYPES.VIRUS;
        if (step(g, cfg, GRID_MODES.TWO_D, rng)[cellKey(5, 5, 0, '2D')].type === CELL_TYPES.VIRUS) hits++;
    }
    const expected = atLeastOne(0.3, 2); // 0.51
    assert.ok(Math.abs(hits / trials - expected) < 0.02, `got ${hits / trials}, expected ${expected}`);
});

test('the number of cells never changes', () => {
    const rng = makeRng(3);
    let g = createGrid({ rng });
    const n = Object.keys(g).length;
    for (let i = 0; i < 50; i++) g = step(g, DEFAULT_CONFIG, GRID_MODES.TWO_D, rng);
    assert.equal(census(g).total, n);
});

test('immune cells never change state', () => {
    const rng = makeRng(11);
    let g = createGrid({ rng });
    const wbc = Object.keys(g).filter(k => g[k].type === CELL_TYPES.WBC);
    for (let i = 0; i < 40; i++) g = step(g, DEFAULT_CONFIG, GRID_MODES.TWO_D, rng);
    assert.ok(wbc.every(k => g[k].type === CELL_TYPES.WBC));
});

test('infected cells die after their lifespan', () => {
    const cfg = { ...DEFAULT_CONFIG, wbcKillRate: 0, virusLifespan: 3 };
    let g = createGrid({ randomize: false });
    const k = cellKey(5, 5, 0, '2D');
    g[k].type = CELL_TYPES.VIRUS;
    for (let i = 0; i < 3; i++) g = step(g, cfg);
    assert.equal(g[k].type, CELL_TYPES.VIRUS); // alive for its 3 steps
    g = step(g, cfg);
    assert.equal(g[k].type, CELL_TYPES.EMPTY);
});

test('the same seed gives the same run', () => {
    const a = runToEnd({ seed: 5, maxTicks: 120 });
    const b = runToEnd({ seed: 5, maxTicks: 120 });
    assert.deepEqual(a, b);
});

test('3D layers are coupled through the cells above and below', () => {
    const g = createGrid({ mode: GRID_MODES.THREE_D, layers: 3, randomize: false });
    const mid = g[cellKey(5, 5, 1, '3D')];
    const nb = neighbourCells(g, mid, GRID_MODES.THREE_D);
    assert.equal(nb.length, 8);
    assert.ok(nb.some(c => c.z === 0) && nb.some(c => c.z === 2));
});

test('1D cells only see left and right neighbours', () => {
    const g = createGrid({ mode: GRID_MODES.ONE_D, randomize: false });
    const nb = neighbourCells(g, g[cellKey(5, 0, 0, '1D')], GRID_MODES.ONE_D);
    assert.equal(nb.length, 2);
});

test('step does not modify its input', () => {
    const rng = makeRng(9);
    const g = createGrid({ rng });
    const before = JSON.stringify(g);
    step(g, DEFAULT_CONFIG, GRID_MODES.TWO_D, rng);
    assert.equal(JSON.stringify(g), before);
});

test('protected cells are never infected', () => {
    const rng = makeRng(3);
    const cfg = { ...DEFAULT_CONFIG, infectionRate: 1, waningRate: 0 };
    let g = createGrid({ mode: GRID_MODES.TWO_D, config: cfg, rng, randomize: false });
    g[cellKey(5, 5, 0, '2D')].type = CELL_TYPES.IMMUNE;
    g[cellKey(6, 5, 0, '2D')].type = CELL_TYPES.VIRUS;
    g[cellKey(4, 5, 0, '2D')].type = CELL_TYPES.VIRUS;
    g = step(g, cfg, GRID_MODES.TWO_D, rng);
    assert.equal(g[cellKey(5, 5, 0, '2D')].type, CELL_TYPES.IMMUNE);
});

test('protection wanes at the set rate', () => {
    const rng = makeRng(11);
    const cfg = { ...DEFAULT_CONFIG, waningRate: 0.3 };
    let lost = 0;
    const N = 4000;
    for (let i = 0; i < N; i++) {
        const g = createGrid({ mode: GRID_MODES.ONE_D, config: cfg, rng, randomize: false });
        g[cellKey(3, 0, 0, '1D')].type = CELL_TYPES.IMMUNE;
        if (step(g, cfg, GRID_MODES.ONE_D, rng)[cellKey(3, 0, 0, '1D')].type === CELL_TYPES.HEALTHY) lost++;
    }
    assert.ok(Math.abs(lost / N - 0.3) < 0.03, `waning share ${lost / N}`);
});

test('zero coverage replays the unvaccinated run exactly', () => {
    const a = runToEnd({ seed: 9 });
    const b = runToEnd({ seed: 9, config: { ...DEFAULT_CONFIG, vaccineCoverage: 0, waningRate: 0 } });
    assert.deepEqual(a, b);
});

test('enough coverage stops an outbreak that otherwise persists', () => {
    const config = { ...DEFAULT_CONFIG, infectionRate: 0.15 };
    const { curve } = criticalCoverage({ coverages: [0, 0.5], config, seeds: 5 });
    assert.ok(curve[0].persist > curve[1].persist);
    assert.equal(curve[1].persist, 0);
});
