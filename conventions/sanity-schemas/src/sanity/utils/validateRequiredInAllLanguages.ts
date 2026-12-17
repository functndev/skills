import { type PortableTextBlock, toPlainText } from '@portabletext/react';
import type { CustomValidator, SanityDocument, ValidationError } from 'sanity';
import { supportedLanguages } from '@/sanity/i18n';

type LanguageEntry = {
  _key: string;
  language?: string;
  value?: string | PortableTextBlock[];
};

const isEmpty = (value: LanguageEntry['value']) => {
  if (typeof value === 'string') return !value.trim();
  if (!value) return true;

  return !toPlainText(value).trim();
};

/**
 * Validates an internationalized array of strings or rich text: every
 * supported language needs an entry with content. A language without an entry
 * gets one message for the field, and an entry that is empty is flagged on the
 * entry itself. Extend `isEmpty` when you localise an object type.
 */
export const validateRequiredInAllLanguages =
  (
    message = 'Required in every language.',
  ): CustomValidator<LanguageEntry[] | undefined> =>
  (value): true | ValidationError[] => {
    const entries = value ?? [];
    const errors: ValidationError[] = [];

    supportedLanguages.forEach(({ id, title }) => {
      const entry = entries.find((item) => (item.language ?? item._key) === id);

      if (!entry) {
        errors.push({ message: `${message} Missing: ${title}.` });
      } else if (isEmpty(entry.value)) {
        errors.push({
          message: `${message} Empty: ${title}.`,
          path: [{ _key: entry._key }, 'value'],
        });
      }
    });

    return errors.length > 0 ? errors : true;
  };

/**
 * Like `validateRequiredInAllLanguages`, for a field that only exists for some
 * values of the document, e.g. one shown for a single layout.
 */
export const validateRequiredInAllLanguagesWhen =
  (
    isRequired: (document: SanityDocument | undefined) => boolean,
    message?: string,
  ): CustomValidator<LanguageEntry[] | undefined> =>
  (value, context) =>
    isRequired(context.document)
      ? validateRequiredInAllLanguages(message)(value, context)
      : true;
