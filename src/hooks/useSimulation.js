import { useState, useCallback, useEffect, useRef } from 'react';
import {
    CELL_TYPES, GRID_MODES, DEFAULT_CONFIG, cellKey, createGrid, step, census, makeRng,
} from '../model/markov.js';

export { CELL_TYPES, GRID_MODES };

const HISTORY_LENGTH = 80;

export function useSimulation(viewConfig) {
    const numLayers = viewConfig?.numLayers || 5;

    const [gridMode, setGridMode] = useState(GRID_MODES.TWO_D);
    const [config, setConfig] = useState(DEFAULT_CONFIG);
    const [seed, setSeed] = useState(42);
    const rngRef = useRef(makeRng(42));

    const build = (mode, randomize = true) =>
        createGrid({ mode, layers: numLayers, config, rng: rngRef.current, randomize });

    const [gridState, setGridState] = useState(() => build(GRID_MODES.TWO_D, false));
    const [turn, setTurn] = useState(0);
    const [history, setHistory] = useState([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(200);

    const restart = useCallback((newSeed = seed) => {
        rngRef.current = makeRng(newSeed);
        setGridState(build(gridMode, true));
        setTurn(0);
        setHistory([]);
        setIsPlaying(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gridMode, numLayers, seed, config.healthyDensity, config.wbcDensity]);

    // A new topology or layer count starts a fresh run.
    useEffect(() => { restart(); }, [gridMode, numLayers]); // eslint-disable-line react-hooks/exhaustive-deps

    const reset = useCallback(() => restart(seed), [restart, seed]);
    const randomize = useCallback(() => {
        const s = Math.floor(Math.random() * 1e6);
        setSeed(s);
        restart(s);
    }, [restart]);

    const tick = useCallback(() => {
        setGridState(current => step(current, config, gridMode, rngRef.current));
        setTurn(t => t + 1);
    }, [config, gridMode]);

    // Record the population after every change, tagged with the right turn.
    const stats = { turn, ...census(gridState) };
    useEffect(() => {
        const c = census(gridState);
        setHistory(prev => [...prev, { turn, healthy: c.healthy, infected: c.infected, wbc: c.wbc, empty: c.empty, immune: c.immune }]
            .slice(-HISTORY_LENGTH));
    }, [gridState]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (!isPlaying) return undefined;
        const id = setInterval(tick, speed);
        return () => clearInterval(id);
    }, [isPlaying, speed, tick]);

    // Stop automatically once the virus has died out.
    useEffect(() => {
        if (isPlaying && turn > 0 && stats.counts.VIRUS === 0) setIsPlaying(false);
    }, [isPlaying, turn, stats.counts.VIRUS]);

    const setCell = (q, r, type, z = 0) => {
        const key = cellKey(q, r, z, gridMode);
        setGridState(prev => (prev[key] ? { ...prev, [key]: { ...prev[key], type, age: 0 } } : prev));
    };

    return {
        gridState, stats, history, isPlaying, setIsPlaying, reset, randomize,
        config, setConfig, speed, setSpeed, gridMode, setGridMode, setCell, seed,
    };
}
