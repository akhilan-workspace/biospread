import React, { useState } from 'react';
import { useSimulation, CELL_TYPES } from './hooks/useSimulation';
import { GridCanvas } from './components/GridCanvas';
import { Sidebar } from './components/Sidebar';
import { StatsBar } from './components/StatsBar';

function App() {
    // 3D View Configuration
    const [view3D, setView3D] = useState({
        numLayers: 5,
        layerGap: 20,
        rotationSpeed: 20 // seconds per full rotation
    });

    const sim = useSimulation(view3D);
    const [selectedTool, setSelectedTool] = useState(CELL_TYPES.HEALTHY);

    const handleCellClick = (q, r, z = 0) => {
        sim.setCell(q, r, selectedTool, z);
    };

    return (
        <div className="flex w-full h-screen bg-background overflow-hidden font-sans">
            <Sidebar
                {...sim}
                togglePlay={() => sim.setIsPlaying(!sim.isPlaying)}
                selectedTool={selectedTool}
                setSelectedTool={setSelectedTool}
                view3D={view3D}
                setView3D={setView3D}
            />

            <main className="flex-1 relative flex flex-col">
                {/* Top Stats */}
                <div className="flex-none h-16 relative">
                    <StatsBar stats={sim.stats} />
                </div>

                {/* Main Content Area: Grid + Bottom Panel */}
                <div className="flex-1 flex flex-col relative overflow-hidden">
                    <div className="flex-1 relative z-10">
                        <GridCanvas
                            gridState={sim.gridState}
                            onCellClick={handleCellClick}
                            gridMode={sim.gridMode}
                            view3D={view3D}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}

export default App;
