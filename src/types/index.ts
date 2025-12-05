export interface AIModel {
  id: string;
  name: string;
  provider: string;
  description?: string;
  context_length?: number;
  pricing?: {
    prompt: number;
    completion: number;
  };
}

export interface APIProvider {
  id: string;
  name: string;
  description: string;
  baseUrl: string;
  models: AIModel[];
  requiresApiKey: boolean;
  apiKeyLabel: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  model?: string;
  provider?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
  currentModel?: string;
  currentProvider?: string;
  systemPrompt?: string;
  parameters?: ChatParameters;
}

export interface ChatParameters {
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
}

export interface APIKeyConfig {
  [providerId: string]: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  defaultProvider?: string;
  defaultModel?: string;
  systemPrompt?: string;
  parameters: ChatParameters;
}

export interface APIError {
  message: string;
  type: 'network' | 'authentication' | 'quota' | 'rate_limit' | 'unknown';
  status?: number;
}

export interface StreamingResponse {
  type: 'start' | 'content' | 'end' | 'error';
  content?: string;
  id?: string;
  finish_reason?: 'stop' | 'length' | 'content_filter';
}