import React from 'react';
import { axialToPixel, HEX_SIZE } from '../utils/hexUtils';
import { CELL_TYPES } from '../hooks/useSimulation';

const HEX_PATH = (() => {
    let path = "";
    for (let i = 0; i < 6; i++) {
        const angle_deg = 60 * i + 30;
        const angle_rad = Math.PI / 180 * angle_deg;
        const x = HEX_SIZE * Math.cos(angle_rad);
        const y = HEX_SIZE * Math.sin(angle_rad);
        path += `${i === 0 ? 'M' : 'L'} ${x} ${y} `;
    }
    path += "Z";
    return path;
})();

const ASSETS = {
    [CELL_TYPES.HEALTHY]: '/assets/healthy_cell.png',
    [CELL_TYPES.VIRUS]: '/assets/virus_particle.png',
    [CELL_TYPES.WBC]: '/assets/defender_cell.png',
};

const COLORS = {
    [CELL_TYPES.EMPTY]: 'transparent',
    [CELL_TYPES.HEALTHY]: '#00f2ff',
    [CELL_TYPES.VIRUS]: '#ff0055',
    [CELL_TYPES.WBC]: '#ffffff',
    [CELL_TYPES.IMMUNE]: '#34d399',
};

export const HexCell = React.memo(({ q, r, type, onClick, gridMode }) => {
    const { x, y } = axialToPixel(q, r);
    const is3D = gridMode === '3D';

    const renderCellContent = (offsetY = 0, opacity = 1) => {
        if (type === CELL_TYPES.EMPTY) return null;

        // ALWAYS render the colored circle as a fallback/background glow
        return (
            <g>
                <circle
                    r={HEX_SIZE * 0.5}
                    cy={offsetY}
                    fill={COLORS[type]}
                    opacity={opacity * 0.6}
                    style={{ filter: 'blur(3px)' }}
                />
                {type === CELL_TYPES.IMMUNE && (
                    <circle r={HEX_SIZE * 0.42} cy={offsetY} fill="none" stroke="#34d399"
                            strokeWidth="2" opacity={opacity} />
                )}
                {ASSETS[type] && (
                    <image
                        href={ASSETS[type]}
                        x={-HEX_SIZE * 0.8}
                        y={-HEX_SIZE * 0.8 + offsetY}
                        width={HEX_SIZE * 1.6}
                        height={HEX_SIZE * 1.6}
                        opacity={opacity}
                        style={{ pointerEvents: 'none' }}
                    />
                )}
            </g>
        );
    };

    return (
        <g
            transform={`translate(${x}, ${y})`}
            onClick={onClick}
            className="cursor-pointer hover:opacity-80 transition-opacity duration-200"
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
            {/* Grid Line (Base) */}
            <path
                d={HEX_PATH}
                fill="rgba(18, 18, 36, 0.4)"
                stroke="#00f2ff"
                strokeWidth="1"
                strokeOpacity="0.3"
            />

            {/* 3D Stack Effect */}
            {is3D && type !== CELL_TYPES.EMPTY && (
                <>
                    {/* Fake Depth Layers */}
                    {renderCellContent(4, 0.2)}
                    {renderCellContent(2, 0.5)}
                </>
            )}

            {/* Main Content */}
            {renderCellContent(0, 1)}

        </g>
    );
});
