'use client';

import type { ChatMessage } from '@/types';
import { AgentBadge } from './AgentBadge';

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-primary text-white rounded-br-md'
            : 'glass rounded-bl-md'
        }`}
      >
        {!isUser && message.agent && (
          <div className="mb-2">
            <AgentBadge role={message.agent} />
          </div>
        )}
        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {message.content}
        </p>
      </div>
    </div>
  );
}
