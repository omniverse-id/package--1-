'use client';

import React from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ChatParameters } from '@/types';
import { cn } from '@/lib/utils';

interface RightSidebarProps {
  systemPrompt: string;
  parameters: ChatParameters;
  tokenUsage?: { current: number; max: number };
  onSystemPromptChange: (prompt: string) => void;
  onParametersChange: (parameters: ChatParameters) => void;
  className?: string;
}

export function RightSidebar({
  systemPrompt,
  parameters,
  tokenUsage,
  onSystemPromptChange,
  onParametersChange,
  className
}: RightSidebarProps) {
  
  const updateParameter = (key: keyof ChatParameters, value: number) => {
    onParametersChange({
      ...parameters,
      [key]: value
    });
  };

  const formatTokenUsage = () => {
    if (!tokenUsage) return '0';
    return tokenUsage.current.toLocaleString();
  };

  const getTokenLimit = () => {
    return tokenUsage?.max || 1000000;
  };

  return (
    <div className={cn("flex flex-col h-full bg-sidebar border-l", className)}>
      <div className="p-4">
        <h3 className="font-medium mb-4">Parameters</h3>
        
        <Accordion type="single" collapsible defaultValue="system">
          {/* System Instruction */}
          <AccordionItem value="system">
            <AccordionTrigger className="text-sm font-medium">
              SYSTEM INSTRUCTION
            </AccordionTrigger>
            <AccordionContent className="space-y-3">
              <div>
                <Label htmlFor="system-prompt" className="text-xs">
                  Define the AI's persona and behavior
                </Label>
                <Textarea
                  id="system-prompt"
                  value={systemPrompt}
                  onChange={(e) => onSystemPromptChange(e.target.value)}
                  placeholder="You are a helpful assistant."
                  className="mt-2 min-h-[100px] text-sm"
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Character limit: {systemPrompt.length}/2000</span>
                {tokenUsage && (
                  <span className="text-warning">
                    Tokens: {formatTokenUsage()}/{getTokenLimit().toLocaleString()}
                  </span>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Core Parameters */}
          <AccordionItem value="core">
            <AccordionTrigger className="text-sm font-medium">
              CORE PARAMETERS
            </AccordionTrigger>
            <AccordionContent className="space-y-6">
              {/* Temperature */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label htmlFor="temperature" className="text-sm font-medium">
                    Temperature
                  </Label>
                  <span className="text-sm text-muted-foreground">
                    {parameters.temperature?.toFixed(1) || '0.7'}
                  </span>
                </div>
                <Slider
                  id="temperature"
                  min={0}
                  max={2}
                  step={0.1}
                  value={[parameters.temperature || 0.7]}
                  onValueChange={(value) => updateParameter('temperature', value[0])}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Controls randomness. Lower values make output more focused, higher values more creative.
                </p>
              </div>

              {/* Top P */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label htmlFor="top-p" className="text-sm font-medium">
                    Top P
                  </Label>
                  <span className="text-sm text-muted-foreground">
                    {(parameters.top_p || 1).toFixed(1)}
                  </span>
                </div>
                <Slider
                  id="top-p"
                  min={0}
                  max={1}
                  step={0.1}
                  value={[parameters.top_p || 1]}
                  onValueChange={(value) => updateParameter('top_p', value[0])}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Nucleus sampling. Considers only the most likely tokens up to this probability mass.
                </p>
              </div>

              {/* Max Tokens */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label htmlFor="max-tokens" className="text-sm font-medium">
                    Max Tokens
                  </Label>
                  <span className="text-sm text-muted-foreground">
                    {parameters.max_tokens || 2048}
                  </span>
                </div>
                <Slider
                  id="max-tokens"
                  min={64}
                  max={8192}
                  step={64}
                  value={[parameters.max_tokens || 2048]}
                  onValueChange={(value) => updateParameter('max_tokens', value[0])}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Maximum length of the AI's response.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Advanced Parameters */}
          <AccordionItem value="advanced">
            <AccordionTrigger className="text-sm font-medium">
              ADVANCED SETTINGS
            </AccordionTrigger>
            <AccordionContent className="space-y-6">
              {/* Frequency Penalty */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label htmlFor="frequency-penalty" className="text-sm font-medium">
                    Frequency Penalty
                  </Label>
                  <span className="text-sm text-muted-foreground">
                    {(parameters.frequency_penalty || 0).toFixed(1)}
                  </span>
                </div>
                <Slider
                  id="frequency-penalty"
                  min={-2}
                  max={2}
                  step={0.1}
                  value={[parameters.frequency_penalty || 0]}
                  onValueChange={(value) => updateParameter('frequency_penalty', value[0])}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Reduces repetition by penalizing tokens that have appeared frequently.
                </p>
              </div>

              {/* Presence Penalty */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label htmlFor="presence-penalty" className="text-sm font-medium">
                    Presence Penalty
                  </Label>
                  <span className="text-sm text-muted-foreground">
                    {(parameters.presence_penalty || 0).toFixed(1)}
                  </span>
                </div>
                <Slider
                  id="presence-penalty"
                  min={-2}
                  max={2}
                  step={0.1}
                  value={[parameters.presence_penalty || 0]}
                  onValueChange={(value) => updateParameter('presence_penalty', value[0])}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Encourages new topics by penalizing tokens that have been used before.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Features */}
          <AccordionItem value="features">
            <AccordionTrigger className="text-sm font-medium">
              FEATURES
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="thinking-mode" className="text-sm font-medium">
                    Thinking Mode
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Enable chain-of-thought reasoning
                  </p>
                </div>
                <Switch id="thinking-mode" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="stream-responses" className="text-sm font-medium">
                    Stream Responses
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Show responses as they're generated
                  </p>
                </div>
                <Switch id="stream-responses" defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="auto-save" className="text-sm font-medium">
                    Auto-save Conversations
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically save chat history
                  </p>
                </div>
                <Switch id="auto-save" defaultChecked />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Token Usage Display */}
      {tokenUsage && (
        <div className="p-4 border-t">
          <Card>
            <CardContent className="p-3">
              <div className="flex justify-between items-center mb-2">
                <Label className="text-sm font-medium">Token Usage</Label>
                <span className="text-sm text-muted-foreground">
                  {formatTokenUsage()}/{getTokenLimit().toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{
                    width: `${Math.min((tokenUsage.current / tokenUsage.max) * 100, 100)}%`
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}