'use client';

import Image from 'next/image';
import type { ProductState } from '@/types';
import { Package } from 'lucide-react';

export function ProductCard({ product }: { product: ProductState }) {
  const hasContent =
    product.name || product.tagline || product.description || product.features.length > 0;

  if (!hasContent) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Package className="h-12 w-12 text-muted/30 mb-4" />
        <p className="text-muted text-sm">
          Your product details will appear here as you chat.
        </p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6 space-y-4 animate-pulse-glow">
      {product.imageUrl && (
        <Image
          src={product.imageUrl}
          alt={product.name}
          width={600}
          height={450}
          unoptimized
          className="w-full rounded-xl shadow-lg"
        />
      )}
      {product.name && (
        <h2 className="text-xl font-bold gradient-text">{product.name}</h2>
      )}
      {product.tagline && (
        <p className="text-muted text-sm">{product.tagline}</p>
      )}
      {product.price && (
        <p className="text-primary font-semibold text-lg">{product.price}</p>
      )}
      {product.description && (
        <p className="text-foreground/80 text-sm leading-relaxed">
          {product.description}
        </p>
      )}
      {product.features.length > 0 && (
        <ul className="space-y-2">
          {product.features.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
              <span className="text-primary mt-0.5">&#10003;</span>
              {f}
            </li>
          ))}
        </ul>
      )}
      {product.targetAudience && (
        <p className="text-xs text-muted">
          Target: {product.targetAudience}
        </p>
      )}
      {product.ctaText && product.ctaText !== 'Buy Now' && (
        <div className="pt-2">
          <span className="gradient-primary text-white rounded-lg px-4 py-2 text-sm font-medium">
            {product.ctaText}
          </span>
        </div>
      )}
    </div>
  );
}
