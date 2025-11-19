import React from 'react';
import { BookOpen, Hammer, ShieldAlert, Zap, Activity, Terminal, Database, LayoutDashboard } from 'lucide-react';

interface Props {
  onStart: () => void;
}

export const IntroModal: React.FC<Props> = ({ onStart }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 animate-in fade-in duration-500">
      <div className="bg-slate-900 border border-cyan-900/50 rounded-xl max-w-4xl w-full shadow-2xl shadow-cyan-900/20 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-slate-900 to-slate-800 relative overflow-hidden shrink-0">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Activity size={100} />
          </div>
          <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 tracking-tight font-orbitron relative z-10">
            MISSION BRIEFING
          </h2>
          <p className="text-red-400 font-mono text-sm mt-2 flex items-center gap-2 relative z-10">
            <ShieldAlert size={14} />
            CRITICAL ALERT: ARBOR AETERNA HULL COMPROMISED
          </p>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-8 text-slate-300 leading-relaxed custom-scrollbar">
          
          <section>
            <h3 className="text-xl font-bold text-cyan-100 mb-3 font-orbitron border-l-4 border-cyan-500 pl-3">
              The Mission
            </h3>
            <p className="text-lg mb-2">
              You are the sole survivor of the <strong>Arbor Aeterna</strong>, a generational starship carrying Earth's last genetic library. 
              A catastrophic failure has caused the ship to crash-land on a hostile, procedurally generated alien world.
            </p>
            <p>
              Your directive is absolute: <strong>Survive, Scavenge, and Rebuild.</strong> You must establish an automated industrial complex to construct the <strong>Solarian Seed Vault</strong> and preserve humanity's genetic heritage before the planet's hazards consume what remains.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-bold text-cyan-100 mb-4 font-orbitron border-l-4 border-cyan-500 pl-3">
              Interface Guide
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
                    <div className="text-cyan-400 font-bold flex items-center gap-2 mb-2 text-sm uppercase tracking-wider">
                        <Database size={16} /> Resource Cards (Left)
                    </div>
                    <p className="text-xs text-slate-400">
                        Displays your current stockpiles and <strong>Production Rates</strong> per second. 
                        <span className="text-green-400 block mt-1">Positive: Gaining</span>
                        <span className="text-red-400 block">Negative: Losing</span>
                    </p>
                </div>
                <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
                    <div className="text-cyan-400 font-bold flex items-center gap-2 mb-2 text-sm uppercase tracking-wider">
                        <LayoutDashboard size={16} /> Building Cards (Center)
                    </div>
                    <p className="text-xs text-slate-400">
                        The Fabrication Deck. Construct buildings here. Advanced schematics (like Smelters and Assemblers) <strong>unlock automatically</strong> as you gather the required raw materials.
                    </p>
                </div>
                <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
                    <div className="text-cyan-400 font-bold flex items-center gap-2 mb-2 text-sm uppercase tracking-wider">
                        <Terminal size={16} /> Log Console (Right)
                    </div>
                    <p className="text-xs text-slate-400">
                        Displays system alerts, narrative events, and planetary scan results. Use the <strong>Salvage Drone</strong> button below it to manually gather initial Scrap.
                    </p>
                </div>
            </div>
          </section>

          <section>
             <h3 className="text-xl font-bold text-cyan-100 mb-4 font-orbitron border-l-4 border-cyan-500 pl-3">
              Survival Protocols
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="bg-slate-800/50 p-4 rounded border border-slate-700 hover:border-yellow-500/30 transition-colors">
                  <h4 className="text-yellow-400 font-bold flex items-center gap-2 mb-2 text-sm uppercase tracking-wider">
                    <Zap size={16} /> Power Grid Management
                  </h4>
                  <p className="text-sm text-slate-400">
                    Every machine consumes Energy. If consumption exceeds production, your grid efficiency drops, slowing down all factories. Prioritize <strong>Solar Arrays</strong> early.
                  </p>
               </div>

                <div className="bg-slate-800/50 p-4 rounded border border-slate-700 hover:border-green-500/30 transition-colors">
                  <h4 className="text-green-400 font-bold flex items-center gap-2 mb-2 text-sm uppercase tracking-wider">
                    <Hammer size={16} /> Automation & Progression
                  </h4>
                  <p className="text-sm text-slate-400">
                    Manual scavenging is slow. Build <strong>Auto-Drills</strong> to mine Ore, then <strong>Smelters</strong> to refine Ingots. This industrial chain is the only way to build the Seed Vault.
                  </p>
               </div>
            </div>
          </section>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-900 flex justify-between items-center shrink-0">
          <span className="text-xs text-slate-500 font-mono">A.I.D.A SYSTEM: ONLINE</span>
          <button 
            onClick={onStart}
            className="px-8 py-3 bg-cyan-700 hover:bg-cyan-600 text-white font-bold rounded shadow-lg shadow-cyan-900/20 transition-all uppercase tracking-wider flex items-center gap-2"
          >
            <Activity size={18} /> Initialize Systems
          </button>
        </div>

      </div>
    </div>
  );
};