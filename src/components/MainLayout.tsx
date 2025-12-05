'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { LeftSidebar } from '@/components/sidebar/LeftSidebar';
import { RightSidebar } from '@/components/settings/RightSidebar';
import { ChatContainer } from '@/components/chat/ChatContainer';
import { ModelSelector } from '@/components/ModelSelector';
import { APIKeyModal } from '@/components/settings/APIKeyModal';
import { useAPI } from '@/hooks/useAPI';
import { useChat } from '@/hooks/useChat';
import { AIModel, APIProvider } from '@/types';
import { API_PROVIDERS } from '@/lib/providers';
import { 
  Menu, 
  Settings, 
  MessageSquare, 
  Plus,
  X,
  Zap,
  Key
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function MainLayout() {
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  
  const api = useAPI();
  const { isConfigured, loadApiKeys } = api;
  const chat = useChat();

  // Load API keys on mount
  useEffect(() => {
    loadApiKeys();
  }, [loadApiKeys]);

  // Check if API keys are needed
  useEffect(() => {
    if (!isConfigured()) {
      setShowApiKeyModal(true);
    }
  }, [isConfigured]);

  const currentSession = chat.getCurrentSession();
  const currentModel = currentSession ? 
    api.getModelsForProvider(currentSession.currentProvider || '')
      .find(m => m.id === currentSession.currentModel) 
    : undefined;

  const handleNewChat = () => {
    const sessionId = chat.createNewSession(
      currentModel?.id,
      currentModel?.provider
    );
    
    // Select the new session
    chat.setCurrentSessionId(sessionId);
  };

  const handleSendMessage = async (content: string) => {
    if (!currentModel) {
      setShowApiKeyModal(true);
      return;
    }

    const session = chat.getCurrentSession();
    if (!session) {
      const sessionId = chat.createNewSession(
        currentModel.id,
        currentModel.provider
      );
      chat.setCurrentSessionId(sessionId);
    }

    const activeSession = chat.getCurrentSession();
    const sessionId = activeSession?.id!;
    const apiKey = api.apiKeys[currentModel.provider];

    if (!apiKey) {
      setShowApiKeyModal(true);
      return;
    }

    await chat.sendMessage(sessionId, content, currentModel, apiKey);
  };

  const handleModelSelect = (model: AIModel) => {
    const session = chat.getCurrentSession();
    if (session) {
      chat.updateSessionParameters(session.id, {
        ...session.parameters,
        max_tokens: model.context_length ? Math.min(model.context_length, 4096) : 2048
      });
    }
  };

  const handleRefreshModels = async (providerId: string) => {
    await api.fetchModels(providerId);
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Left Sidebar */}
      <div className={cn(
        "border-r bg-sidebar transition-all duration-300 flex-shrink-0",
        !leftSidebarOpen && "-ml-64 w-0 overflow-hidden"
      )}>
        <LeftSidebar
          sessions={chat.sessions}
          currentSessionId={chat.currentSessionId}
          onNewChat={handleNewChat}
          onSelectSession={chat.setCurrentSessionId}
          onDeleteSession={chat.deleteSession}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                <h1 className="font-semibold">
                  {currentSession?.title || 'New Chat'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ModelSelector
                currentModel={currentModel}
                onModelSelect={handleModelSelect}
                providers={API_PROVIDERS}
                models={api.models}
                onRefreshModels={handleRefreshModels}
                loading={api.loading}
              />

              <Separator orientation="vertical" className="h-6" />

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleNewChat}
                  className="hidden sm:flex"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Chat
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
                >
                  <Settings className="w-5 h-5" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowApiKeyModal(true)}
                  title="API Configuration"
                >
                  <Key className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex min-h-0">
          <div className="flex-1 flex flex-col">
            <ChatContainer
              messages={currentSession?.messages || []}
              onSendMessage={handleSendMessage}
              currentModel={currentModel}
              isLoading={chat.isLoading}
            />
          </div>

          {/* Right Sidebar */}
          {rightSidebarOpen && (
            <div className="w-80 border-l flex-shrink-0">
              <RightSidebar
                systemPrompt={currentSession?.systemPrompt || 'You are a helpful assistant.'}
                parameters={currentSession?.parameters || {
                  temperature: 0.7,
                  top_p: 1,
                  max_tokens: 2048
                }}
                onSystemPromptChange={(prompt) => {
                  const session = chat.getCurrentSession();
                  if (session) {
                    chat.updateSystemPrompt(session.id, prompt);
                  }
                }}
                onParametersChange={(parameters) => {
                  const session = chat.getCurrentSession();
                  if (session) {
                    chat.updateSessionParameters(session.id, parameters);
                  }
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* API Key Modal */}
      <APIKeyModal
        open={showApiKeyModal}
        onClose={() => setShowApiKeyModal(false)}
        apiKeys={api.apiKeys}
        onUpdateApiKey={api.updateApiKey}
        onFetchModels={api.fetchModels}
        loading={api.loading}
      />
    </div>
  );
}