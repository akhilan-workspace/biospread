# BioSpread

**A Markov-chain model of viral spread and immune response on a hexagonal lattice.**

BioSpread treats tissue as a grid of hexagonal cells. Each cell is empty, healthy, infected or an immune cell, and every step all cells update together using probabilities that depend only on the current grid, so the whole tissue evolves as a Markov chain. You can watch an outbreak spread in 1D, 2D or a stack of 3D layers, paint cells by hand, and change the rates while it runs.

![Phase diagram](docs/phase_diagram.svg)

## The model

| From | To | Probability per step |
|---|---|---|
| Empty | Healthy | 1 − (1 − α)<sup>h</sup>, with h healthy neighbours (regrowth) |
| Healthy | Infected | 1 − (1 − β)<sup>v</sup>, with v infected neighbours (infection) |
| Infected | Empty | γ, if at least one immune-cell neighbour (clearance) |
| Infected | Empty | certain, once the cell has been infected for L steps |
| Immune cell | Immune cell | always (fixed sentinels) |

Each neighbour acts independently, so k neighbours turn a single-contact rate p into 1 − (1 − p)<sup>k</sup>. A cell has six neighbours in 2D, two in 1D, and eight in 3D: the six in its layer plus the cells directly above and below, so infection can move between layers.

The model lives in [`src/model/markov.js`](src/model/markov.js) with no React code. The same file drives the app, the parameter sweep and the tests, and a seeded random number generator lets any run be repeated exactly.

## What the sweep shows

`npm run sweep` runs the model 10 times at each of 100 combinations of infection rate β and immune clearance γ, for 300 steps each. The heatmap above shows how often the virus is still present at the end.

- **Moderate infection rates persist and fast ones burn out.** With β between 0.1 and 0.2, the virus survives in 90 to 100% of runs at the default clearance (γ = 0.4). From β = 0.35 up, it never does: a fast virus infects its neighbours, kills them and runs out of hosts before regrowth can feed it.
- **Fixed, sparse immune cells barely change the outcome.** With immune cells on 5% of the lattice, raising γ from 0 to 0.9 hardly moves the boundary, because clearance only reaches infected cells next to an immune cell.
- **Peak infection still rises with β**, from about 14% of the lattice at β = 0.05 to about 50% at β = 0.6, even though the fastest outbreaks end soonest.

The full numbers are in [`docs/sweep.csv`](docs/sweep.csv). This is a toy model of tissue, not a calibrated model of any real virus.

## Run it

You need [Node.js](https://nodejs.org/) 18 or later.

```bash
npm install
npm run dev        # app at http://localhost:5173
npm test           # model tests (Node's built-in test runner)
npm run sweep      # parameter sweep -> docs/sweep.csv and docs/phase_diagram.svg
npm run build      # static build in dist/
```

On Windows you can double-click `start.bat`; on macOS or Linux run `./start.sh`.

## In the app

- **Topology:** 1D line, 2D hex grid, or 3D stack of coupled layers.
- **Rates:** sliders for infection β, regrowth α, immune clearance γ, infected-cell lifespan and speed.
- **Brush:** paint healthy, infected, immune or empty cells, then press play.
- **Restart** replays the same random seed; **Randomize** draws a new one.
- **Population chart and transition table** update as the run goes, and the run stops itself when the virus dies out.

## Tests

`tests/markov.test.js` checks the 1 − (1 − p)<sup>k</sup> rule, that measured infection frequency matches it, that the cell count never changes, that immune cells stay put, that infected cells die on schedule, that a seed reproduces a run, that 3D layers are coupled and 1D cells see only two neighbours, and that a step never changes its input.

## Built with

React, Vite, Tailwind CSS and Recharts for the interface. The model itself is plain JavaScript.

Author: Akhilan S K, IIT Madras.
