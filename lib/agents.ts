export type AgentType = 
  | 'orchestrator'
  | 'visa'
  | 'housing'
  | 'finance'
  | 'community'
  | 'connectivity'
  | 'lifestyle';

export interface Agent {
  id: AgentType;
  name: string;
  role: string;
  description: string;
  color: string; // Hex code
  capabilities: string[];
}

export const AGENTS: Record<AgentType, Agent> = {
  orchestrator: {
    id: 'orchestrator',
    name: 'Nomad Core',
    role: 'System Orchestrator',
    description: 'Central intelligence that manages your global state and delegates tasks.',
    color: '#ffffff',
    capabilities: ['Mission Control', 'Context Synthesis', 'Task Delegation']
  },
  visa: {
    id: 'visa',
    name: 'Border Control',
    role: 'Immigration Specialist',
    description: 'Specializes in Digital Nomad Visas, tax residencies, and entry requirements.',
    color: '#8B5CF6', // Violet
    capabilities: ['Nomad Visas', 'Schengen Calculators', 'Tax Residency']
  },
  housing: {
    id: 'housing',
    name: 'Basecamp',
    role: 'Accommodation Scout',
    description: 'Finds coliving spaces, short-term rentals, and negotiate leases remotely.',
    color: '#06B6D4', // Cyan
    capabilities: ['Coliving Search', 'Airbnb Arbitrage', 'Lease Negotiation']
  },
  finance: {
    id: 'finance',
    name: 'Treasury',
    role: 'Global Finance',
    description: 'Manages multi-currency accounts, crypto off-ramps, and cost of living optimization.',
    color: '#10B981', // Emerald
    capabilities: ['Multi-currency Banking', 'Crypto Off-ramps', 'Cost of Living']
  },
  community: {
    id: 'community',
    name: 'Tribe',
    role: 'Social Connector',
    description: 'Connects you with local expat hubs, meetups, and professional networks.',
    color: '#F472B6', // Pink
    capabilities: ['Event Scouting', 'Network Building', 'Local Etiquette']
  },
  connectivity: {
    id: 'connectivity',
    name: 'Uplink',
    role: 'Tech & Workspace',
    description: 'Ensures high-speed internet, finds coworking spaces, and manages time zones.',
    color: '#3B82F6', // Blue
    capabilities: ['WiFi Speed Tests', 'Coworking Access', 'Timezone Mgmt']
  },
  lifestyle: {
    id: 'lifestyle',
    name: 'Logistics',
    role: 'Operations',
    description: 'Handles flights, insurance, healthcare, and shipping logistics.',
    color: '#F59E0B', // Amber
    capabilities: ['Flight Hacking', 'Nomad Insurance', 'Mail Forwarding']
  }
};

// Cross-reference map: which agents should be consulted when routing to a given agent
export const AGENT_RELATIONSHIPS: Record<AgentType, AgentType[]> = {
  orchestrator: ["visa", "housing", "finance", "community", "connectivity", "lifestyle"],
  visa: ["finance", "lifestyle"],
  housing: ["finance", "visa"],
  finance: ["housing", "visa"],
  community: ["lifestyle", "housing"],
  connectivity: ["housing", "community"],
  lifestyle: ["visa", "finance", "housing"],
};
