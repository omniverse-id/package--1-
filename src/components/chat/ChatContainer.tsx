'use client';

import React, { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessageComponent } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { AIModel } from '@/types';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface ChatContainerProps {
  messages: any[];
  onSendMessage: (content: string) => void;
  currentModel?: AIModel;
  isLoading?: boolean;
  className?: string;
}

export function ChatContainer({ 
  messages, 
  onSendMessage, 
  currentModel,
  isLoading = false,
  className 
}: ChatContainerProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleRetry = (messageIndex: number) => {
    const message = messages[messageIndex];
    if (message && onSendMessage) {
      // Retry the last user message that led to this assistant message
      const userMessageIndex = messageIndex - 1;
      if (userMessageIndex >= 0) {
        const userMessage = messages[userMessageIndex];
        if (userMessage.role === 'user') {
          onSendMessage(userMessage.content);
        }
      }
    }
  };

  const handleEdit = (messageIndex: number) => {
    const message = messages[messageIndex];
    if (message && onSendMessage) {
      // Edit functionality - could open a dialog to edit the message
      console.log('Edit message:', message.content);
    }
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4">
        <div className="max-w-4xl mx-auto space-y-1">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center space-y-2">
                <div className="text-2xl font-semibold text-muted-foreground">
                  How can I help you today?
                </div>
                <div className="text-sm text-muted-foreground">
                  Start a conversation with {currentModel?.name || 'your AI assistant'}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message, index) => (
                <ChatMessageComponent
                  key={message.id}
                  message={message}
                  isLast={index === messages.length - 1}
                  onRetry={message.role === 'assistant' ? () => handleRetry(index) : undefined}
                  onEdit={message.role === 'user' ? () => handleEdit(index) : undefined}
                />
              ))}
              
              {/* Loading indicator */}
              {isLoading && (
                <div className="flex gap-3 p-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium mb-1">
                      {currentModel?.name || 'AI Assistant'}
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <div className="w-1 h-1 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-1 h-1 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-1 h-1 bg-current rounded-full animate-bounce"></div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input Area */}
      <ChatInput
        onSendMessage={onSendMessage}
        disabled={isLoading}
        placeholder={`Message ${currentModel?.name || 'AI Assistant'}...`}
      />
    </div>
  );
}