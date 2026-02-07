'use client';

import type { ManifestationStep } from '@/types';
import { Image, FileText, Globe, Rocket, Check, Loader2 } from 'lucide-react';

const steps: { key: ManifestationStep; label: string; icon: typeof Image }[] = [
  { key: 'generating-image', label: 'Generating Image', icon: Image },
  { key: 'generating-copy', label: 'Generating Copy', icon: FileText },
  { key: 'building-landing', label: 'Building Page', icon: Globe },
  { key: 'deploying', label: 'Deploying', icon: Rocket },
];

const stepOrder: ManifestationStep[] = [
  'generating-image',
  'generating-copy',
  'building-landing',
  'deploying',
  'complete',
];

function getStepStatus(
  step: ManifestationStep,
  currentStep: ManifestationStep
): 'done' | 'active' | 'pending' {
  const currentIndex = stepOrder.indexOf(currentStep);
  const stepIndex = stepOrder.indexOf(step);
  if (stepIndex < currentIndex) return 'done';
  if (stepIndex === currentIndex) return 'active';
  return 'pending';
}

export function ManifestationProgress({
  currentStep,
}: {
  currentStep: ManifestationStep;
}) {
  return (
    <div className="glass rounded-2xl p-6">
      <h3 className="text-sm font-semibold text-foreground mb-6">
        Manifesting your product...
      </h3>
      <div className="space-y-4">
        {steps.map((step) => {
          const status = getStepStatus(step.key, currentStep);
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex items-center gap-3">
              <div
                className={`flex items-center justify-center h-8 w-8 rounded-full transition-all ${
                  status === 'done'
                    ? 'bg-green-500/20 text-green-400'
                    : status === 'active'
                    ? 'gradient-primary text-white'
                    : 'bg-surface-light text-muted'
                }`}
              >
                {status === 'done' ? (
                  <Check className="h-4 w-4" />
                ) : status === 'active' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <span
                className={`text-sm ${
                  status === 'done'
                    ? 'text-green-400'
                    : status === 'active'
                    ? 'text-foreground font-medium'
                    : 'text-muted'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
