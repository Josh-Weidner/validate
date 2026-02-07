'use client';

import { useCallback } from 'react';
import { useProduct } from '@/context/ProductContext';
import type { ChatMessage } from '@/types';

export function useManifest() {
  const { state, dispatch } = useProduct();

  const manifest = useCallback(async () => {
    const { product } = state;

    if (!product.name || !product.description) return;

    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      // Step 1: Generate image
      dispatch({ type: 'SET_MANIFESTATION_STEP', payload: 'generating-image' });

      const imagePrompt =
        product.imagePrompt ||
        `Professional product photography of ${product.name}: ${product.description}. Clean white/dark background, studio lighting, high quality commercial shot.`;

      const imageResponse = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: imagePrompt }),
      });

      if (!imageResponse.ok) {
        const err = await imageResponse.json();
        throw new Error(err.error || 'Image generation failed');
      }

      const { imageUrl } = await imageResponse.json();
      dispatch({ type: 'UPDATE_PRODUCT', payload: { imageUrl } });

      // Step 2: Generate copy (refine description/tagline if needed)
      dispatch({ type: 'SET_MANIFESTATION_STEP', payload: 'generating-copy' });

      const copyPrompt = `You are a conversion copywriter. Given this product, write optimized landing page copy.

Product: ${product.name}
Current tagline: ${product.tagline || 'None yet'}
Current description: ${product.description}
Target audience: ${product.targetAudience || 'General consumers'}
Features: ${product.features.join(', ') || 'None specified'}

Respond with refined copy in these tags:
<tagline>A compelling, concise tagline</tagline>
<description>2-3 sentences of persuasive product description optimized for conversion</description>
<cta-text>A compelling call-to-action button text</cta-text>
${product.features.length === 0 ? '<feature>Key feature 1</feature>\n<feature>Key feature 2</feature>\n<feature>Key feature 3</feature>' : ''}`;

      const copyMessages: ChatMessage[] = [
        {
          id: crypto.randomUUID(),
          role: 'user',
          content: copyPrompt,
          timestamp: Date.now(),
        },
      ];

      const copyResponse = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: copyMessages,
          productState: { ...product, imageUrl },
        }),
      });

      if (!copyResponse.ok) {
        throw new Error('Copy generation failed');
      }

      // Read the SSE stream to get product updates
      const reader = copyResponse.body?.getReader();
      if (reader) {
        const decoder = new TextDecoder();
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
              if (parsed.done && parsed.productUpdates) {
                if (Object.keys(parsed.productUpdates).length > 0) {
                  dispatch({
                    type: 'UPDATE_PRODUCT',
                    payload: parsed.productUpdates,
                  });
                }
              }
            } catch {
              // skip
            }
          }
        }
      }

      // Step 3: Build landing page (visual step)
      dispatch({ type: 'SET_MANIFESTATION_STEP', payload: 'building-landing' });
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Step 4: Deploy
      dispatch({ type: 'SET_MANIFESTATION_STEP', payload: 'deploying' });

      // Get the latest product state from the reducer
      // We need to re-read because the copy step may have updated it
      const deployResponse = await fetch('/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: { ...state.product, imageUrl },
        }),
      });

      if (!deployResponse.ok) {
        const err = await deployResponse.json();
        throw new Error(err.error || 'Deployment failed');
      }

      const deployment = await deployResponse.json();
      dispatch({ type: 'SET_DEPLOYMENT', payload: deployment });
      dispatch({ type: 'SET_MANIFESTATION_STEP', payload: 'complete' });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error instanceof Error ? error.message : 'Manifestation failed',
      });
      dispatch({ type: 'SET_MANIFESTATION_STEP', payload: 'error' });
    }
  }, [state, dispatch]);

  return { manifest };
}
