import React from 'react';

export function StatsBar({ stats }) {
    return (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 glass-panel px-6 py-3 rounded-full flex gap-8 text-sm font-mono tracking-wider text-cyan-200">
            <span className="text-white font-bold">Time Step: {stats.turn}</span>
            <span className="text-green-400">Healthy Cells: {stats.healthy}%</span>
            <span className="text-red-400">Infected Cells: {stats.infected}%</span>
            <span className="text-emerald-400">Protected: {stats.immune}%</span>
            <span className="text-yellow-400">Empty Space: {stats.empty}%</span>
        </div>
    );
}
