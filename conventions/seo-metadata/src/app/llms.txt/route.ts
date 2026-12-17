import { routing } from '@/lib/i18n/routing';
import { getLlmsTxt } from '@/lib/seo/get-llms-txt';

// Rendered once and refreshed with the Sanity cache tags, like the pages.
export const dynamic = 'force-static';

export async function GET() {
  return new Response(await getLlmsTxt(routing.defaultLocale), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
