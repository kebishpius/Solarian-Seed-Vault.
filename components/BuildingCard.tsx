import React from 'react';
import { Building, GameState } from '../types';
import { Hammer, Lock } from 'lucide-react';
import { Tooltip } from './Tooltip';

interface Props {
  building: Building;
  gameState: GameState;
  onBuild: (buildingId: string) => void;
}

export const BuildingCard: React.FC<Props> = ({ building, gameState, onBuild }) => {
  if (!building.unlocked) {
    return (
      <Tooltip content="Encrypted Schematic. Gather more resources to decode blueprint." direction="top" className="h-full">
        <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-lg flex items-center justify-center gap-2 text-slate-600 h-full opacity-60 cursor-help">
          <Lock size={16} />
          <span className="text-sm uppercase tracking-widest">Unknown Schematic</span>
        </div>
      </Tooltip>
    );
  }

  const canAfford = building.cost.every(c => (gameState.resources[c.resource] || 0) >= c.amount);

  return (
    <div className="bg-slate-800 border border-slate-600 p-4 rounded-lg flex flex-col justify-between hover:border-cyan-500/50 transition-colors group relative overflow-hidden">
      <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
        <Hammer size={64} />
      </div>
      
      <div>
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-cyan-100 text-lg">{building.name}</h3>
          <span className="bg-slate-900 text-cyan-400 text-xs px-2 py-1 rounded font-mono">
            Owned: {building.count}
          </span>
        </div>
        <p className="text-xs text-slate-400 mb-4 min-h-[2.5em]">{building.description}</p>
        
        <div className="space-y-1 mb-4">
          {building.cost.map((c, idx) => {
            const current = gameState.resources[c.resource] || 0;
            const hasEnough = current >= c.amount;
            return (
              <div key={idx} className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">{c.resource}</span>
                <span className={hasEnough ? 'text-green-400' : 'text-red-400'}>
                  {c.amount}
                </span>
              </div>
            );
          })}
        </div>
        
        <div className="text-xs text-slate-500 mb-4 font-mono border-t border-slate-700 pt-2">
           {building.powerConsumption < 0 
             ? <span className='text-yellow-400'>Generates {-building.powerConsumption} Power</span>
             : <span className='text-orange-400'>Consumes {building.powerConsumption} Power</span>
           }
        </div>
      </div>

      <Tooltip 
        content={canAfford ? "Construct this building. Resources will be deducted immediately." : "Insufficient resources to construct."}
        direction="top"
        className="w-full"
      >
        <button
          type="button"
          onClick={() => onBuild(building.id)}
          disabled={!canAfford}
          className={`w-full py-2 rounded text-sm font-bold uppercase tracking-wider transition-all ${
            canAfford 
              ? 'bg-cyan-700 hover:bg-cyan-600 text-white shadow-lg shadow-cyan-900/20 active:scale-95' 
              : 'bg-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          Construct
        </button>
      </Tooltip>
    </div>
  );
};