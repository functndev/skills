import type { Graph, Thing, WithContext } from 'schema-dts';

type JsonLdProps = {
  data: Graph | WithContext<Thing>;
};

/**
 * Renders schema.org structured data as a JSON-LD script tag. `<` is escaped
 * so that CMS content can't close the script element.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
