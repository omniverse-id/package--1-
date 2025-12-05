import { APIProvider } from '@/types';

export const API_PROVIDERS: APIProvider[] = [
  {
    id: 'openrouter',
    name: 'OpenRouter',
    description: 'Access to multiple AI models via OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    requiresApiKey: true,
    apiKeyLabel: 'OpenRouter API Key',
    models: []
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    description: 'Access to Hugging Face models',
    baseUrl: 'https://api-inference.huggingface.co/models',
    requiresApiKey: true,
    apiKeyLabel: 'Hugging Face API Key',
    models: []
  },
  {
    id: 'groq',
    name: 'Groq',
    description: 'Ultra-fast inference with Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    requiresApiKey: true,
    apiKeyLabel: 'Groq API Key',
    models: []
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'OpenAI GPT models',
    baseUrl: 'https://api.openai.com/v1',
    requiresApiKey: true,
    apiKeyLabel: 'OpenAI API Key',
    models: []
  }
];

// Model mappings for different providers
export const MODEL_MAPPINGS = {
  openrouter: [
    {
      id: 'openai/gpt-4',
      name: 'GPT-4',
      provider: 'openrouter',
      description: 'Most capable GPT-4 model',
      context_length: 8192,
      pricing: { prompt: 0.03, completion: 0.06 }
    },
    {
      id: 'openai/gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      provider: 'openrouter',
      description: 'Fast and efficient GPT-3.5',
      context_length: 4096,
      pricing: { prompt: 0.001, completion: 0.002 }
    },
    {
      id: 'anthropic/claude-3-haiku',
      name: 'Claude 3 Haiku',
      provider: 'openrouter',
      description: 'Fastest Claude 3 model',
      context_length: 200000,
      pricing: { prompt: 0.00025, completion: 0.00125 }
    },
    {
      id: 'anthropic/claude-3-sonnet',
      name: 'Claude 3 Sonnet',
      provider: 'openrouter',
      description: 'Balanced Claude 3 model',
      context_length: 200000,
      pricing: { prompt: 0.003, completion: 0.015 }
    },
    {
      id: 'meta-llama/llama-2-70b-chat',
      name: 'Llama 2 70B',
      provider: 'openrouter',
      description: 'Meta Llama 2 70B Chat',
      context_length: 4096,
      pricing: { prompt: 0.0007, completion: 0.0009 }
    },
    {
      id: 'mistralai/mixtral-8x7b-instruct',
      name: 'Mixtral 8x7B',
      provider: 'openrouter',
      description: 'Mistral Mixtral 8x7B Instruct',
      context_length: 32768,
      pricing: { prompt: 0.0007, completion: 0.0007 }
    }
  ],
  huggingface: [
    {
      id: 'microsoft/DialoGPT-large',
      name: 'DialoGPT Large',
      provider: 'huggingface',
      description: 'Microsoft DialoGPT Large',
      context_length: 1024
    },
    {
      id: 'facebook/blenderbot-400M-distill',
      name: 'BlenderBot 400M',
      provider: 'huggingface',
      description: 'Facebook BlenderBot 400M Distill',
      context_length: 128
    },
    {
      id: 'gpt2',
      name: 'GPT-2',
      provider: 'huggingface',
      description: 'OpenAI GPT-2',
      context_length: 1024
    }
  ],
  groq: [
    {
      id: 'llama2-70b-4096',
      name: 'Llama 2 70B',
      provider: 'groq',
      description: 'Meta Llama 2 70B',
      context_length: 4096
    },
    {
      id: 'mixtral-8x7b-32768',
      name: 'Mixtral 8x7B',
      provider: 'groq',
      description: 'Mistral Mixtral 8x7B',
      context_length: 32768
    },
    {
      id: 'gemma-7b-it',
      name: 'Gemma 7B',
      provider: 'groq',
      description: 'Google Gemma 7B Instruct',
      context_length: 8192
    }
  ],
  openai: [
    {
      id: 'gpt-4',
      name: 'GPT-4',
      provider: 'openai',
      description: 'Most capable GPT-4 model',
      context_length: 8192,
      pricing: { prompt: 0.03, completion: 0.06 }
    },
    {
      id: 'gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      provider: 'openai',
      description: 'Fast and efficient GPT-3.5',
      context_length: 4096,
      pricing: { prompt: 0.001, completion: 0.002 }
    }
  ]
};

// Initialize models for each provider
API_PROVIDERS.forEach(provider => {
  const models = MODEL_MAPPINGS[provider.id as keyof typeof MODEL_MAPPINGS];
  if (models) {
    provider.models = models;
  }
});