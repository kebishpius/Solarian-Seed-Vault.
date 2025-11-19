import React from 'react';
import { ResourceType } from '../types';
import { Box, Cpu, Zap, Pickaxe, Sprout, Database, Layers } from 'lucide-react';
import { Tooltip } from './Tooltip';

interface Props {
  type: ResourceType;
  amount: number;
  rate: number;
}

const ICONS: Record<ResourceType, React.ReactNode> = {
  [ResourceType.IRON_ORE]: <Pickaxe className="text-slate-400" />,
  [ResourceType.COPPER_ORE]: <Pickaxe className="text-orange-400" />,
  [ResourceType.IRON_INGOT]: <Box className="text-slate-300" />,
  [ResourceType.COPPER_INGOT]: <Box className="text-orange-500" />,
  [ResourceType.CIRCUITS]: <Cpu className="text-green-400" />,
  [ResourceType.ENERGY]: <Zap className="text-yellow-400" />,
  [ResourceType.BIOMASS]: <Sprout className="text-emerald-600" />,
  [ResourceType.SEEDS]: <Database className="text-cyan-400" />,
  [ResourceType.SCRAP]: <Layers className="text-gray-500" />,
};

const DESCRIPTIONS: Record<ResourceType, string> = {
  [ResourceType.IRON_ORE]: "Raw iron extracted from the crust. Requires smelting.",
  [ResourceType.COPPER_ORE]: "Conductive ore from deep veins. Requires smelting.",
  [ResourceType.IRON_INGOT]: "Refined iron. Basic construction material.",
  [ResourceType.COPPER_INGOT]: "Refined copper. Used for wiring and electronics.",
  [ResourceType.CIRCUITS]: "Advanced microprocessors for complex machinery.",
  [ResourceType.ENERGY]: "Grid power. Essential for running machines.",
  [ResourceType.BIOMASS]: "Organic matter suitable for conversion or growth.",
  [ResourceType.SEEDS]: "Preserved genetic data. The goal of the mission.",
  [ResourceType.SCRAP]: "Salvaged debris from the Arbor Aeterna. Basic material.",
};

export const ResourceCard: React.FC<Props> = ({ type, amount, rate }) => {
  const rateColor = rate > 0 ? 'text-green-500' : rate < 0 ? 'text-red-500' : 'text-gray-500';
  const ratePrefix = rate > 0 ? '+' : '';

  return (
    <Tooltip content={DESCRIPTIONS[type]} direction="right" className="w-full">
      <div className="bg-slate-800/50 border border-slate-700 p-3 rounded-lg flex items-center justify-between shadow-sm backdrop-blur-sm w-full hover:bg-slate-800 transition-colors cursor-help">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-900 rounded-md">
            {ICONS[type] || <Box />}
          </div>
          <div>
            <h4 className="text-sm text-slate-400 font-medium uppercase tracking-wider">{type}</h4>
            <p className="text-xl font-bold font-mono text-slate-100">{Math.floor(amount).toLocaleString()}</p>
          </div>
        </div>
        <div className={`text-xs font-mono ${rateColor}`}>
          {rate !== 0 && `${ratePrefix}${rate.toFixed(1)}/s`}
        </div>
      </div>
    </Tooltip>
  );
};