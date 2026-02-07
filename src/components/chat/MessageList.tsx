'use client';

import { useEffect, useRef } from 'react';
import type { ChatMessage, AgentRole } from '@/types';
import { MessageBubble } from './MessageBubble';
import { AgentBadge } from './AgentBadge';
import { LoadingDots } from '../ui/LoadingDots';

interface MessageListProps {
  messages: ChatMessage[];
  streamingMessage: string;
  currentAgent: AgentRole | null;
  isStreaming: boolean;
}

export function MessageList({
  messages,
  streamingMessage,
  currentAgent,
  isStreaming,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage]);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center py-12">
          <h2 className="text-xl font-semibold gradient-text mb-2">
            Vibe-to-Market Engine
          </h2>
          <p className="text-muted text-sm max-w-xs">
            Describe your product idea and our AI agents will help you refine it
            into a deployable landing page.
          </p>
        </div>
      )}
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      {isStreaming && (
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-2xl rounded-bl-md glass px-4 py-3">
            {currentAgent && (
              <div className="mb-2">
                <AgentBadge role={currentAgent} />
              </div>
            )}
            {streamingMessage ? (
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {streamingMessage}
              </p>
            ) : (
              <LoadingDots />
            )}
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
