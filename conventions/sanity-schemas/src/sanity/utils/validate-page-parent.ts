import { CustomValidator, Reference } from 'sanity';
import { env } from '@/env';
import { MAX_PAGE_DEPTH } from '@/sanity/constants';

/** Maps a page ID to the ID of its parent, or `null` for a top-level page. */
export type PageParents = ReadonlyMap<string, string | null>;

/**
 * Returns why `parentId` can't be the parent of `pageId`, or `null` when it
 * can. Checks that the page doesn't become its own ancestor, and that the page
 * together with its own descendants stays within `MAX_PAGE_DEPTH` levels.
 */
export function getPageParentError(
  pageId: string,
  parentId: string,
  parents: PageParents,
): string | null {
  if (parentId === pageId) {
    return 'A page cannot be its own parent.';
  }

  // The ancestors of the new parent, starting with the parent itself.
  const ancestors: string[] = [];
  const visited = new Set<string>();
  let current: string | null | undefined = parentId;

  while (current && !visited.has(current)) {
    if (current === pageId) {
      return 'A page cannot be nested below one of its own descendants.';
    }
    visited.add(current);
    ancestors.push(current);
    current = parents.get(current);
  }

  const heightOf = (id: string, seen: ReadonlySet<string>): number => {
    const children = [...parents]
      .filter(([child, parent]) => parent === id && !seen.has(child))
      .map(([child]) => child);

    return (
      1 +
      Math.max(
        0,
        ...children.map((child) => heightOf(child, new Set([...seen, id]))),
      )
    );
  };

  if (ancestors.length + heightOf(pageId, new Set()) > MAX_PAGE_DEPTH) {
    return `Pages can be nested up to ${MAX_PAGE_DEPTH} levels deep, counting the page and its subpages.`;
  }

  return null;
}

const toPublishedId = (id: string) => id.replace(/^drafts\./, '');

/**
 * Validates the `parent` field of a page against the hierarchy rules in
 * `getPageParentError`. A draft's parent takes precedence over the published
 * document's parent, so unpublished changes to other pages count.
 */
export const validatePageParent: CustomValidator<
  Reference | undefined
> = async (value, context) => {
  const parentId = value?._ref;
  const pageId = context.document?._id && toPublishedId(context.document._id);

  if (!parentId || !pageId) return true;

  const pages = await context
    .getClient({ apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION })
    .withConfig({ perspective: 'raw' })
    .fetch<{ _id: string; parent: string | null }[]>(
      `*[_type == "page"]{ _id, "parent": parent._ref }`,
    );

  const parents = new Map<string, string | null>();

  // Published documents first, so that drafts override them.
  const sorted = [...pages].sort(
    (a, b) =>
      Number(a._id.startsWith('drafts.')) - Number(b._id.startsWith('drafts.')),
  );
  for (const page of sorted) {
    parents.set(toPublishedId(page._id), page.parent);
  }

  return getPageParentError(pageId, parentId, parents) ?? true;
};
