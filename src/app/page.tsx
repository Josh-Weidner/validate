'use client';

import { useState } from 'react';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { PreviewPanel } from '@/components/preview/PreviewPanel';
import { useManifest } from '@/hooks/useManifest';
import { MessageSquare, Eye } from 'lucide-react';

export default function Home() {
  const { manifest } = useManifest();
  const [mobileTab, setMobileTab] = useState<'chat' | 'preview'>('chat');

  return (
    <div className="h-screen flex flex-col gradient-bg">
      {/* Mobile tab bar */}
      <div className="flex md:hidden border-b border-border">
        <button
          onClick={() => setMobileTab('chat')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
            mobileTab === 'chat'
              ? 'text-primary border-b-2 border-primary'
              : 'text-muted'
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Chat
        </button>
        <button
          onClick={() => setMobileTab('preview')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
            mobileTab === 'preview'
              ? 'text-primary border-b-2 border-primary'
              : 'text-muted'
          }`}
        >
          <Eye className="h-4 w-4" />
          Preview
        </button>
      </div>

      {/* Desktop: side-by-side | Mobile: tabbed */}
      <div className="flex-1 grid md:grid-cols-2 min-h-0">
        <div
          className={`border-r border-border min-h-0 ${
            mobileTab !== 'chat' ? 'hidden md:block' : ''
          }`}
        >
          <ChatPanel />
        </div>
        <div
          className={`min-h-0 ${
            mobileTab !== 'preview' ? 'hidden md:block' : ''
          }`}
        >
          <PreviewPanel onValidate={manifest} />
        </div>
      </div>
    </div>
  );
}
