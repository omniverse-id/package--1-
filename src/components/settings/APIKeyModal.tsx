'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { API_PROVIDERS } from '@/lib/providers';
import { APIKeyConfig } from '@/types';
import { Eye, EyeOff, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';

interface APIKeyModalProps {
  open: boolean;
  onClose: () => void;
  apiKeys: APIKeyConfig;
  onUpdateApiKey: (providerId: string, key: string) => void;
  onFetchModels: (providerId: string) => Promise<any[]>;
  loading?: boolean;
}

export function APIKeyModal({ 
  open, 
  onClose, 
  apiKeys, 
  onUpdateApiKey, 
  onFetchModels,
  loading = false 
}: APIKeyModalProps) {
  const [tempApiKeys, setTempApiKeys] = useState<APIKeyConfig>({});
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [testResults, setTestResults] = useState<Record<string, 'testing' | 'success' | 'error' | null>>({});

  useEffect(() => {
    setTempApiKeys(apiKeys);
  }, [apiKeys]);

  const handleKeyChange = (providerId: string, key: string) => {
    setTempApiKeys(prev => ({
      ...prev,
      [providerId]: key
    }));
  };

  const handleSave = () => {
    Object.entries(tempApiKeys).forEach(([providerId, key]) => {
      onUpdateApiKey(providerId, key);
    });
    onClose();
  };

  const handleTestConnection = async (providerId: string) => {
    const apiKey = tempApiKeys[providerId];
    if (!apiKey) return;

    setTestResults(prev => ({ ...prev, [providerId]: 'testing' }));

    try {
      await onFetchModels(providerId);
      setTestResults(prev => ({ ...prev, [providerId]: 'success' }));
    } catch (error) {
      setTestResults(prev => ({ ...prev, [providerId]: 'error' }));
    }
  };

  const toggleShowKey = (providerId: string) => {
    setShowKeys(prev => ({
      ...prev,
      [providerId]: !prev[providerId]
    }));
  };

  const getStatusIcon = (providerId: string) => {
    const result = testResults[providerId];
    if (result === 'testing') {
      return <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />;
    }
    if (result === 'success') {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
    if (result === 'error') {
      return <AlertCircle className="w-4 h-4 text-red-500" />;
    }
    return null;
  };

  const getStatusText = (providerId: string) => {
    const result = testResults[providerId];
    if (result === 'testing') return 'Testing...';
    if (result === 'success') return 'Connected';
    if (result === 'error') return 'Failed';
    return '';
  };

  const getHelpUrl = (providerId: string) => {
    const urls = {
      'openai': 'https://platform.openai.com/api-keys',
      'openrouter': 'https://openrouter.ai/keys',
      'huggingface': 'https://huggingface.co/settings/tokens',
      'groq': 'https://console.groq.com/keys'
    };
    return urls[providerId as keyof typeof urls];
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>API Configuration</DialogTitle>
          <DialogDescription>
            Configure your API keys for different AI providers. Your keys are stored locally and never sent to our servers.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="keys" className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="keys">API Keys</TabsTrigger>
            <TabsTrigger value="help">Help & Setup</TabsTrigger>
          </TabsList>

          <TabsContent value="keys" className="flex-1 overflow-auto">
            <div className="space-y-4">
              {API_PROVIDERS.map(provider => (
                <Card key={provider.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{provider.name}</CardTitle>
                        <CardDescription>{provider.description}</CardDescription>
                      </div>
                      {provider.requiresApiKey && (
                        <div className="flex items-center gap-2">
                          {getStatusIcon(provider.id)}
                          {getStatusText(provider.id) && (
                            <span className="text-sm text-muted-foreground">
                              {getStatusText(provider.id)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor={`key-${provider.id}`}>
                        {provider.apiKeyLabel}
                      </Label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            id={`key-${provider.id}`}
                            type={showKeys[provider.id] ? "text" : "password"}
                            value={tempApiKeys[provider.id] || ''}
                            onChange={(e) => handleKeyChange(provider.id, e.target.value)}
                            placeholder={`Enter your ${provider.name} API key`}
                            className="pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                            onClick={() => toggleShowKey(provider.id)}
                          >
                            {showKeys[provider.id] ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                        {tempApiKeys[provider.id] && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleTestConnection(provider.id)}
                            disabled={testResults[provider.id] === 'testing'}
                          >
                            Test
                          </Button>
                        )}
                      </div>
                    </div>

                    {!provider.requiresApiKey && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        No API key required
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={loading}>
                Save Configuration
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="help" className="flex-1 overflow-auto">
            <div className="space-y-4">
              <h3 className="font-medium">Getting API Keys</h3>
              <p className="text-sm text-muted-foreground">
                Click on any provider below to get instructions on how to obtain their API key.
              </p>

              {API_PROVIDERS.map(provider => (
                <Card key={provider.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{provider.name}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {provider.description}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                      >
                        <a 
                          href={getHelpUrl(provider.id)} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1"
                        >
                          Get Key
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Security Note</h4>
                <p className="text-sm text-muted-foreground">
                  Your API keys are stored locally in your browser and are never transmitted to our servers. 
                  They are only sent directly to the respective AI provider when making requests.
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}