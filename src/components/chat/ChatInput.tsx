'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Send, Paperclip, Mic, Volume2, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export function ChatInput({ 
  onSendMessage, 
  disabled = false, 
  placeholder = "Type your message here...",
  className 
}: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(() => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
      
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  }, [message, disabled, onSendMessage]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }, [handleSubmit]);

  const handleTextareaChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    const newHeight = Math.min(textarea.scrollHeight, 120); // Max height
    textarea.style.height = `${newHeight}px`;
  }, []);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      // Handle file upload logic here
      console.log('Files selected:', files);
      // You can implement file upload to your backend or cloud storage
    }
  }, []);

  const handleVoiceRecord = useCallback(() => {
    if (!isRecording) {
      // Start recording
      setIsRecording(true);
      // Implement voice recording logic here
      console.log('Starting voice recording...');
    } else {
      // Stop recording
      setIsRecording(false);
      // Implement voice recording logic here
      console.log('Stopping voice recording...');
    }
  }, [isRecording]);

  const handleTextToSpeech = useCallback(() => {
    if (!isPlaying) {
      setIsPlaying(true);
      // Implement text-to-speech logic here
      console.log('Playing text-to-speech...');
      
      // Simulate playback duration
      setTimeout(() => {
        setIsPlaying(false);
      }, 3000);
    }
  }, [isPlaying]);

  const triggerFileUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className={cn(
      'border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60',
      className
    )}>
      <div className="mx-auto max-w-4xl p-4">
        <div className="relative flex items-end gap-2">
          {/* Attachment Button */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-10 w-10 flex-shrink-0"
                disabled={disabled}
              >
                <Paperclip className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4">
              <div className="space-y-3">
                <h4 className="font-medium">Upload File</h4>
                <div className="space-y-2">
                  <Label htmlFor="file-upload">Choose file</Label>
                  <Input
                    id="file-upload"
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".pdf,.txt,.md,.doc,.docx,.png,.jpg,.jpeg,.gif"
                    className="cursor-pointer"
                  />
                </div>
                <div className="text-xs text-muted-foreground">
                  Supported formats: PDF, TXT, MD, DOC, DOCX, PNG, JPG, JPEG, GIF
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* Message Input */}
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled}
              className={cn(
                "min-h-[52px] max-h-[120px] resize-none pr-12",
                "scrollbar-thin scrollbar-thumb-muted-foreground scrollbar-track-transparent"
              )}
              style={{ fieldSizing: 'content' }}
            />
            
            {/* Settings Button */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6"
                >
                  <Settings className="h-3 w-3" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Message Options</h4>
                  <div className="space-y-2">
                    <Label className="text-xs">Quick actions</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setMessage(prev => prev + '\n```\n\n```')}
                        className="text-xs"
                      >
                        Code Block
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setMessage(prev => prev + '\n> ')}
                        className="text-xs"
                      >
                        Quote
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setMessage(prev => prev + '\n- ')}
                        className="text-xs"
                      >
                        List Item
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setMessage(prev => prev + '\n**bold**')}
                        className="text-xs"
                      >
                        Bold Text
                      </Button>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Voice Input Button */}
          <Button
            type="button"
            size="icon"
            variant={isRecording ? "destructive" : "ghost"}
            className={cn(
              "h-10 w-10 flex-shrink-0",
              isRecording && "animate-pulse"
            )}
            onClick={handleVoiceRecord}
            disabled={disabled}
          >
            <Mic className="h-4 w-4" />
          </Button>

          {/* Text-to-Speech Button */}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-10 w-10 flex-shrink-0"
            onClick={handleTextToSpeech}
            disabled={disabled || !message.trim()}
          >
            <Volume2 className={cn("h-4 w-4", isPlaying && "animate-pulse")} />
          </Button>

          {/* Send Button */}
          <Button
            type="button"
            size="icon"
            onClick={handleSubmit}
            disabled={disabled || !message.trim()}
            className="h-10 w-10 flex-shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>

        {/* Recording Indicator */}
        {isRecording && (
          <div className="flex items-center justify-center mt-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2" />
            Recording...
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileUpload}
        accept=".pdf,.txt,.md,.doc,.docx,.png,.jpg,.jpeg,.gif"
        className="hidden"
        multiple
      />
    </div>
  );
}