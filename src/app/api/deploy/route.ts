import { buildLandingPage, buildClickHandler } from '@/lib/landing-template';
import { deployToVercel } from '@/lib/vercel-deploy';
import type { ProductState } from '@/types';

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const { product }: { product: ProductState } = await request.json();

    if (!product?.name) {
      return Response.json({ error: 'Product name is required' }, { status: 400 });
    }

    if (!process.env.VERCEL_TOKEN) {
      return Response.json({ error: 'VERCEL_TOKEN is not configured' }, { status: 500 });
    }

    const html = buildLandingPage(product);
    const clickHandler = buildClickHandler();

    const projectName = `vtm-${product.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 30)}`;

    const result = await deployToVercel(
      [
        { file: 'index.html', data: html },
        { file: 'api/click.js', data: clickHandler },
      ],
      projectName
    );

    return Response.json({
      url: result.url,
      deploymentId: result.id,
    });
  } catch (error) {
    console.error('Deploy error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Deployment failed' },
      { status: 500 }
    );
  }
}
