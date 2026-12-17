import { createNavigation } from 'next-intl/navigation';
import { ComponentProps, FC } from 'react';
import { DraftAwareLink } from './link';
import { routing } from './routing';

// Lightweight wrappers around Next.js' navigation
// APIs that consider the routing configuration
const { redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);

// The Link component created by next-intl supports external URLs but its props
// type definition prevent you from doing it. Here we create a proxied version
// of the component that allows you to pass external URLs as strings.
export type InternalLinkHref = Parameters<typeof getPathname>[0]['href'];
export type LinkHref = InternalLinkHref | string;
export type LinkProps = Omit<ComponentProps<typeof DraftAwareLink>, 'href'> & {
  href: LinkHref;
};

// @ts-expect-error support external URL strings
const Link: FC<LinkProps> = DraftAwareLink;

export { Link, redirect, usePathname, useRouter, getPathname };
