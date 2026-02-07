'use client';

import type { DeploymentResult as DeploymentResultType } from '@/types';
import { ExternalLink, CheckCircle2 } from 'lucide-react';
import QRCode from 'react-qr-code';

export function DeploymentResult({
  deployment,
}: {
  deployment: DeploymentResultType;
}) {
  return (
    <div className="glass rounded-2xl p-6 space-y-6">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-6 w-6 text-green-400" />
        <h3 className="text-lg font-semibold text-foreground">
          Landing Page Live!
        </h3>
      </div>

      <div className="bg-surface rounded-xl p-4 space-y-3">
        <p className="text-xs text-muted">Your validation page is live at:</p>
        <a
          href={deployment.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-primary hover:text-primary-light transition-colors text-sm font-medium break-all"
        >
          {deployment.url}
          <ExternalLink className="h-4 w-4 flex-shrink-0" />
        </a>
      </div>

      <div className="flex justify-center bg-white rounded-xl p-6">
        <QRCode value={deployment.url} size={160} />
      </div>

      <p className="text-xs text-muted text-center">
        Share this page to validate demand. Each &quot;Buy Now&quot; click is
        tracked.
      </p>
    </div>
  );
}
