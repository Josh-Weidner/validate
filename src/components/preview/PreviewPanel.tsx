'use client';

import { useProduct } from '@/context/ProductContext';
import { ProductCard } from './ProductCard';
import { ManifestationProgress } from './ManifestationProgress';
import { DeploymentResult } from './DeploymentResult';
import { Button } from '../ui/Button';
import { Rocket } from 'lucide-react';

interface PreviewPanelProps {
  onValidate: () => void;
}

export function PreviewPanel({ onValidate }: PreviewPanelProps) {
  const { state } = useProduct();
  const { product, manifestationStep, deployment, error } = state;

  const canValidate =
    product.name &&
    product.description &&
    manifestationStep === 'idle';

  const isManifesting =
    manifestationStep !== 'idle' && manifestationStep !== 'complete' && manifestationStep !== 'error';

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold gradient-text">Preview</h2>
          <p className="text-xs text-muted">Live product preview</p>
        </div>
        {canValidate && (
          <Button onClick={onValidate} variant="primary">
            <Rocket className="h-4 w-4" />
            Validate
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">
        <ProductCard product={product} />

        {isManifesting && (
          <ManifestationProgress currentStep={manifestationStep} />
        )}

        {deployment && <DeploymentResult deployment={deployment} />}

        {error && manifestationStep === 'error' && (
          <div className="glass rounded-2xl p-4 border border-red-400/20">
            <p className="text-sm text-red-400">{error}</p>
            <Button
              variant="secondary"
              className="mt-3"
              onClick={onValidate}
            >
              Retry
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
