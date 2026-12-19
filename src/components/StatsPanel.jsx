import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export function StatsPanel({ history, config }) {
    return (
        <div className="flex flex-col gap-4 w-full text-xs box-border">
            {/* Graph */}
            <div className="w-full h-[120px] relative glass-panel rounded-xl p-2 border border-white/5 shadow-inner bg-black/20">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history}>
                        <XAxis dataKey="turn" hide />
                        <YAxis domain={[0, 100]} hide />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#121224', border: '1px solid #333' }}
                        />
                        <Line type="monotone" dataKey="healthy" stroke="#00f2ff" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="infected" stroke="#ff0055" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="immune" stroke="#34d399" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="wbc" stroke="#ffffff" strokeWidth={1} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
                <div className="absolute top-2 left-2 text-white/30 text-[9px] pointer-events-none">POPULATION</div>
            </div>

            {/* Markov Matrix */}
            <div className="glass-panel p-3 rounded-xl border border-white/5 bg-black/20">
                <h4 className="text-white/30 mb-2 uppercase tracking-widest text-[9px]">Transition probabilities, one neighbour</h4>
                <div className="grid grid-cols-4 gap-y-1 gap-x-0.5 text-center font-mono text-[10px]">
                    {/* Header */}
                    <div className="text-transparent">.</div>
                    <div className="text-gray-600">E</div>
                    <div className="text-cyan-600">H</div>
                    <div className="text-red-600">V</div>

                    {/* Row: Empty */}
                    <div className="text-gray-500 text-left">E</div>
                    <div className="text-gray-700">{(1 - config.regrowthRate).toFixed(2)}</div>
                    <div className="text-cyan-400 font-bold">{config.regrowthRate.toFixed(2)}</div>
                    <div className="text-gray-800">0.00</div>

                    {/* Row: Healthy */}
                    <div className="text-cyan-500 text-left">H</div>
                    <div className="text-gray-800">0.00</div>
                    <div className="text-gray-700">{(1 - config.infectionRate).toFixed(2)}</div>
                    <div className="text-red-400 font-bold">{config.infectionRate.toFixed(2)}</div>

                    {/* Row: Virus */}
                    <div className="text-red-500 text-left">V</div>
                    <div className="text-white font-bold">{config.wbcKillRate.toFixed(2)}*</div>
                    <div className="text-gray-800">0.00</div>
                    <div className="text-gray-700">{(1 - config.wbcKillRate).toFixed(2)}</div>
                </div>
                <p className="mt-2 text-[9px] leading-snug text-white/30">
                    With k neighbours acting independently, a rate p becomes 1 − (1 − p)<sup>k</sup>.
                    * Clearance needs an immune-cell neighbour. Infected cells also die after {config.virusLifespan} steps.
                    Protected cells cannot be infected and revert to healthy with ω = {(config.waningRate * 100).toFixed(1)}% per step.
                </p>
            </div>
        </div>
    );
}
