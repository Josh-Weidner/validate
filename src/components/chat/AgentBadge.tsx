'use client';

import type { AgentRole } from '@/types';
import { getAgent } from '@/lib/agents';

export function AgentBadge({ role }: { role: AgentRole }) {
  const agent = getAgent(role);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{
        backgroundColor: `${agent.color}20`,
        color: agent.color,
        border: `1px solid ${agent.color}40`,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: agent.color }}
      />
      {agent.name}
    </span>
  );
}
