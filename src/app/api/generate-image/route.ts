import { generateImage } from '@/lib/bfl';

export const maxDuration = 120;

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== 'string') {
      return Response.json({ error: 'Prompt is required' }, { status: 400 });
    }

    if (!process.env.BFL_API_KEY) {
      return Response.json({ error: 'BFL_API_KEY is not configured' }, { status: 500 });
    }

    const imageUrl = await generateImage(prompt);
    return Response.json({ imageUrl });
  } catch (error) {
    console.error('Image generation error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Image generation failed' },
      { status: 500 }
    );
  }
}
