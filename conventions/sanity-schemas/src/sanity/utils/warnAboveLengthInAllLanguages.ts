import type {
  CustomValidator,
  ValidationContext,
  ValidationError,
} from 'sanity';
import { env } from '@/env';
import { supportedLanguages } from '@/sanity/i18n';

type LanguageEntry = {
  _key: string;
  language?: string;
  value?: string;
};

/**
 * Flags each language entry of an internationalized string or text field that
 * is longer than `maxLength`, such as a meta description that search results
 * cut off. Use it with `.warning()`, since a longer value is still valid.
 * `maxLength` can depend on the document, e.g. on the title postfix.
 */
export const warnAboveLengthInAllLanguages =
  (
    maxLength: number | ((context: ValidationContext) => Promise<number>),
    hint: string,
  ): CustomValidator<LanguageEntry[] | undefined> =>
  async (value, context): Promise<true | ValidationError[]> => {
    const max =
      typeof maxLength === 'number' ? maxLength : await maxLength(context);

    const warnings = (value ?? []).flatMap((entry): ValidationError[] => {
      const length = entry.value?.trim().length ?? 0;
      if (length <= max) return [];

      const language =
        supportedLanguages.find(({ id }) => id === entry.language)?.title ??
        entry.language;

      return [
        {
          message: `${language}: ${length} characters. ${hint.replace('{max}', String(max))}`,
          path: [{ _key: entry._key }, 'value'],
        },
      ];
    });

    return warnings.length > 0 ? warnings : true;
  };

let siteNameRequest: Promise<string | null> | undefined;

/**
 * The longest SEO title that fits into the about 60 characters search results
 * show, leaving room for " | <site name>" when the title postfix is on. The
 * site name is fetched once per Studio session.
 */
export const getMaxSeoTitleLength = async (
  context: ValidationContext,
): Promise<number> => {
  const parent = context.parent as { titlePostfix?: boolean } | undefined;
  if (parent?.titlePostfix === false) return 60;

  siteNameRequest ??= context
    .getClient({ apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION })
    .fetch<string | null>(`*[_id == "settings"][0].website.siteName`);
  const siteName = await siteNameRequest;

  return siteName ? 60 - ` | ${siteName}`.length : 60;
};
