export enum ResourceType {
  IRON_ORE = 'Iron Ore',
  COPPER_ORE = 'Copper Ore',
  IRON_INGOT = 'Iron Ingot',
  COPPER_INGOT = 'Copper Ingot',
  CIRCUITS = 'Circuits',
  ENERGY = 'Energy',
  BIOMASS = 'Biomass',
  SEEDS = 'Viable Seeds',
  SCRAP = 'Wreckage Scrap'
}

export interface BuildingCost {
  resource: ResourceType;
  amount: number;
}

export interface Building {
  id: string;
  name: string;
  description: string;
  cost: BuildingCost[];
  powerConsumption: number; // Negative for producers
  production: {
    output: ResourceType;
    rate: number; // Per tick
    input?: {
      resource: ResourceType;
      rate: number;
    };
  };
  count: number;
  unlocked: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  content: string;
  type: 'SYSTEM' | 'NARRATIVE' | 'WARNING' | 'SUCCESS';
}

export interface GameState {
  resources: Record<ResourceType, number>;
  buildings: Building[];
  logs: LogEntry[];
  power: {
    current: number;
    capacity: number;
    production: number;
    consumption: number;
  };
  vaultProgress: number; // 0 to 100
  playerStatus: {
    health: number;
    oxygen: number;
  };
}

export const INITIAL_BUILDINGS: Building[] = [
  {
    id: 'solar_panel',
    name: 'Solar Array',
    description: 'Basic photovoltaic cells scavenged from the hull.',
    cost: [{ resource: ResourceType.SCRAP, amount: 10 }],
    powerConsumption: -10, // Produces 10
    production: { output: ResourceType.ENERGY, rate: 0 }, // Handled via power system
    count: 1,
    unlocked: true,
  },
  {
    id: 'auto_drill',
    name: 'Auto-Drill',
    description: 'Automated mining rig for extracting surface ores.',
    cost: [{ resource: ResourceType.SCRAP, amount: 25 }, { resource: ResourceType.ENERGY, amount: 0 }],
    powerConsumption: 5,
    production: { output: ResourceType.IRON_ORE, rate: 1 },
    count: 0,
    unlocked: true,
  },
  {
    id: 'smelter',
    name: 'Arc Smelter',
    description: 'High-heat furnace to refine ores into ingots.',
    cost: [{ resource: ResourceType.SCRAP, amount: 50 }, { resource: ResourceType.IRON_ORE, amount: 20 }],
    powerConsumption: 15,
    production: { 
      output: ResourceType.IRON_INGOT, 
      rate: 1, 
      input: { resource: ResourceType.IRON_ORE, rate: 2 } 
    },
    count: 0,
    unlocked: false,
  },
  {
    id: 'copper_drill',
    name: 'Copper Extractor',
    description: 'Specialized drill for copper veins.',
    cost: [{ resource: ResourceType.IRON_INGOT, amount: 20 }, { resource: ResourceType.SCRAP, amount: 30 }],
    powerConsumption: 8,
    production: { output: ResourceType.COPPER_ORE, rate: 1 },
    count: 0,
    unlocked: false,
  },
  {
    id: 'assembler',
    name: 'Circuit Assembler',
    description: 'Precision robotics to manufacture control circuits.',
    cost: [{ resource: ResourceType.IRON_INGOT, amount: 50 }, { resource: ResourceType.COPPER_INGOT, amount: 50 }],
    powerConsumption: 25,
    production: { 
      output: ResourceType.CIRCUITS, 
      rate: 0.5, 
      input: { resource: ResourceType.COPPER_INGOT, rate: 2 } // Simplification for demo
    },
    count: 0,
    unlocked: false,
  },
  {
    id: 'vault_chamber',
    name: 'Stasis Chamber',
    description: 'A module of the Seed Vault. Stores genetic data.',
    cost: [{ resource: ResourceType.CIRCUITS, amount: 100 }, { resource: ResourceType.IRON_INGOT, amount: 200 }],
    powerConsumption: 50,
    production: { output: ResourceType.SEEDS, rate: 0 }, // Progress handled specially
    count: 0,
    unlocked: false,
  }
];