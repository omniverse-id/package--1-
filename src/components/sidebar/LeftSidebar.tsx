'use client';

import React from 'react';
import { Plus, MessageSquare, Settings, Search, User, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChatSession } from '@/types';
import { cn } from '@/lib/utils';

interface LeftSidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  className?: string;
}

export function LeftSidebar({ 
  sessions, 
  currentSessionId, 
  onNewChat, 
  onSelectSession,
  onDeleteSession,
  className 
}: LeftSidebarProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [user, setUser] = React.useState({ name: 'User', email: 'user@example.com' });

  const filteredSessions = sessions.filter(session =>
    session.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return 'Today';
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const SessionItem = ({ session }: { session: ChatSession }) => {
    const [showDelete, setShowDelete] = React.useState(false);
    const isActive = session.id === currentSessionId;

    return (
      <div
        className={cn(
          'group flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors hover:bg-muted/50',
          isActive && 'bg-muted'
        )}
        onClick={() => onSelectSession(session.id)}
        onMouseEnter={() => setShowDelete(true)}
        onMouseLeave={() => setShowDelete(false)}
      >
        <MessageSquare className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">
            {session.title}
          </div>
          <div className="text-xs text-muted-foreground">
            {formatDate(session.updatedAt)}
            {session.currentModel && (
              <span className="ml-1">• {session.currentModel}</span>
            )}
          </div>
        </div>
        {showDelete && (
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteSession(session.id);
            }}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        )}
      </div>
    );
  };

  // Group sessions by date
  const groupedSessions = filteredSessions.reduce((groups, session) => {
    const dateKey = formatDate(session.updatedAt);
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(session);
    return groups;
  }, {} as Record<string, ChatSession[]>);

  return (
    <div className={cn("flex flex-col h-full bg-sidebar", className)}>
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold">AI Chat</h1>
            <p className="text-xs text-muted-foreground">Powered by Multiple AI Models</p>
          </div>
        </div>
        
        <Button onClick={onNewChat} className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Separator />

      {/* Recent Sessions */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
            RECENTS
          </h3>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4">
          <div className="space-y-6">
            {Object.entries(groupedSessions).map(([dateKey, sessions]) => (
              <div key={dateKey}>
                <h4 className="text-xs font-medium text-muted-foreground mb-2 px-3">
                  {dateKey}
                </h4>
                <div className="space-y-1">
                  {sessions.map(session => (
                    <SessionItem key={session.id} session={session} />
                  ))}
                </div>
              </div>
            ))}
            
            {filteredSessions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                {searchQuery ? 'No conversations found' : 'No conversations yet'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t space-y-3">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="w-full justify-start h-auto p-2">
              <Avatar className="w-6 h-6 mr-2">
                <AvatarImage src="" />
                <AvatarFallback className="text-xs">
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium truncate">{user.name}</div>
                <div className="text-xs text-muted-foreground truncate">{user.email}</div>
              </div>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-2" align="start">
            <div className="space-y-2">
              <Button variant="ghost" className="w-full justify-start">
                <User className="w-4 h-4 mr-2" />
                Profile
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}