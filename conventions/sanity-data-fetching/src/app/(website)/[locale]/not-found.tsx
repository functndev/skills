import { getLocale } from 'next-intl/server';
import { getSettings } from '@/lib/api/settings';
import { Link } from '@/lib/i18n/navigation';
import { getLinkProps } from '@/lib/i18n/routing';

// The 404 content comes from `settings.notFoundPage`, so editors can change it.
export default async function NotFoundPage() {
  const locale = await getLocale();

  const settings = await getSettings(locale);
  const { headline, subline, button } = settings?.notFoundPage ?? {};
  const buttonProps = button?.title ? getLinkProps(button) : null;

  return (
    <main
      id="main"
      tabIndex={-1}
      className="px-page-gutter flex min-h-svh flex-col justify-center gap-6 outline-none"
    >
      {headline && <h1>{headline}</h1>}
      {subline && <p>{subline}</p>}
      {buttonProps && (
        <Link {...buttonProps} id="not-found-cta" className="focus-ring">
          {button?.title}
        </Link>
      )}
    </main>
  );
}
