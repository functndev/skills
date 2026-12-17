import type {
  CustomValidator,
  CustomValidatorResult,
  Slug,
  ValidationError,
} from 'sanity';
import speakingurl from 'speakingurl';
import { env } from '@/env';
import { supportedLanguages } from '@/sanity/i18n';

type SlugEntry = {
  value?: Slug;
  _type: string;
  _key: string;
  language: string;
};

/**
 * Validates an `internationalizedArraySlug`: every supported language needs a
 * slug, each slug must be URL-safe, and unique among the documents of the same
 * type with the same `parent`.
 */
export const validateInternationalizedSlug: CustomValidator<
  SlugEntry[] | undefined
> = async (value, context): Promise<CustomValidatorResult> => {
  const entries = value ?? [];
  const errors: ValidationError[] = [];

  supportedLanguages
    .filter(({ id }) => !entries.some((item) => item.language === id))
    .forEach(({ title }) =>
      errors.push({ message: `Slug for ${title} is missing` }),
    );

  entries
    .filter((item) => !item.value?.current)
    .forEach((item) =>
      errors.push({
        message: `Slug for locale "${item.language}" cannot be empty`,
        path: [{ _key: item._key }, 'value'],
      }),
    );

  const filled = entries.filter(
    (item): item is SlugEntry & { value: { current: string } } =>
      !!item.value?.current,
  );

  filled
    .filter(
      (item) =>
        item.value.current !==
        speakingurl(item.value.current, { symbols: true }),
    )
    .forEach((item) =>
      errors.push({
        message: `Slug for locale "${item.language}" is invalid`,
        path: [{ _key: item._key }, 'value'],
      }),
    );

  const client = context
    .getClient({ apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION })
    .withConfig({ perspective: 'drafts' });

  const { document, path } = context;
  // Drafts have the ID "drafts.{id}"; compare against the published ID.
  const id = document?._id?.replace(/^drafts\./, '');
  const parent = (document?.parent as { _ref?: string } | undefined)?._ref;

  // Slugs only have to be unique among documents with the same parent.
  const query = `*[_type == $type && count(@[array::join($path, ".")][language == $locale && @.value.current == $slug]) > 0 && _id != $id && parent._ref == $parent]`;

  const duplicates = await Promise.all(
    filled.map(async (item) => {
      const documents = await client.fetch<unknown[]>(query, {
        id,
        path,
        type: document?._type,
        parent: parent ?? null,
        locale: item.language,
        slug: item.value.current,
      });

      return documents.length > 0 ? item : null;
    }),
  );

  duplicates
    .filter((item) => item !== null)
    .forEach((item) =>
      errors.push({
        message: `Slug for locale "${item.language}" is not unique`,
        path: [{ _key: item._key }, 'value'],
      }),
    );

  return errors.length ? errors : true;
};
