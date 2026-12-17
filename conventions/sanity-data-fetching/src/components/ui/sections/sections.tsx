import { SanityPartial } from '@/lib/types/sanity.types';
import { TextSection } from './text';

type SectionsProps = {
  sections: (SanityPartial<'text'> | null)[];
};

/** Renders a page's sections; one `case` per section type in `sectionsPartial`. */
export function Sections({ sections }: SectionsProps) {
  return sections.map((section, index) => {
    switch (section?._type) {
      case 'sectionText':
        return (
          <TextSection
            {...section}
            // The first section's headline is the page's h1.
            headlineAs={index === 0 ? 'h1' : 'h2'}
            key={section._id}
          />
        );
      default:
        return null;
    }
  });
}
