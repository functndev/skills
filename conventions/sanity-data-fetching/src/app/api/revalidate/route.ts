import { parseBody } from 'next-sanity/webhook';
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { env } from '@/env';
import { SANITY_CACHE_TAG } from '@/lib/constants';

/**
 * Sanity publish webhook. Expires all cached Sanity content, because
 * `<SanityLive />` only runs in draft mode and would otherwise be the only
 * thing refreshing it.
 *
 * Register it at `https://<host>/api/revalidate/` with the trailing slash. The
 * signature is the only auth.
 */
export async function POST(request: NextRequest) {
  const { isValidSignature, body } = await parseBody<{ _type: string }>(
    request,
    env.SANITY_REVALIDATE_SECRET,
  );

  if (!isValidSignature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  if (!body?._type) {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }

  // The site-wide tag rather than the document type's tag: queries dereference
  // other document types (sections, link targets), so a publish can change
  // pages that aren't tagged with its type. `'max'` serves the stale page while
  // it regenerates, so a publish never blocks a visitor.
  revalidateTag(SANITY_CACHE_TAG, 'max');

  return NextResponse.json({
    revalidated: true,
    type: body._type,
    now: Date.now(),
  });
}
