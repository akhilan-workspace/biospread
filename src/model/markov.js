// BioSpread model: a stochastic cellular automaton on a hexagonal lattice.
//
// Every cell is in one of four states. Each tick, all cells update at once
// from the previous grid, so the state of the whole grid is a Markov chain:
// the next grid depends only on the current one.
//
//   EMPTY   -> HEALTHY  with prob 1 - (1 - alpha)^h   (h healthy neighbours: regrowth)
//   HEALTHY -> VIRUS    with prob 1 - (1 - beta)^v    (v infected neighbours: infection)
//   VIRUS   -> EMPTY    with prob gamma               (if any immune-cell neighbour: clearance)
//   VIRUS   -> EMPTY    once older than the lifespan  (the infected cell dies)
//   IMMUNE  -> HEALTHY  with prob omega               (waning protection)
//   WBC     stays WBC   (immune cells are fixed sentinels)
//
// IMMUNE cells are protected host cells (vaccinated, or painted on as a ring
// around an outbreak). They cannot be infected, still count as tissue for
// regrowth, and lose protection at rate omega. Coverage applies both to the
// starting tissue and to every regrown cell, like vaccinating newborns in an
// SIR model with births; protecting only the starting tissue does nothing once
// regrowth has replaced it. With omega > 0 the host side is
// an SIRS-type cycle, so immunity has to be maintained, not just reached.
//
// Each neighbour acts independently, which is why k neighbours give 1 - (1 - p)^k.
// No React here, so the same code drives the app, the parameter sweep and the tests.

import { getNeighbors, generateGrid, GRID_WIDTH } from '../utils/hexUtils.js';

export const CELL_TYPES = { EMPTY: 'EMPTY', HEALTHY: 'HEALTHY', VIRUS: 'VIRUS', WBC: 'WBC', IMMUNE: 'IMMUNE' };
export const GRID_MODES = { ONE_D: '1D', TWO_D: '2D', THREE_D: '3D' };

export const DEFAULT_CONFIG = {
    infectionRate: 0.25, // beta
    regrowthRate: 0.1,   // alpha
    wbcKillRate: 0.4,    // gamma
    virusLifespan: 8,    // ticks an infected cell survives
    healthyDensity: 0.2, // starting share of healthy cells
    wbcDensity: 0.05,    // starting share of immune cells
    vaccineCoverage: 0,  // share of host cells protected at the start
    waningRate: 0,       // omega: chance per step that protection is lost
};

// Small, fast, seedable PRNG (mulberry32), so a run can be repeated exactly.
export function makeRng(seed = Date.now()) {
    let a = seed >>> 0;
    return function rng() {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function cellKey(q, r, z, mode) {
    return mode === GRID_MODES.THREE_D ? `${q},${r},${z}` : `${q},${r}`;
}

// Probability that at least one of k neighbours, each succeeding with p, succeeds.
export function atLeastOne(p, k) {
    return k > 0 ? 1 - Math.pow(1 - p, k) : 0;
}

export function createGrid({ mode = GRID_MODES.TWO_D, layers = 1, config = DEFAULT_CONFIG,
                             rng = Math.random, randomize = true, seedOutbreak = true } = {}) {
    const grid = {};
    const depth = mode === GRID_MODES.THREE_D ? Math.max(1, Math.floor(layers)) : 1;
    const base = mode === GRID_MODES.ONE_D
        ? Array.from({ length: GRID_WIDTH }, (_, q) => ({ q, r: 0 }))
        : generateGrid();

    for (let z = 0; z < depth; z++) {
        for (const { q, r } of base) {
            let type = CELL_TYPES.EMPTY;
            if (randomize) {
                const u = rng();
                if (u < config.wbcDensity) type = CELL_TYPES.WBC;
                else if (u < config.wbcDensity + config.healthyDensity) type = CELL_TYPES.HEALTHY;
                // extra draw only when vaccinating, so unvaccinated runs replay exactly
                if (type === CELL_TYPES.HEALTHY && (config.vaccineCoverage || 0) > 0
                    && rng() < config.vaccineCoverage) type = CELL_TYPES.IMMUNE;
            }
            const key = cellKey(q, r, z, mode);
            grid[key] = { key, q, r, z, type, age: 0 };
        }
    }

    if (randomize && seedOutbreak) {
        // a small outbreak in the middle layer
        const cq = mode === GRID_MODES.ONE_D ? Math.floor(GRID_WIDTH / 2) : 3;
        const cr = mode === GRID_MODES.ONE_D ? 0 : 7;
        const cz = Math.floor((depth - 1) / 2);
        for (const { q, r } of [{ q: cq, r: cr }, ...getNeighbors(cq, cr)]) {
            if (mode === GRID_MODES.ONE_D && r !== 0) continue;
            const cell = grid[cellKey(q, r, cz, mode)];
            if (cell) { cell.type = CELL_TYPES.VIRUS; cell.age = 0; }
        }
    }
    return grid;
}

// Neighbours: six in the hex plane, two along the line in 1D, plus the cell
// directly above and below in 3D, so infection can travel between layers.
export function neighbourCells(grid, cell, mode) {
    let coords = getNeighbors(cell.q, cell.r);
    if (mode === GRID_MODES.ONE_D) coords = coords.filter(n => n.r === cell.r);
    const out = coords.map(n => grid[cellKey(n.q, n.r, cell.z, mode)]);
    if (mode === GRID_MODES.THREE_D) {
        out.push(grid[cellKey(cell.q, cell.r, cell.z - 1, mode)]);
        out.push(grid[cellKey(cell.q, cell.r, cell.z + 1, mode)]);
    }
    return out.filter(Boolean);
}

// One synchronous Markov step. Returns a new grid; the input is not changed.
export function step(grid, config, mode = GRID_MODES.TWO_D, rng = Math.random) {
    const next = {};
    for (const key in grid) {
        const cell = grid[key];
        const nb = neighbourCells(grid, cell, mode);
        let type = cell.type;
        let age = cell.age + 1;

        if (cell.type === CELL_TYPES.VIRUS) {
            if (cell.age >= config.virusLifespan) {
                type = CELL_TYPES.EMPTY;
            } else if (nb.some(n => n.type === CELL_TYPES.WBC) && rng() < config.wbcKillRate) {
                type = CELL_TYPES.EMPTY;
            }
        } else if (cell.type === CELL_TYPES.HEALTHY) {
            const v = nb.filter(n => n.type === CELL_TYPES.VIRUS).length;
            if (rng() < atLeastOne(config.infectionRate, v)) type = CELL_TYPES.VIRUS;
        } else if (cell.type === CELL_TYPES.IMMUNE) {
            if ((config.waningRate || 0) > 0 && rng() < config.waningRate) type = CELL_TYPES.HEALTHY;
        } else if (cell.type === CELL_TYPES.EMPTY) {
            const h = nb.filter(n => n.type === CELL_TYPES.HEALTHY || n.type === CELL_TYPES.IMMUNE).length;
            if (rng() < atLeastOne(config.regrowthRate, h)) {
                type = CELL_TYPES.HEALTHY;
                // new cells are protected with the same coverage (vaccinating "births")
                if ((config.vaccineCoverage || 0) > 0 && rng() < config.vaccineCoverage) type = CELL_TYPES.IMMUNE;
            }
        }

        if (type !== cell.type) age = 0;
        next[key] = (type === cell.type && age === cell.age) ? cell : { ...cell, type, age };
    }
    return next;
}

export function census(grid) {
    const counts = { EMPTY: 0, HEALTHY: 0, VIRUS: 0, WBC: 0, IMMUNE: 0 };
    for (const key in grid) counts[grid[key].type]++;
    const total = Object.keys(grid).length || 1;
    const pct = n => Math.round((n / total) * 100);
    return {
        total,
        counts,
        healthy: pct(counts.HEALTHY),
        infected: pct(counts.VIRUS),
        wbc: pct(counts.WBC),
        empty: pct(counts.EMPTY),
        immune: pct(counts.IMMUNE),
    };
}

// Run headless until the virus dies out or maxTicks is reached.
export function runToEnd({ config = DEFAULT_CONFIG, mode = GRID_MODES.TWO_D, layers = 1,
                           seed = 1, maxTicks = 300 } = {}) {
    const rng = makeRng(seed);
    let grid = createGrid({ mode, layers, config, rng });
    let peak = 0;
    let tick = 0;
    const start = census(grid).counts;
    let infectedEver = start.VIRUS;
    for (; tick < maxTicks; tick++) {
        const c = census(grid);
        peak = Math.max(peak, c.counts.VIRUS / c.total);
        if (c.counts.VIRUS === 0) break;
        const next = step(grid, config, mode, rng);
        for (const k in next) {
            if (next[k].type === CELL_TYPES.VIRUS && grid[k].type !== CELL_TYPES.VIRUS) infectedEver++;
        }
        grid = next;
    }
    const end = census(grid);
    return {
        ticks: tick,
        extinct: end.counts.VIRUS === 0,
        peakInfected: peak,
        finalInfected: end.counts.VIRUS / end.total,
        finalHealthy: end.counts.HEALTHY / end.total,
        finalImmune: end.counts.IMMUNE / end.total,
        // cumulative infections, as a share of all lattice sites (can exceed 1 with regrowth)
        cumulativeIncidence: infectedEver / end.total,
    };
}

// Herd-immunity threshold: the smallest starting coverage at which the outbreak
// dies out in at least (1 - tolerance) of seeded runs. Coverages are tested in
// order, so pass an increasing list.
export function criticalCoverage({ coverages = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9],
                                   config = DEFAULT_CONFIG, seeds = 20, maxTicks = 300,
                                   tolerance = 0.1, mode = GRID_MODES.TWO_D, layers = 1 } = {}) {
    const curve = coverages.map(coverage => {
        let persisted = 0, incidence = 0;
        for (let s = 1; s <= seeds; s++) {
            const r = runToEnd({ config: { ...config, vaccineCoverage: coverage }, mode, layers, seed: s, maxTicks });
            if (!r.extinct) persisted++;
            incidence += r.cumulativeIncidence;
        }
        return { coverage, persist: persisted / seeds, cumulativeIncidence: incidence / seeds };
    });
    const hit = curve.find(c => c.persist <= tolerance);
    return { curve, threshold: hit ? hit.coverage : null };
}
