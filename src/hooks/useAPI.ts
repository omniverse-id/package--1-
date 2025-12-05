import { useState, useCallback } from 'react';
import { API_PROVIDERS } from '@/lib/providers';
import { apiService } from '@/lib/api';
import { APIKeyConfig, APIProvider, AIModel } from '@/types';

export function useAPI() {
  const [apiKeys, setApiKeys] = useState<APIKeyConfig>({});
  const [models, setModels] = useState<Record<string, AIModel[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateApiKey = useCallback((providerId: string, key: string) => {
    setApiKeys(prev => ({
      ...prev,
      [providerId]: key
    }));
    
    // Store in localStorage for persistence
    const storedKeys = JSON.parse(localStorage.getItem('apiKeys') || '{}');
    storedKeys[providerId] = key;
    localStorage.setItem('apiKeys', JSON.stringify(storedKeys));
  }, []);

  const loadApiKeys = useCallback(() => {
    try {
      const stored = localStorage.getItem('apiKeys');
      if (stored) {
        setApiKeys(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load API keys:', error);
    }
  }, []);

  const fetchModels = useCallback(async (providerId: string) => {
    const apiKey = apiKeys[providerId];
    if (!apiKey) {
      setError(`API key required for ${providerId}`);
      return [];
    }

    setLoading(true);
    setError(null);

    try {
      const modelList = await apiService.fetchModels(providerId, apiKey);
      setModels(prev => ({
        ...prev,
        [providerId]: modelList
      }));
      return modelList;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch models';
      setError(errorMessage);
      
      // Return fallback models
      const provider = API_PROVIDERS.find(p => p.id === providerId);
      return provider?.models || [];
    } finally {
      setLoading(false);
    }
  }, [apiKeys]);

  const getProvider = useCallback((providerId: string): APIProvider | undefined => {
    return API_PROVIDERS.find(p => p.id === providerId);
  }, []);

  const getModelsForProvider = useCallback((providerId: string): AIModel[] => {
    return models[providerId] || getProvider(providerId)?.models || [];
  }, [models, getProvider]);

  const hasApiKey = useCallback((providerId: string): boolean => {
    return Boolean(apiKeys[providerId]);
  }, [apiKeys]);

  const isConfigured = useCallback((): boolean => {
    return Object.keys(apiKeys).some(key => Boolean(apiKeys[key]));
  }, [apiKeys]);

  return {
    apiKeys,
    models,
    loading,
    error,
    updateApiKey,
    loadApiKeys,
    fetchModels,
    getProvider,
    getModelsForProvider,
    hasApiKey,
    isConfigured
  };
}