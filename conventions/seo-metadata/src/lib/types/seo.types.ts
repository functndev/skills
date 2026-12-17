import { Languages } from 'next/dist/lib/metadata/types/alternative-urls-types';
import { InternalLinkHref } from '@/lib/i18n/navigation';

export type Alternates<T extends boolean | undefined> = T extends true
  ? Languages<string>
  : Languages<InternalLinkHref>;
