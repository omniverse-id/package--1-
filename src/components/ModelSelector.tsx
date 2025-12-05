'use client';

import React, { useState, useEffect } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { AIModel, APIProvider } from '@/types';
import { cn } from '@/lib/utils';

interface ModelSelectorProps {
  currentModel?: AIModel;
  onModelSelect: (model: AIModel) => void;
  providers: APIProvider[];
  models: Record<string, AIModel[]>;
  onRefreshModels: (providerId: string) => Promise<void>;
  loading?: boolean;
  className?: string;
}

export function ModelSelector({
  currentModel,
  onModelSelect,
  providers,
  models,
  onRefreshModels,
  loading = false,
  className
}: ModelSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<string>('all');

  const getFilteredModels = () => {
    let allModels = providers.flatMap(provider => models[provider.id] || []);
    
    if (selectedProvider !== 'all') {
      allModels = allModels.filter(model => model.provider === selectedProvider);
    }
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      allModels = allModels.filter(model =>
        model.name.toLowerCase().includes(query) ||
        model.description?.toLowerCase().includes(query) ||
        model.provider.toLowerCase().includes(query)
      );
    }
    
    return allModels;
  };

  const groupedModels = getFilteredModels().reduce((groups, model) => {
    const provider = providers.find(p => p.id === model.provider);
    if (!provider) return groups;
    
    if (!groups[provider.id]) {
      groups[provider.id] = {
        provider,
        models: []
      };
    }
    groups[provider.id].models.push(model);
    return groups;
  }, {} as Record<string, { provider: APIProvider; models: AIModel[] }>);

  const handleModelSelect = (model: AIModel) => {
    onModelSelect(model);
  };

  const handleRefresh = async (providerId: string) => {
    await onRefreshModels(providerId);
  };

  const formatModelName = (model: AIModel) => {
    return model.name || model.id;
  };

  const getProviderColor = (providerId: string) => {
    const colors = {
      'openai': 'bg-green-100 text-green-800 border-green-200',
      'openrouter': 'bg-blue-100 text-blue-800 border-blue-200',
      'groq': 'bg-orange-100 text-orange-800 border-orange-200',
      'huggingface': 'bg-purple-100 text-purple-800 border-purple-200'
    };
    return colors[providerId as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-10 px-3 text-left justify-between min-w-[200px]",
            className
          )}
          disabled={loading}
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {currentModel ? (
              <>
                <div className="w-6 h-6 bg-muted rounded flex items-center justify-center text-xs font-medium">
                  {currentModel.provider.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">
                    {formatModelName(currentModel)}
                  </div>
                  {currentModel.provider && (
                    <div className="text-xs text-muted-foreground truncate">
                      {currentModel.provider}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="w-6 h-6 bg-muted rounded flex items-center justify-center text-xs">
                  AI
                </div>
                <span className="text-muted-foreground">Select Model</span>
              </>
            )}
          </div>
        </Button>
      </PopoverTrigger>
      
      <PopoverContent className="w-[480px] p-0" align="start">
        <div className="p-4 border-b">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search models..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Providers</SelectItem>
                  {providers.map(provider => (
                    <SelectItem key={provider.id} value={provider.id}>
                      {provider.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {selectedProvider !== 'all' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRefresh(selectedProvider)}
                  disabled={loading}
                >
                  <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="max-h-[400px] overflow-auto">
          {Object.keys(groupedModels).length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              {searchQuery || selectedProvider !== 'all' 
                ? 'No models found matching your criteria'
                : 'No models available. Please configure API keys first.'
              }
            </div>
          ) : (
            <div className="p-2">
              {Object.entries(groupedModels).map(([providerId, { provider, models: providerModels }]) => (
                <div key={providerId} className="space-y-2">
                  <div className="flex items-center justify-between px-2 py-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-medium">{provider.name}</h4>
                      <Badge variant="outline" className={cn("text-xs", getProviderColor(providerId))}>
                        {providerModels.length} models
                      </Badge>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleRefresh(providerId)}
                      disabled={loading}
                      className="h-6 w-6 p-0"
                    >
                      <RefreshCw className={cn("w-3 h-3", loading && "animate-spin")} />
                    </Button>
                  </div>
                  
                  <div className="space-y-1">
                    {providerModels.map(model => (
                      <div
                        key={model.id}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors",
                          currentModel?.id === model.id && "bg-muted border border-primary/20"
                        )}
                        onClick={() => handleModelSelect(model)}
                      >
                        <div className="w-8 h-8 bg-muted rounded flex items-center justify-center text-xs font-medium flex-shrink-0">
                          {provider.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm">
                            {formatModelName(model)}
                          </div>
                          {model.description && (
                            <div className="text-xs text-muted-foreground truncate mt-1">
                              {model.description}
                            </div>
                          )}
                          {model.context_length && (
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-muted-foreground">
                                Context: {model.context_length.toLocaleString()} tokens
                              </span>
                              {model.pricing && (
                                <span className="text-xs text-muted-foreground">
                                  • ${model.pricing.prompt}/1K tokens
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        {currentModel?.id === model.id && (
                          <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <Separator className="my-2" />
                </div>
              ))}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}