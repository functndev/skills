import { useTranslations } from 'next-intl';
import { ComponentProps } from 'react';
import { Link, LinkProps } from '@/lib/i18n/navigation';

export type BreadcrumbItem = {
  label: string;
  href: LinkProps['href'];
};

type BreadcrumbProps = ComponentProps<'nav'> & {
  /**
   * The trail from the home page to the current page. The last item is the
   * current page and is rendered as text instead of a link.
   */
  items: BreadcrumbItem[];
};

/** The trail of pages leading to the current one. Renders nothing without items. */
export function Breadcrumb({ items, ...props }: BreadcrumbProps) {
  const t = useTranslations('breadcrumb');

  if (items.length === 0) return null;

  return (
    <nav {...props} aria-label={t('label')}>
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">{'/'}</span>}
            {index === items.length - 1 ? (
              <span aria-current="page">{item.label}</span>
            ) : (
              <Link href={item.href} className="focus-ring hover:underline">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
