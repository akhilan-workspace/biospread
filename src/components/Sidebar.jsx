import React from 'react';
import { Play, Pause, RotateCcw, Shuffle, Monitor, Box, Layers } from 'lucide-react';
import { CELL_TYPES, GRID_MODES } from '../hooks/useSimulation';
import { StatsPanel } from './StatsPanel';
import clsx from 'clsx';

export function Sidebar({
    isPlaying,
    togglePlay,
    reset,
    randomize,
    config,
    setConfig,
    speed,
    setSpeed,
    selectedTool,
    setSelectedTool,
    gridMode,
    setGridMode,
    history,
    view3D,
    setView3D
}) {

    const updateConfig = (key, val) => setConfig(prev => ({ ...prev, [key]: val }));

    return (
        <div className="w-80 h-full glass-panel border-r border-white/10 flex flex-col p-6 overflow-y-auto text-cyan-100 relative z-10 scrollbar-thin">
            <h1 className="text-2xl font-bold mb-1 text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 pb-2">
                BioSpread
            </h1>

            {/* Controls */}
            <div className="grid gap-4 mb-6">
                <button
                    onClick={togglePlay}
                    className={clsx(
                        "flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-all shadow-lg",
                        isPlaying
                            ? "bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30"
                            : "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 hover:bg-cyan-500/30"
                    )}
                >
                    {isPlaying ? <><Pause size={18} /> PAUSE</> : <><Play size={18} /> START</>}
                </button>
                <div className="grid grid-cols-2 gap-2">
                    <button
                        onClick={reset}
                        className="flex items-center justify-center gap-2 py-2 rounded-lg border border-white/20 hover:bg-white/10 transition-colors text-xs"
                    >
                        <RotateCcw size={14} /> CLEAR
                    </button>
                    <button
                        onClick={randomize}
                        className="flex items-center justify-center gap-2 py-2 rounded-lg border border-white/20 hover:bg-white/10 transition-colors text-xs"
                    >
                        <Shuffle size={14} /> RANDOMIZE
                    </button>
                </div>
            </div>

            {/* Grid Topology Mode */}
            <div className="mb-6 p-4 rounded-xl border border-blue-500/30 bg-blue-900/10">
                <h3 className="text-xs font-bold text-blue-400 mb-3 uppercase tracking-wider">Topology View</h3>
                <div className="flex gap-1 bg-black/40 p-1 rounded-lg mb-3">
                    <ModeBtn label="1D" icon={Monitor} active={gridMode === GRID_MODES.ONE_D} onClick={() => setGridMode(GRID_MODES.ONE_D)} />
                    <ModeBtn label="2D" icon={Box} active={gridMode === GRID_MODES.TWO_D} onClick={() => setGridMode(GRID_MODES.TWO_D)} />
                    <ModeBtn label="3D" icon={Layers} active={gridMode === GRID_MODES.THREE_D} onClick={() => setGridMode(GRID_MODES.THREE_D)} />
                </div>

                {gridMode === GRID_MODES.THREE_D && (
                    <div className="pt-3 border-t border-blue-500/30 animate-in fade-in slide-in-from-top-2 duration-300">
                        <Slider
                            label="Layers"
                            value={view3D.numLayers}
                            min={1} max={10} step={1}
                            onChange={v => setView3D(p => ({ ...p, numLayers: v }))}
                            color="cyan"
                            format={v => v}
                        />
                        <Slider
                            label="Layer Gap"
                            value={view3D.layerGap}
                            min={0} max={100} step={5}
                            onChange={v => setView3D(p => ({ ...p, layerGap: v }))}
                            color="cyan"
                            format={v => v + 'px'}
                        />
                        <Slider
                            label="Rotation Speed"
                            value={view3D.rotationSpeed}
                            min={5} max={60} step={1}
                            onChange={v => setView3D(p => ({ ...p, rotationSpeed: v }))}
                            color="cyan"
                            format={v => v + 's'}
                        />
                    </div>
                )}
            </div>

            {/* Stats Panel (New Location) */}
            <div className="mb-6">
                <StatsPanel history={history} config={config} />
            </div>

            {/* Config Sliders */}
            <div className="space-y-6 mb-8">
                <div className="p-4 rounded-xl border border-red-500/30 bg-red-900/10">
                    <h3 className="text-xs font-bold text-red-400 mb-3 uppercase tracking-wider">Viral Dynamics</h3>
                    <Slider
                        label="Infection (β)"
                        value={config.infectionRate}
                        onChange={v => updateConfig('infectionRate', v)}
                        color="red"
                        format={v => Math.round(v * 100) + '%'}
                    />
                    <Slider
                        label="Virus Lifespan"
                        value={config.virusLifespan}
                        min={1} max={50} step={1}
                        onChange={v => updateConfig('virusLifespan', v)}
                        color="red"
                        format={v => v + ' ticks'}
                    />
                </div>

                <div className="p-4 rounded-xl border border-green-500/30 bg-green-900/10">
                    <h3 className="text-xs font-bold text-green-400 mb-3 uppercase tracking-wider">Host Cell Dynamics</h3>
                    <Slider
                        label="Regrowth Rate"
                        value={config.regrowthRate}
                        onChange={v => updateConfig('regrowthRate', v)}
                        color="green"
                        format={v => Math.round(v * 100) + '%'}
                    />
                    <Slider
                        label="Immune Kill %"
                        value={config.wbcKillRate}
                        onChange={v => updateConfig('wbcKillRate', v)}
                        color="yellow"
                        format={v => Math.round(v * 100) + '%'}
                    />
                </div>

                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-900/10">
                    <h3 className="text-xs font-bold text-emerald-400 mb-3 uppercase tracking-wider">Protection</h3>
                    <Slider
                        label="Vaccine coverage"
                        value={config.vaccineCoverage}
                        min={0} max={0.95} step={0.05}
                        onChange={v => updateConfig('vaccineCoverage', v)}
                        color="emerald"
                        format={v => Math.round(v * 100) + '%'}
                    />
                    <Slider
                        label="Waning (ω)"
                        value={config.waningRate}
                        min={0} max={0.1} step={0.005}
                        onChange={v => updateConfig('waningRate', v)}
                        color="emerald"
                        format={v => (v * 100).toFixed(1) + '%/step'}
                    />
                    <p className="text-[9px] leading-snug text-white/40">
                        Coverage protects new cells as they regrow and the starting tissue on the next randomize.
                        Paint protected cells with the green brush to try ring vaccination.
                    </p>
                </div>

                <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-900/10">
                    <h3 className="text-xs font-bold text-cyan-400 mb-3 uppercase tracking-wider">Settings</h3>
                    <Slider
                        label="Tick Speed"
                        value={1000 - speed}
                        min={0} max={950} step={50}
                        onChange={v => setSpeed(1000 - v)}
                        color="cyan"
                        format={v => (1000 - v) + 'ms'}
                    />
                </div>
            </div>

            {/* Brush Tools */}
            <div className="mt-6 pb-6 border-t border-white/10 pt-6">
                <h3 className="text-xs font-bold text-white/50 mb-3 uppercase tracking-wider">Brush Tools</h3>
                <div className="grid grid-cols-5 gap-2">
                    <ToolBtn type={CELL_TYPES.HEALTHY} selected={selectedTool === CELL_TYPES.HEALTHY} onClick={() => setSelectedTool(CELL_TYPES.HEALTHY)} color="bg-cyan-400" />
                    <ToolBtn type={CELL_TYPES.VIRUS} selected={selectedTool === CELL_TYPES.VIRUS} onClick={() => setSelectedTool(CELL_TYPES.VIRUS)} color="bg-red-500" />
                    <ToolBtn type={CELL_TYPES.IMMUNE} selected={selectedTool === CELL_TYPES.IMMUNE} onClick={() => setSelectedTool(CELL_TYPES.IMMUNE)} color="bg-emerald-400" />
                    <ToolBtn type={CELL_TYPES.WBC} selected={selectedTool === CELL_TYPES.WBC} onClick={() => setSelectedTool(CELL_TYPES.WBC)} color="bg-white" />
                    <ToolBtn type={CELL_TYPES.EMPTY} selected={selectedTool === CELL_TYPES.EMPTY} onClick={() => setSelectedTool(CELL_TYPES.EMPTY)} color="bg-gray-800 border border-gray-600" />
                </div>
            </div>
        </div>
    );
}

const SLIDER_COLORS = {
    cyan: { text: 'text-cyan-400', accent: 'accent-cyan-500' },
    red: { text: 'text-red-400', accent: 'accent-red-500' },
    green: { text: 'text-green-400', accent: 'accent-green-500' },
    yellow: { text: 'text-yellow-400', accent: 'accent-yellow-500' },
    emerald: { text: 'text-emerald-400', accent: 'accent-emerald-500' },
};

function Slider({ label, value, min = 0, max = 1, step = 0.01, onChange, color = "cyan", format }) {
    const displayValue = format ? format(value) : value;
    const styles = SLIDER_COLORS[color] || SLIDER_COLORS.cyan;

    return (
        <div className="mb-4 last:mb-0">
            <div className="flex justify-between mb-1">
                <label className="text-xs font-medium opacity-80">{label}</label>
                <span className={`text-[10px] font-bold ${styles.text} bg-white/5 px-2 py-0.5 rounded`}>{displayValue}</span>
            </div>
            <input
                type="range"
                min={min} max={max} step={step}
                value={value}
                onChange={e => onChange(parseFloat(e.target.value))}
                className={`w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer ${styles.accent}`}
            />
        </div>
    );
}

function ToolBtn({ type, selected, onClick, color }) {
    const iconMap = {
        'HEALTHY': '/assets/healthy_cell.png',
        'VIRUS': '/assets/virus_particle.png',
        'WBC': '/assets/defender_cell.png',
        'IMMUNE': null, // protected cell: green dot
        'EMPTY': null // No icon for empty, use the circle
    };

    const icon = iconMap[type];

    return (
        <button
            onClick={onClick}
            title={type === 'IMMUNE' ? 'Protected cell' : type.charAt(0) + type.slice(1).toLowerCase()}
            className={clsx(
                "w-full aspect-square rounded-lg transition-all relative group overflow-hidden",
                selected ? "ring-2 ring-white scale-105" : "hover:scale-110 opacity-70 hover:opacity-100"
            )}
            style={{ backgroundColor: type === 'EMPTY' ? '#1a1a2e' : 'transparent' }}
        >
            {icon ? (
                <img
                    src={icon}
                    alt={type}
                    className="w-full h-full object-contain p-1"
                />
            ) : (
                <div className={clsx("w-6 h-6 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-lg", color)} />
            )}
        </button>
    );
}

function ModeBtn({ label, icon: Icon, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={clsx(
                "flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-bold transition-all",
                active ? "bg-blue-500 text-white shadow-lg" : "text-gray-400 hover:text-white hover:bg-white/5"
            )}
        >
            <Icon size={12} /> {label}
        </button>
    );
}
