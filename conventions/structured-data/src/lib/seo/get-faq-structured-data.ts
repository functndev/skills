import { toPlainText, type PortableTextBlock } from '@portabletext/react';
import { stegaClean } from 'next-sanity';
import type { FAQPage, WithContext } from 'schema-dts';

type FaqItem = {
  question?: string | null;
  answer?: PortableTextBlock[] | null;
};

/** Items without a question or answer are skipped; `null` when none are left. */
export function getFaqStructuredData(
  items: FaqItem[],
): WithContext<FAQPage> | null {
  const questions = items.flatMap(({ question, answer }) => {
    const name = question && stegaClean(question).trim();
    const text = answer && stegaClean(toPlainText(answer)).trim();

    return name && text
      ? [
          {
            '@type': 'Question' as const,
            name,
            acceptedAnswer: { '@type': 'Answer' as const, text },
          },
        ]
      : [];
  });

  if (questions.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions,
  };
}
