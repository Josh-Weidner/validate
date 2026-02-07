'use client';

import { useCallback } from 'react';
import { useProduct } from '@/context/ProductContext';
import type { AgentRole, ChatMessage } from '@/types';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

function stripTags(text: string): string {
  return text
    .replace(/<(product-name|tagline|description|price|image-prompt|target-audience|cta-text|feature)>[\s\S]*?<\/\1>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function ChatPanel() {
  const { state, dispatch } = useProduct();

  const sendMessage = useCallback(
    async (content: string) => {
      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content,
        timestamp: Date.now(),
      };

      dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
      dispatch({ type: 'SET_STREAMING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...state.messages, userMessage],
            productState: state.product,
          }),
        });

        if (!response.ok) {
          throw new Error('Chat request failed');
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('No response stream');

        const decoder = new TextDecoder();
        let fullText = '';
        let agent: AgentRole | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);

              if (parsed.agent) {
                agent = parsed.agent as AgentRole;
                dispatch({ type: 'SET_CURRENT_AGENT', payload: agent });
              }

              if (parsed.text) {
                fullText += parsed.text;
                dispatch({
                  type: 'UPDATE_STREAMING_MESSAGE',
                  payload: parsed.text,
                });
              }

              if (parsed.done && parsed.productUpdates) {
                const updates = parsed.productUpdates;
                if (Object.keys(updates).length > 0) {
                  dispatch({ type: 'UPDATE_PRODUCT', payload: updates });
                }
              }
            } catch {
              // Skip non-JSON lines
            }
          }
        }

        const cleanText = stripTags(fullText);
        const assistantMessage: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: cleanText,
          agent: agent ?? undefined,
          timestamp: Date.now(),
        };

        dispatch({ type: 'ADD_MESSAGE', payload: assistantMessage });
      } catch (err) {
        dispatch({
          type: 'SET_ERROR',
          payload: err instanceof Error ? err.message : 'An error occurred',
        });
      } finally {
        dispatch({ type: 'SET_STREAMING', payload: false });
        dispatch({ type: 'SET_CURRENT_AGENT', payload: null });
      }
    },
    [state.messages, state.product, dispatch]
  );

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border">
        <h1 className="text-lg font-semibold gradient-text">Chat</h1>
        <p className="text-xs text-muted">
          Describe your product idea to get started
        </p>
      </div>
      <MessageList
        messages={state.messages}
        streamingMessage={state.streamingMessage}
        currentAgent={state.currentAgent}
        isStreaming={state.isStreaming}
      />
      {state.error && (
        <div className="px-4 py-2 text-xs text-red-400 bg-red-400/10 border-t border-red-400/20">
          {state.error}
        </div>
      )}
      <ChatInput onSend={sendMessage} disabled={state.isStreaming} />
    </div>
  );
}
