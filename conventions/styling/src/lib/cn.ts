import clsx, { ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * Text-style utilities defined in `src/styles/typography.css` (without the
 * `text-` prefix). Keep this list in sync with that file.
 */
// Per project: one entry per text style in typography.css.
const TEXT_STYLES = ['heading-xl', 'heading-lg', 'body-md', 'label-sm'];

/**
 * Without the text styles, tailwind-merge reads `text-heading-xl` as a text
 * colour and drops it when it is combined with an actual colour.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: TEXT_STYLES }],
    },
  },
});

/** Later inputs win, so pass `className` last. */
export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};
