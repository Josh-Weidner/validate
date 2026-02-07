const BFL_API_URL = 'https://api.bfl.ai/v1/flux-pro-1.1';
const BFL_RESULT_URL = 'https://api.bfl.ai/v1/get_result';

export async function generateImage(prompt: string): Promise<string> {
  const apiKey = process.env.BFL_API_KEY;
  if (!apiKey) {
    throw new Error('BFL_API_KEY is not set');
  }

  // Submit generation request
  const submitResponse = await fetch(BFL_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-key': apiKey,
    },
    body: JSON.stringify({
      prompt,
      width: 1024,
      height: 768,
      safety_tolerance: 2,
    }),
  });

  if (!submitResponse.ok) {
    const error = await submitResponse.text();
    throw new Error(`BFL submit failed: ${error}`);
  }

  const { id } = await submitResponse.json();

  // Poll for result
  const maxAttempts = 60;
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const resultResponse = await fetch(`${BFL_RESULT_URL}?id=${id}`, {
      headers: { 'x-key': apiKey },
    });

    if (!resultResponse.ok) continue;

    const result = await resultResponse.json();

    if (result.status === 'Ready' && result.result?.sample) {
      // Fetch the image and convert to base64 (signed URLs expire)
      const imageResponse = await fetch(result.result.sample);
      const arrayBuffer = await imageResponse.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      const contentType = imageResponse.headers.get('content-type') || 'image/jpeg';
      return `data:${contentType};base64,${base64}`;
    }

    if (result.status === 'Error') {
      throw new Error(`BFL generation failed: ${result.error || 'Unknown error'}`);
    }
  }

  throw new Error('BFL generation timed out');
}
