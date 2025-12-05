import { APIProvider, AIModel, ChatMessage, ChatParameters, StreamingResponse } from '@/types';

export class APIService {
  private static instance: APIService;

  private constructor() {}

  static getInstance(): APIService {
    if (!APIService.instance) {
      APIService.instance = new APIService();
    }
    return APIService.instance;
  }

  async fetchModels(providerId: string, apiKey: string): Promise<AIModel[]> {
    try {
      const provider = this.getProvider(providerId);
      if (!provider) throw new Error('Provider not found');

      let url = '';
      let headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      };

      switch (providerId) {
        case 'openrouter':
          url = `${provider.baseUrl}/models`;
          break;
        case 'openai':
          url = `${provider.baseUrl}/models`;
          break;
        case 'groq':
          url = `${provider.baseUrl}/models`;
          break;
        case 'huggingface':
          // For Hugging Face, we'll use a curated list since their models API is complex
          return this.getHuggingFaceModels();
        default:
          throw new Error('Unsupported provider');
      }

      const response = await fetch(url, { headers });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Transform the API response to our model format
      return this.transformModels(providerId, data);
    } catch (error) {
      console.error('Error fetching models:', error);
      // Return fallback models if API fails
      return this.getFallbackModels(providerId);
    }
  }

  async sendMessage(
    providerId: string,
    modelId: string,
    messages: ChatMessage[],
    parameters: ChatParameters = {},
    apiKey: string,
    onStream?: (chunk: StreamingResponse) => void
  ): Promise<ChatMessage> {
    try {
      const provider = this.getProvider(providerId);
      if (!provider) throw new Error('Provider not found');

      const requestBody = this.buildRequestBody(providerId, modelId, messages, parameters);
      const url = `${provider.baseUrl}/chat/completions`;
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      };

      // Add provider-specific headers
      if (providerId === 'openrouter') {
        headers['HTTP-Referer'] = window.location.origin;
        headers['X-Title'] = 'AI Chat App';
      }

      if (onStream && this.supportsStreaming(providerId)) {
        return this.sendStreamingRequest(url, headers, requestBody, onStream);
      } else {
        return this.sendRegularRequest(url, headers, requestBody);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  private getProvider(providerId: string): APIProvider | undefined {
    // This would normally come from your providers configuration
    // For now, return a mock provider
    return {
      id: providerId,
      name: providerId,
      description: '',
      baseUrl: this.getBaseUrl(providerId),
      models: [],
      requiresApiKey: true,
      apiKeyLabel: `${providerId} API Key`
    };
  }

  private getBaseUrl(providerId: string): string {
    const urls = {
      'openrouter': 'https://openrouter.ai/api/v1',
      'openai': 'https://api.openai.com/v1',
      'groq': 'https://api.groq.com/openai/v1',
      'huggingface': 'https://api-inference.huggingface.co/models'
    };
    return urls[providerId as keyof typeof urls] || '';
  }

  private transformModels(providerId: string, data: any): AIModel[] {
    if (data.data && Array.isArray(data.data)) {
      return data.data.map((model: any) => ({
        id: model.id,
        name: model.name || model.id,
        provider: providerId,
        description: model.description || '',
        context_length: model.context_length || 4096,
        pricing: model.pricing || undefined
      }));
    }
    return [];
  }

  private buildRequestBody(
    providerId: string,
    modelId: string,
    messages: ChatMessage[],
    parameters: ChatParameters
  ) {
    const baseBody = {
      model: modelId,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      ...parameters
    };

    // Provider-specific modifications
    switch (providerId) {
      case 'groq':
        // Groq specific handling
        return baseBody;
      case 'openrouter':
        // OpenRouter specific handling
        return baseBody;
      default:
        return baseBody;
    }
  }

  private supportsStreaming(providerId: string): boolean {
    return ['openai', 'groq', 'openrouter'].includes(providerId);
  }

  private async sendStreamingRequest(
    url: string,
    headers: Record<string, string>,
    body: any,
    onStream: (chunk: StreamingResponse) => void
  ): Promise<ChatMessage> {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        ...body,
        stream: true
      })
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || `HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is not readable');
    }

    let assistantMessage: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: '',
      timestamp: new Date()
    };

    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const data = trimmed.slice(6);
            
            if (data === '[DONE]') {
              onStream({ type: 'end' });
              return assistantMessage;
            }

            try {
              const parsed = JSON.parse(data);
              
              if (parsed.choices?.[0]?.delta?.content) {
                const content = parsed.choices[0].delta.content;
                assistantMessage.content += content;
                onStream({ type: 'content', content });
              }

              if (parsed.choices?.[0]?.finish_reason) {
                assistantMessage.content += parsed.choices[0].delta?.content || '';
                onStream({ 
                  type: 'end', 
                  finish_reason: parsed.choices[0].finish_reason 
                });
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    return assistantMessage;
  }

  private async sendRegularRequest(
    url: string,
    headers: Record<string, string>,
    body: any
  ): Promise<ChatMessage> {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const choice = data.choices?.[0];
    
    if (!choice) {
      throw new Error('No response from AI model');
    }

    return {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: choice.message?.content || '',
      timestamp: new Date(),
      model: body.model
    };
  }

  private getHuggingFaceModels(): AIModel[] {
    return [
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
      }
    ];
  }

  private getFallbackModels(providerId: string): AIModel[] {
    const fallbackModels = {
      'openrouter': [
        {
          id: 'openai/gpt-3.5-turbo',
          name: 'GPT-3.5 Turbo',
          provider: 'openrouter',
          description: 'Fast and efficient GPT-3.5',
          context_length: 4096
        }
      ],
      'openai': [
        {
          id: 'gpt-3.5-turbo',
          name: 'GPT-3.5 Turbo',
          provider: 'openai',
          description: 'Fast and efficient GPT-3.5',
          context_length: 4096
        }
      ],
      'groq': [
        {
          id: 'llama2-70b-4096',
          name: 'Llama 2 70B',
          provider: 'groq',
          description: 'Meta Llama 2 70B',
          context_length: 4096
        }
      ]
    };

    return fallbackModels[providerId as keyof typeof fallbackModels] || [];
  }
}

export const apiService = APIService.getInstance();