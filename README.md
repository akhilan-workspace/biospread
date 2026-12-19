# BioSpread

**A spatial stochastic epidemic model: a synchronous Markov-chain cellular automaton for viral spread, innate immune clearance and vaccine-induced immunity on a hexagonal lattice.**

![tests](https://img.shields.io/badge/tests-13%20passing-0b7a75) ![node](https://img.shields.io/badge/node-18%2B-339933) ![react](https://img.shields.io/badge/UI-React%20%2B%20Vite-61dafb)

BioSpread treats tissue as a lattice of hexagonal cells. Each cell is empty, healthy, infected, protected (immune) or an immune sentinel, and every step all cells update together with probabilities that depend only on the current configuration, so the tissue evolves as a discrete-time Markov chain on a finite state space. Outbreaks run in 1D, 2D or coupled 3D layers; you can paint cells by hand, change rates mid-run, vaccinate, and measure the herd-immunity threshold.

![Phase diagram](docs/phase_diagram.svg)

## The model

| From | To | Probability per step |
|---|---|---|
| Empty | Healthy | 1 − (1 − α)<sup>h</sup>, with h healthy neighbours (regrowth) |
| Healthy | Infected | 1 − (1 − β)<sup>v</sup>, with v infected neighbours (infection) |
| Infected | Empty | γ, if at least one immune-cell neighbour (clearance) |
| Infected | Empty | certain, once the cell has been infected for L steps |
| Healthy (regrown) | Protected | c, the vaccine coverage (applied to each new cell) |
| Protected | Healthy | ω per step (waning immunity) |
| Immune cell | Immune cell | always (fixed sentinels) |

Each neighbour acts independently, so k neighbours turn a single-contact rate p into 1 − (1 − p)<sup>k</sup>. A cell has six neighbours in 2D, two in 1D, and eight in 3D: the six in its layer plus the cells directly above and below, so infection can move between layers.

The model lives in [`src/model/markov.js`](src/model/markov.js) with no React code. The same file drives the app, the parameter sweep and the tests, and a seeded random number generator lets any run be repeated exactly.

## Herd immunity and waning protection (new)

Protected cells cannot be infected but still count as tissue for regrowth. Because the tissue keeps regrowing, protecting only the starting cells does nothing for long: the coverage has to apply to every new cell, exactly as vaccinating newborns does in an SIR model with births. With waning rate ω > 0 the host side becomes an SIRS cycle, so immunity has to be maintained, not just reached.

`npm run herd` measures the **critical coverage**, the smallest coverage at which the outbreak dies out in at least 90% of seeded runs, for a virus (β = 0.15) that persists in every unprotected run:

| Protection | Critical coverage |
|---|---|
| lasting (ω = 0) | **15%** |
| wanes 1% per step | **60%** |
| wanes 2% per step | **90%** |

Waning moves the threshold far more than the infection rate does: a protection that fades by 2% per step needs six times the coverage of a lasting one. This mirrors the classic result that the critical coverage p<sub>c</sub> = 1 − 1/R<sub>0</sub> rises sharply once immunity is not permanent.

![Herd-immunity threshold](docs/herd_immunity.svg)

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
npm run herd       # herd-immunity threshold -> docs/herd_immunity.csv and .svg
npm run build      # static build in dist/
```

On Windows you can double-click `start.bat`; on macOS or Linux run `./start.sh`.

## In the app

- **Topology:** 1D line, 2D hex grid, or 3D stack of coupled layers.
- **Rates:** sliders for infection β, regrowth α, immune clearance γ, infected-cell lifespan and speed.
- **Protection:** vaccine coverage and waning-rate sliders; protected cells show as green rings and get their own line on the chart.
- **Brush:** paint healthy, infected, protected, immune or empty cells, then press play. Painting a ring of protected cells around an outbreak tries ring vaccination.
- **Restart** replays the same random seed; **Randomize** draws a new one.
- **Population chart and transition table** update as the run goes, and the run stops itself when the virus dies out.

## Tests

`tests/markov.test.js` checks the 1 − (1 − p)<sup>k</sup> rule, that measured infection frequency matches it, that the cell count never changes, that immune cells stay put, that infected cells die on schedule, that a seed reproduces a run, that 3D layers are coupled and 1D cells see only two neighbours, that a step never changes its input, that protected cells are never infected, that protection wanes at the set rate, that zero coverage replays an unvaccinated run exactly, and that enough coverage ends an outbreak that otherwise persists.

## References

- Anderson, R. M. and May, R. M. (1991). *Infectious Diseases of Humans: Dynamics and Control*. Oxford University Press.
- Keeling, M. J. and Rohani, P. (2008). *Modeling Infectious Diseases in Humans and Animals*. Princeton University Press.
- Wolfram, S. (1983). Statistical mechanics of cellular automata. *Reviews of Modern Physics* 55, 601.

## Built with

React, Vite, Tailwind CSS and Recharts for the interface. The model itself is plain JavaScript.

Author: Akhilan S K, IIT Madras.
