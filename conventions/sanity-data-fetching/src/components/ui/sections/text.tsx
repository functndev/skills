import { Link } from '@/lib/i18n/navigation';
import { getLinkProps } from '@/lib/i18n/routing';
import { SanityPartial } from '@/lib/types/sanity.types';

/** A minimal section, so a fresh project builds. Replace it with the design's. */
export function TextSection({
  _id,
  headline,
  description,
  cta,
  headlineAs: Headline = 'h2',
}: SanityPartial<'text'> & { headlineAs?: 'h1' | 'h2' }) {
  const headingId = `${_id}-heading`;
  const ctaProps = cta?.title ? getLinkProps(cta) : null;

  return (
    <section
      id={_id}
      data-section="text"
      aria-labelledby={headline ? headingId : undefined}
      className="px-page-gutter flex flex-col items-start gap-4 pt-16"
    >
      {headline && <Headline id={headingId}>{headline}</Headline>}
      {description && <p>{description}</p>}
      {ctaProps && (
        <Link {...ctaProps} id={`${_id}-cta`} className="focus-ring">
          {cta?.title}
        </Link>
      )}
    </section>
  );
}
