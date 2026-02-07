import { getAnthropicClient } from '@/lib/anthropic';
import { agents } from '@/lib/agents';
import type { AgentRole, ChatMessage, ProductState } from '@/types';

export const maxDuration = 60;

interface ChatRequest {
  messages: ChatMessage[];
  productState: ProductState;
}

function parseProductUpdates(text: string): Record<string, string | string[]> {
  const updates: Record<string, string | string[]> = {};
  const tags: Record<string, string> = {
    'product-name': 'name',
    tagline: 'tagline',
    description: 'description',
    price: 'price',
    'image-prompt': 'imagePrompt',
    'target-audience': 'targetAudience',
    'cta-text': 'ctaText',
  };

  for (const [tag, field] of Object.entries(tags)) {
    const regex = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g');
    const match = regex.exec(text);
    if (match) {
      updates[field] = match[1].trim();
    }
  }

  const featureRegex = /<feature>([\s\S]*?)<\/feature>/g;
  const features: string[] = [];
  let featureMatch;
  while ((featureMatch = featureRegex.exec(text)) !== null) {
    features.push(featureMatch[1].trim());
  }
  if (features.length > 0) {
    updates.features = features;
  }

  return updates;
}

export async function POST(request: Request) {
  try {
    const { messages, productState }: ChatRequest = await request.json();
    const client = getAnthropicClient();

    // Step 1: Route via Orchestrator
    const conversationForRouting = messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    const routingResponse = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 100,
      system: agents.orchestrator.systemPrompt,
      messages: conversationForRouting,
    });

    let nextAgent: AgentRole = 'architect';
    const routingText =
      routingResponse.content[0].type === 'text'
        ? routingResponse.content[0].text
        : '';

    try {
      const parsed = JSON.parse(routingText);
      if (parsed.nextAgent && parsed.nextAgent in agents) {
        nextAgent = parsed.nextAgent as AgentRole;
      }
    } catch {
      // Default to architect
    }

    // Step 2: Stream specialist response
    const specialistAgent = agents[nextAgent];
    const productContext = `\n\nCurrent product state:\n${JSON.stringify(productState, null, 2)}`;

    const stream = await client.messages.stream({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 1024,
      system: specialistAgent.systemPrompt + productContext,
      messages: conversationForRouting,
    });

    // Create SSE response
    const encoder = new TextEncoder();
    let fullText = '';

    const readable = new ReadableStream({
      async start(controller) {
        // Send agent info
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ agent: nextAgent })}\n\n`)
        );

        for await (const event of stream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            const text = event.delta.text;
            fullText += text;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
            );
          }
        }

        // Parse product updates from full response
        const productUpdates = parseProductUpdates(fullText);

        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ done: true, productUpdates })}\n\n`
          )
        );
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Internal error' },
      { status: 500 }
    );
  }
}
