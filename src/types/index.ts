export type AgentRole =
  | 'orchestrator'
  | 'architect'
  | 'physicist'
  | 'branding'
  | 'visual-artist'
  | 'ui-ux'
  | 'vercel-api'
  | 'tracking'
  | 'security'
  | 'qa';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  agent?: AgentRole;
  timestamp: number;
}

export interface ProductState {
  name: string;
  tagline: string;
  description: string;
  price: string;
  imagePrompt: string;
  imageUrl: string;
  features: string[];
  targetAudience: string;
  ctaText: string;
}

export type ManifestationStep =
  | 'idle'
  | 'generating-image'
  | 'generating-copy'
  | 'building-landing'
  | 'deploying'
  | 'complete'
  | 'error';

export interface DeploymentResult {
  url: string;
  deploymentId: string;
}

export interface AppState {
  messages: ChatMessage[];
  streamingMessage: string;
  currentAgent: AgentRole | null;
  product: ProductState;
  manifestationStep: ManifestationStep;
  deployment: DeploymentResult | null;
  isStreaming: boolean;
  error: string | null;
}

export type AppAction =
  | { type: 'ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'UPDATE_STREAMING_MESSAGE'; payload: string }
  | { type: 'SET_CURRENT_AGENT'; payload: AgentRole | null }
  | { type: 'UPDATE_PRODUCT'; payload: Partial<ProductState> }
  | { type: 'SET_MANIFESTATION_STEP'; payload: ManifestationStep }
  | { type: 'SET_DEPLOYMENT'; payload: DeploymentResult | null }
  | { type: 'SET_STREAMING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };
