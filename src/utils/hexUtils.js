
// Pointy-topped Hexagon Utilities
// Axial Coordinates (q, r)
// s = -q - r

export const HEX_SIZE = 100; // Radius in pixels
export const GRID_WIDTH = 20;
export const GRID_HEIGHT = 20;

export const DIRECTIONS = [
    { q: 1, r: -1 }, { q: 1, r: 0 }, { q: 0, r: 1 },
    { q: -1, r: 1 }, { q: -1, r: 0 }, { q: 0, r: -1 }
];

export function getHexKey(q, r) {
    return `${q},${r}`;
}

export function parseHexKey(key) {
    const [q, r] = key.split(',').map(Number);
    return { q, r };
}

export function getNeighbors(q, r) {
    return DIRECTIONS.map(d => ({ q: q + d.q, r: r + d.r }));
}

// Convert Offset (col, row) to Axial (q, r)
// Using "Odd-r" horizontal layout (shoves odd rows right)
export function offsetToAxial(col, row) {
    var q = col - (row - (row & 1)) / 2;
    var r = row;
    return { q, r };
}

export function axialToPixel(q, r) {
    var x = HEX_SIZE * (Math.sqrt(3) * q + Math.sqrt(3) / 2 * r);
    var y = HEX_SIZE * (3 / 2 * r);
    return { x, y };
}

export function pixelToHex(x, y) {
    var q = (Math.sqrt(3) / 3 * x - 1 / 3 * y) / HEX_SIZE;
    var r = (2 / 3 * y) / HEX_SIZE;
    return hexRound(q, r);
}

function hexRound(q, r) {
    let s = -q - r;
    let rq = Math.round(q);
    let rr = Math.round(r);
    let rs = Math.round(s);

    let q_diff = Math.abs(rq - q);
    let r_diff = Math.abs(rr - r);
    let s_diff = Math.abs(rs - s);

    if (q_diff > r_diff && q_diff > s_diff) {
        rq = -rr - rs;
    } else if (r_diff > s_diff) {
        rr = -rq - rs;
    }
    return { q: rq, r: rr };
}

export function generateGrid() {
    const grid = [];
    for (let r = 0; r < GRID_HEIGHT; r++) {
        for (let c = 0; c < GRID_WIDTH; c++) {
            // Offset to Axial
            // Pointy topped, odd-r offset
            let aq = c - (r - (r & 1)) / 2;
            let ar = r;
            grid.push({ q: aq, r: ar, col: c, row: r }); // Store axial
        }
    }
    return grid;
}
