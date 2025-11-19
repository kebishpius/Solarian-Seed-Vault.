import React, { useState, useEffect, useCallback } from 'react';
import { GameState, ResourceType, INITIAL_BUILDINGS, Building, LogEntry } from './types';
import { ResourceCard } from './components/ResourceCard';
import { BuildingCard } from './components/BuildingCard';
import { LogConsole } from './components/LogConsole';
import { IntroModal } from './components/IntroModal';
import { Tooltip } from './components/Tooltip';
import { generateExplorationEvent } from './services/ai';
import { Zap, Activity, Wind, Menu, ShieldAlert, Radio, HelpCircle } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer
} from 'recharts';

// Initial Game State
const INITIAL_STATE: GameState = {
  resources: {
    [ResourceType.IRON_ORE]: 0,
    [ResourceType.COPPER_ORE]: 0,
    [ResourceType.IRON_INGOT]: 0,
    [ResourceType.COPPER_INGOT]: 0,
    [ResourceType.CIRCUITS]: 0,
    [ResourceType.ENERGY]: 100,
    [ResourceType.BIOMASS]: 0,
    [ResourceType.SEEDS]: 0,
    [ResourceType.SCRAP]: 50, // Starter resources
  },
  buildings: INITIAL_BUILDINGS,
  logs: [
    { id: '1', timestamp: '00:00:00', content: 'System Reboot Sequence Initiated...', type: 'SYSTEM' },
    { id: '2', timestamp: '00:00:01', content: 'CRITICAL FAILURE: Arbor Aeterna Hull Compromised.', type: 'WARNING' },
    { id: '3', timestamp: '00:00:05', content: 'Life Support: Reserve Power Only. O2 Scrubbers: 15% Efficiency.', type: 'WARNING' },
    { id: '4', timestamp: '00:00:10', content: 'Welcome, Survivor. Priority 1: Scavenge scrap to rebuild power grid.', type: 'NARRATIVE' },
  ],
  power: {
    current: 100,
    capacity: 500,
    production: 0,
    consumption: 0,
  },
  vaultProgress: 0,
  playerStatus: {
    health: 85,
    oxygen: 100,
  }
};

const TICK_RATE_MS = 1000;

export default function App() {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [rates, setRates] = useState<Record<ResourceType, number>>({} as any);
  const [powerHistory, setPowerHistory] = useState<{time: string, value: number}[]>([]);
  const [isExploring, setIsExploring] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  // --- Helper: Add Log ---
  const addLog = (content: string, type: LogEntry['type'] = 'SYSTEM') => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setGameState(prev => ({
      ...prev,
      logs: [...prev.logs, { id: Math.random().toString(36).substr(2, 9), timestamp, content, type }]
    }));
  };

  // --- Game Loop ---
  useEffect(() => {
    if (showIntro) return;

    const interval = setInterval(() => {
      setGameState(current => {
        const next = { ...current };
        const newRates: Record<string, number> = {};
        
        // 1. Calculate Power
        let powerProduced = 0;
        let powerConsuming = 0;
        
        next.buildings.forEach(b => {
          if (b.powerConsumption < 0) {
            powerProduced += Math.abs(b.powerConsumption) * b.count;
          } else {
            powerConsuming += b.powerConsumption * b.count;
          }
        });

        const powerDeficit = powerConsuming > (next.power.current + powerProduced);
        const efficiency = powerDeficit ? (next.power.current + powerProduced) / powerConsuming : 1;

        // Update Power State
        let nextPower = next.power.current + powerProduced - (powerConsuming * efficiency);
        if (nextPower > next.power.capacity) nextPower = next.power.capacity;
        if (nextPower < 0) nextPower = 0;
        
        next.power = {
          current: nextPower,
          capacity: 500 + (next.buildings.find(b => b.id === 'solar_panel')?.count || 0) * 50,
          production: powerProduced,
          consumption: powerConsuming
        };

        // 2. Calculate Production / Consumption
        Object.values(ResourceType).forEach(r => newRates[r] = 0);

        next.buildings.forEach(b => {
          if (b.count === 0) return;
          if (b.powerConsumption > 0 && efficiency < 0.1) return; // Powered down

          const productionMultiplier = efficiency; 

          // Check inputs
          let canProduce = true;
          if (b.production.input) {
            const inputNeeded = b.production.input.rate * b.count * productionMultiplier;
            if ((next.resources[b.production.input.resource] || 0) < inputNeeded) {
              canProduce = false;
            } else {
               // Consume Input
               const consumed = inputNeeded;
               next.resources[b.production.input.resource] -= consumed;
               newRates[b.production.input.resource] -= consumed;
            }
          }

          // Produce Output
          if (canProduce) {
            const outputAmount = b.production.rate * b.count * productionMultiplier;
            next.resources[b.production.output] = (next.resources[b.production.output] || 0) + outputAmount;
            newRates[b.production.output] = (newRates[b.production.output] || 0) + outputAmount;
          }
        });

        // 3. Progress Unlocks (Immutable Logic)
        const unlockUpdates: { id: string, name: string }[] = [];
        
        if (next.resources[ResourceType.IRON_ORE] > 10 && !next.buildings.find(b => b.id === 'smelter')?.unlocked) {
          unlockUpdates.push({ id: 'smelter', name: 'Arc Smelter' });
        }
        if (next.resources[ResourceType.IRON_INGOT] > 50 && !next.buildings.find(b => b.id === 'copper_drill')?.unlocked) {
           unlockUpdates.push({ id: 'copper_drill', name: 'Copper Extractor' });
        }
        if (next.resources[ResourceType.COPPER_INGOT] > 20 && !next.buildings.find(b => b.id === 'assembler')?.unlocked) {
            unlockUpdates.push({ id: 'assembler', name: 'Circuit Assembler' });
        }
        if (next.resources[ResourceType.CIRCUITS] > 50 && !next.buildings.find(b => b.id === 'vault_chamber')?.unlocked) {
            unlockUpdates.push({ id: 'vault_chamber', name: 'Stasis Chamber' });
        }

        if (unlockUpdates.length > 0) {
          next.buildings = next.buildings.map(b => {
             const update = unlockUpdates.find(u => u.id === b.id);
             return update ? { ...b, unlocked: true } : b;
          });
          
          const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
          
          unlockUpdates.forEach(u => {
             next.logs = [
               ...next.logs, 
               { 
                 id: Math.random().toString(36).substr(2, 9), 
                 timestamp, 
                 content: `SUCCESS: New schematic unlocked! [${u.name}] is now available for construction.`, 
                 type: 'SUCCESS' 
               }
             ];
          });
        }

        // 4. Update Status
        if (next.power.current <= 0 && Math.random() > 0.95) {
             next.logs = [...next.logs, { id: Math.random().toString(36).substr(2, 9), timestamp: new Date().toLocaleTimeString(), content: "WARNING: Power Grid Failure. Life support systems failing.", type: "WARNING" }];
        }

        setRates(newRates as any);
        return next;
      });

      // Update History Graph
      setPowerHistory(prev => {
        const newHist = [...prev, { time: '', value: gameState.power.current }];
        if (newHist.length > 20) newHist.shift();
        return newHist;
      });

    }, TICK_RATE_MS);

    return () => clearInterval(interval);
  }, [gameState.power.current, showIntro]); 

  // --- Interactions ---
  const handleBuild = useCallback((buildingId: string) => {
    // We need to check the confirmation condition using current state without modifying it first.
    // Since we cannot access `gameState` reliably inside the callback if we want to be pure with `setGameState`,
    // we rely on the dependency `[gameState.buildings]` to keep this callback fresh with latest buildings data for the COST check.
    
    const targetBuilding = gameState.buildings.find(b => b.id === buildingId);
    if (!targetBuilding) return;

    const totalCost = targetBuilding.cost.reduce((sum, c) => sum + c.amount, 0);
    
    // Synchronous confirmation before state update
    if (totalCost > 50) {
        const confirmed = window.confirm(`Constructing ${targetBuilding.name} requires significant resources (${totalCost} total).\n\nProceed?`);
        if (!confirmed) return;
    }

    setGameState(prev => {
      const buildingIndex = prev.buildings.findIndex(b => b.id === buildingId);
      if (buildingIndex === -1) return prev;

      const building = prev.buildings[buildingIndex];
      const canAfford = building.cost.every(c => (prev.resources[c.resource] || 0) >= c.amount);

      const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

      if (!canAfford) {
        return {
          ...prev,
          logs: [...prev.logs, { 
            id: Math.random().toString(36).substr(2, 9), 
            timestamp, 
            content: `Construction failed: Insufficient resources for ${building.name}.`, 
            type: 'WARNING' 
          }]
        };
      }

      const nextResources = { ...prev.resources };
      building.cost.forEach(c => {
        nextResources[c.resource] = (nextResources[c.resource] || 0) - c.amount;
      });

      const nextBuildings = [...prev.buildings];
      nextBuildings[buildingIndex] = {
        ...building,
        count: building.count + 1
      };

      return {
        ...prev,
        resources: nextResources,
        buildings: nextBuildings,
        logs: [...prev.logs, { 
          id: Math.random().toString(36).substr(2, 9), 
          timestamp, 
          content: `Constructed ${building.name}.`, 
          type: 'SUCCESS' 
        }]
      };
    });
  }, [gameState.buildings]); 

  const handleExploration = async () => {
    if (isExploring) return;
    setIsExploring(true);
    addLog("Dispatching salvage drone to Sector 7...", "SYSTEM");

    try {
      const result = await generateExplorationEvent('Twisted Jungle Wreckage', gameState.resources[ResourceType.SCRAP]);
      
      setGameState(prev => ({
        ...prev,
        resources: {
          ...prev.resources,
          [ResourceType.SCRAP]: prev.resources[ResourceType.SCRAP] + (result.scrapAmount || 0)
        },
        playerStatus: {
          ...prev.playerStatus,
          health: Math.max(0, prev.playerStatus.health - (result.hazardDamage || 0))
        }
      }));

      addLog(result.logEntry, 'NARRATIVE');
      addLog(`Salvage Report: +${result.scrapAmount} Scrap.`, 'SUCCESS');
      if (result.hazardDamage > 0) addLog(`Drone damaged: Hull integrity -${result.hazardDamage}%`, 'WARNING');

    } catch (e) {
      addLog("Drone signal lost.", "WARNING");
    } finally {
      setIsExploring(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 flex flex-col gap-6 relative">
      {showIntro && <IntroModal onStart={() => setShowIntro(false)} />}
      
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center border-b border-slate-700 pb-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 tracking-tight">
              SOLARIAN SEED VAULT
            </h1>
            <p className="text-slate-500 text-sm font-mono mt-1 tracking-widest">
              PROJECT: ARBOR AETERNA // STATUS: CRITICAL
            </p>
          </div>
          <Tooltip content="Re-open Mission Briefing" direction="bottom">
            <button 
              onClick={() => setShowIntro(true)}
              className="bg-slate-800/50 hover:bg-cyan-900/50 text-slate-400 hover:text-cyan-200 p-2 rounded-full transition-colors border border-slate-700"
            >
              <HelpCircle size={20} />
            </button>
          </Tooltip>
        </div>

        <div className="flex gap-6 mt-4 md:mt-0">
          <Tooltip content="Physical integrity. Depleted by hazards." direction="bottom">
            <div className="flex items-center gap-2 text-red-400 cursor-help">
              <Activity size={20} />
              <div className="flex flex-col">
                <span className="text-xs uppercase opacity-70">Health</span>
                <span className="font-mono font-bold">{gameState.playerStatus.health}%</span>
              </div>
            </div>
          </Tooltip>

          <Tooltip content="Suit life support reserves." direction="bottom">
            <div className="flex items-center gap-2 text-blue-400 cursor-help">
              <Wind size={20} />
              <div className="flex flex-col">
                 <span className="text-xs uppercase opacity-70">Oxygen</span>
                 <span className="font-mono font-bold">{gameState.playerStatus.oxygen}%</span>
              </div>
            </div>
          </Tooltip>

          <Tooltip content="Main grid power. Keep production higher than consumption." direction="bottom">
            <div className="flex items-center gap-2 text-yellow-400 cursor-help">
              <Zap size={20} />
              <div className="flex flex-col">
                 <span className="text-xs uppercase opacity-70">Power Grid</span>
                 <span className="font-mono font-bold">
                   {Math.floor(gameState.power.current)} / {gameState.power.capacity}
                 </span>
              </div>
            </div>
          </Tooltip>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 grow">
        
        {/* Left Column: Resources & Automation (4 cols) */}
        <section className="lg:col-span-4 flex flex-col gap-4">
           <Tooltip content="Monitor resource stockpiles and current production/consumption rates per second." direction="right">
             <h2 className="text-xl font-bold text-slate-300 flex items-center gap-2 w-max cursor-help">
               <Menu size={20} /> Resources
             </h2>
           </Tooltip>
           <div className="grid grid-cols-1 gap-3">
             <ResourceCard type={ResourceType.SCRAP} amount={gameState.resources[ResourceType.SCRAP]} rate={rates[ResourceType.SCRAP] || 0} />
             <ResourceCard type={ResourceType.ENERGY} amount={gameState.power.current} rate={gameState.power.production - gameState.power.consumption} />
             <ResourceCard type={ResourceType.IRON_ORE} amount={gameState.resources[ResourceType.IRON_ORE]} rate={rates[ResourceType.IRON_ORE] || 0} />
             <ResourceCard type={ResourceType.IRON_INGOT} amount={gameState.resources[ResourceType.IRON_INGOT]} rate={rates[ResourceType.IRON_INGOT] || 0} />
             <ResourceCard type={ResourceType.COPPER_ORE} amount={gameState.resources[ResourceType.COPPER_ORE]} rate={rates[ResourceType.COPPER_ORE] || 0} />
             <ResourceCard type={ResourceType.COPPER_INGOT} amount={gameState.resources[ResourceType.COPPER_INGOT]} rate={rates[ResourceType.COPPER_INGOT] || 0} />
             <ResourceCard type={ResourceType.CIRCUITS} amount={gameState.resources[ResourceType.CIRCUITS]} rate={rates[ResourceType.CIRCUITS] || 0} />
             <ResourceCard type={ResourceType.SEEDS} amount={gameState.resources[ResourceType.SEEDS]} rate={0} />
           </div>

           <Tooltip content="Historical graph of stored energy. If the line hits zero, systems will fail." direction="right" className="w-full">
             <div className="mt-6 bg-slate-800/50 p-4 rounded-lg border border-slate-700 cursor-help">
               <h3 className="text-sm font-bold text-slate-400 mb-2">Power Load Analysis</h3>
               <div className="h-32 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={powerHistory}>
                      <Line type="monotone" dataKey="value" stroke="#facc15" strokeWidth={2} dot={false} />
                      <YAxis domain={[0, 'auto']} hide />
                      <XAxis hide />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#f1f5f9' }} 
                        itemStyle={{ color: '#facc15' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
               </div>
               <div className="flex justify-between text-xs font-mono mt-2 text-slate-500">
                 <span>Prod: {gameState.power.production} kW</span>
                 <span>Load: {gameState.power.consumption} kW</span>
               </div>
             </div>
           </Tooltip>
        </section>

        {/* Middle Column: Construction (5 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <Tooltip content="Construct new buildings here. Unlock more schematics by gathering resources." direction="right">
            <h2 className="text-xl font-bold text-slate-300 flex items-center gap-2 w-max cursor-help">
               <Activity size={20} /> Fabrication
             </h2>
           </Tooltip>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto max-h-[800px] pr-2">
             {gameState.buildings.map(b => (
               <BuildingCard 
                 key={b.id} 
                 building={b} 
                 gameState={gameState} 
                 onBuild={handleBuild} 
               />
             ))}
           </div>
        </section>

        {/* Right Column: Logs & Exploration (3 cols) */}
        <section className="lg:col-span-3 flex flex-col gap-4">
          <Tooltip content="System events, mission logs, and alerts from A.I.D.A." direction="left">
            <h2 className="text-xl font-bold text-slate-300 flex items-center gap-2 w-max cursor-help">
               <Radio size={20} /> Comms & Exploration
             </h2>
           </Tooltip>
           
           <LogConsole logs={gameState.logs} />

           <div className="bg-slate-800 border border-slate-700 p-4 rounded-lg">
             <h3 className="text-lg font-bold text-cyan-100 mb-2">Planetary Scans</h3>
             <p className="text-xs text-slate-400 mb-4">
               Deploy drones to search for wreckage scrap in the surrounding biomes.
             </p>
             <Tooltip 
               content={isExploring ? "Scanner cooldown active." : "Deploy drone to sector. Yields Scrap. Low risk of damage."} 
               direction="top"
             >
              <button
                onClick={handleExploration}
                disabled={isExploring}
                className={`w-full py-4 rounded-md font-bold uppercase tracking-wider border border-cyan-900 transition-all flex items-center justify-center gap-2
                  ${isExploring 
                    ? 'bg-slate-900 text-slate-500' 
                    : 'bg-gradient-to-r from-cyan-900 to-blue-900 hover:from-cyan-800 hover:to-blue-800 text-cyan-100 shadow-lg shadow-cyan-500/10'
                  }`}
              >
                {isExploring ? (
                  <>
                    <span className="animate-spin">⟳</span> Scanning...
                  </>
                ) : (
                  <>
                    <ShieldAlert size={18} /> Initiate Salvage Run
                  </>
                )}
              </button>
             </Tooltip>
           </div>

           <Tooltip content="Mission Progress. Construct 10 Stasis Chambers to complete the Solarian Seed Vault." direction="left">
             <div className="bg-black/50 p-4 rounded-lg border border-slate-800 mt-auto cursor-help">
               <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Vault Status</h4>
               <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                 <div 
                   className="bg-cyan-500 h-full transition-all duration-1000"
                   style={{ width: `${(gameState.buildings.find(b => b.id === 'vault_chamber')?.count || 0) * 10}%` }}
                 />
               </div>
               <p className="text-xs text-right text-cyan-500 mt-1 font-mono">
                 {(gameState.buildings.find(b => b.id === 'vault_chamber')?.count || 0)} / 10 Modules Online
               </p>
             </div>
           </Tooltip>
        </section>

      </main>
    </div>
  );
}