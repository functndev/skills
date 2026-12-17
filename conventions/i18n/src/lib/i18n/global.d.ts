// Per project: the default locale's messages, which every locale must match.
import messages from '@/messages/de.json';
import { routing } from './routing';

declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
