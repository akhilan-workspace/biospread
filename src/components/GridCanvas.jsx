import React from 'react';
import { HexCell } from './HexCell';
import { GRID_WIDTH, GRID_HEIGHT, HEX_SIZE, axialToPixel } from '../utils/hexUtils';
import clsx from 'clsx';

export function GridCanvas({ gridState, onCellClick, gridMode, view3D = { numLayers: 1, layerGap: 0, rotationSpeed: 20 } }) {
    const is3D = gridMode === '3D';
    const is1D = gridMode === '1D';

    // Calculate ViewBox
    const widthPixels = GRID_WIDTH * HEX_SIZE * Math.sqrt(3);
    const heightPixels = is1D ? HEX_SIZE * 4 : GRID_HEIGHT * HEX_SIZE * 1.5; // Dynamic height for 1D
    const PADDING = 60;

    // For 1D, center the content vertically
    const viewBoxY = is1D ? -HEX_SIZE * 2 : -PADDING;
    const viewBox = `${-PADDING} ${viewBoxY} ${widthPixels + PADDING * 2} ${heightPixels + (is1D ? PADDING : PADDING * 2)}`;

    // Helper to render one grid layer
    const renderLayer = (layerIndex = 0) => {
        // Filter cells for this specific layer
        // In 2D/1D mode, all cells have z=0.
        // In 3D mode, cells have z matching layerIndex.
        const layerCells = Object.values(gridState).filter(cell => (cell.z || 0) === layerIndex);

        return (
            <svg
                key={layerIndex}
                viewBox={viewBox}
                className="overflow-visible absolute top-0 left-0 w-full h-full"
                style={{
                    filter: `drop-shadow(0 0 20px rgba(0, 242, 255, ${is3D ? 0.1 : 0.1}))`,
                    maxHeight: is1D ? '500px' : '90vh',
                    maxWidth: '90vw',
                    opacity: is3D ? 1 - (layerIndex * 0.05) : 1, // Slight fade for lower layers
                }}
            >
                {layerCells.map((cell) => (
                    <HexCell
                        key={cell.key}
                        q={cell.q}
                        r={cell.r}
                        type={cell.type}
                        gridMode={gridMode}
                        onClick={() => onCellClick(cell.q, cell.r, layerIndex)}
                    />
                ))}
            </svg>
        );
    };

    return (
        <div className="w-full h-full flex items-center justify-center bg-background overflow-hidden relative perspective-container">
            {/* Background Glow */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-radial from-blue-900/10 to-transparent opacity-50" />

            <div
                className={clsx("transition-transform duration-700 ease-in-out w-full h-full flex items-center justify-center")}
                style={is3D ? {
                    transform: 'perspective(1000px) rotateX(60deg) scale(0.8)', // Increased tilt
                    transformStyle: 'preserve-3d'
                } : {}}
            >
                <div
                    className={clsx(
                        "w-full h-full flex items-center justify-center transition-all relative",
                        is3D && "animate-spin-slow"
                    )}
                    style={{
                        transformStyle: 'preserve-3d',
                        animationDuration: is3D ? `${view3D.rotationSpeed}s` : '0s'
                    }}
                >
                    {is3D ? (
                        // Render Stacks
                        Array.from({ length: view3D.numLayers }).map((_, i) => (
                            <div
                                key={i}
                                className="absolute inset-0 flex items-center justify-center"
                                style={{
                                    transform: `translateZ(${-i * view3D.layerGap}px)`, // Stack downwards
                                    transformStyle: 'preserve-3d'
                                }}
                            >
                                {renderLayer(i)}
                            </div>
                        ))
                    ) : (
                        // Render Single 
                        renderLayer(0)
                    )}
                </div>
            </div>
        </div>
    );
}