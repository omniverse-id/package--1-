import { useState, useCallback, useEffect } from 'react';
import { ChatSession, ChatMessage, ChatParameters, AIModel } from '@/types';
import { apiService } from '@/lib/api';

export function useChat() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load sessions from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('chatSessions');
      if (stored) {
        const parsed = JSON.parse(stored);
        const sessionsWithDates = parsed.map((session: any) => ({
          ...session,
          createdAt: new Date(session.createdAt),
          updatedAt: new Date(session.updatedAt),
          messages: session.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        }));
        setSessions(sessionsWithDates);
        
        // Set the most recent session as current
        if (sessionsWithDates.length > 0) {
          const latest = sessionsWithDates.sort((a: ChatSession, b: ChatSession) => 
            b.updatedAt.getTime() - a.updatedAt.getTime()
          )[0];
          setCurrentSessionId(latest.id);
        }
      }
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  }, []);

  // Save sessions to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('chatSessions', JSON.stringify(sessions));
    } catch (error) {
      console.error('Failed to save sessions:', error);
    }
  }, [sessions]);

  const createNewSession = useCallback((model?: string, provider?: string, systemPrompt?: string) => {
    const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newSession: ChatSession = {
      id: sessionId,
      title: 'New Chat',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      currentModel: model,
      currentProvider: provider,
      systemPrompt: systemPrompt || 'You are a helpful assistant.',
      parameters: {
        temperature: 0.7,
        top_p: 1,
        max_tokens: 2048
      }
    };

    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(sessionId);
    return sessionId;
  }, []);

  const getCurrentSession = useCallback((): ChatSession | null => {
    if (!currentSessionId) return null;
    return sessions.find(s => s.id === currentSessionId) || null;
  }, [sessions, currentSessionId]);

  const updateSessionTitle = useCallback((sessionId: string, title: string) => {
    setSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? { ...session, title, updatedAt: new Date() }
        : session
    ));
  }, []);

  const addMessage = useCallback((sessionId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    };

    setSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? { 
            ...session, 
            messages: [...session.messages, newMessage],
            updatedAt: new Date()
          }
        : session
    ));

    return newMessage;
  }, []);

  const updateMessage = useCallback((sessionId: string, messageId: string, updates: Partial<ChatMessage>) => {
    setSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? {
            ...session,
            messages: session.messages.map(msg => 
              msg.id === messageId ? { ...msg, ...updates } : msg
            ),
            updatedAt: new Date()
          }
        : session
    ));
  }, []);

  const deleteSession = useCallback((sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    if (currentSessionId === sessionId) {
      const remaining = sessions.filter(s => s.id !== sessionId);
      setCurrentSessionId(remaining.length > 0 ? remaining[0].id : null);
    }
  }, [sessions, currentSessionId]);

  const sendMessage = useCallback(async (
    sessionId: string,
    content: string,
    model: AIModel,
    apiKey: string,
    onStream?: (chunk: any) => void
  ) => {
    const session = sessions.find(s => s.id === sessionId);
    if (!session) return;

    setIsLoading(true);
    setError(null);

    try {
      // Add user message
      const userMessage = addMessage(sessionId, {
        role: 'user',
        content,
        model: model.id,
        provider: model.provider
      });

      // Prepare messages for API
      const messagesForAPI = [...session.messages, userMessage].map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Add system prompt if configured
      if (session.systemPrompt && session.messages.length === 0) {
        messagesForAPI.unshift({
          role: 'system',
          content: session.systemPrompt
        });
      }

      // Create assistant message placeholder
      const assistantMessageId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        model: model.id,
        provider: model.provider
      };

      setSessions(prev => prev.map(s => 
        s.id === sessionId 
          ? { 
              ...s, 
              messages: [...s.messages, assistantMessage],
              updatedAt: new Date(),
              currentModel: model.id,
              currentProvider: model.provider
            }
          : s
      ));

      // Send message to API
      if (onStream) {
        // Streaming response
        const response = await apiService.sendMessage(
          model.provider,
          model.id,
          messagesForAPI,
          session.parameters || {},
          apiKey,
          (chunk) => {
            if (chunk.type === 'content') {
              setSessions(prev => prev.map(s => 
                s.id === sessionId 
                  ? {
                      ...s,
                      messages: s.messages.map(msg => 
                        msg.id === assistantMessageId 
                          ? { ...msg, content: msg.content + chunk.content }
                          : msg
                      ),
                      updatedAt: new Date()
                    }
                  : s
              ));
              onStream(chunk);
            } else if (chunk.type === 'end') {
              onStream(chunk);
            }
          }
        );
      } else {
        // Regular response
        const response = await apiService.sendMessage(
          model.provider,
          model.id,
          messagesForAPI,
          session.parameters || {},
          apiKey
        );

        updateMessage(sessionId, assistantMessageId, {
          content: response.content
        });
      }

      // Generate session title from first user message if it's still "New Chat"
      if (session.title === 'New Chat' && content.length > 0) {
        const title = content.length > 50 ? content.substring(0, 50) + '...' : content;
        updateSessionTitle(sessionId, title);
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      
      // Add error message to chat
      addMessage(sessionId, {
        role: 'assistant',
        content: `Error: ${errorMessage}`,
        model: model.id,
        provider: model.provider
      });
    } finally {
      setIsLoading(false);
    }
  }, [sessions, addMessage, updateMessage, updateSessionTitle]);

  const updateSessionParameters = useCallback((sessionId: string, parameters: ChatParameters) => {
    setSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? { ...session, parameters, updatedAt: new Date() }
        : session
    ));
  }, []);

  const updateSystemPrompt = useCallback((sessionId: string, systemPrompt: string) => {
    setSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? { ...session, systemPrompt, updatedAt: new Date() }
        : session
    ));
  }, []);

  return {
    sessions,
    currentSessionId,
    isLoading,
    error,
    getCurrentSession,
    createNewSession,
    setCurrentSessionId,
    updateSessionTitle,
    addMessage,
    updateMessage,
    deleteSession,
    sendMessage,
    updateSessionParameters,
    updateSystemPrompt
  };
}