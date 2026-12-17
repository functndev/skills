import { toCamelCase } from 'remeda';
import { StructureBuilder } from 'sanity/structure';

/**
 * By default, Sanity will display document types in the left sidebar. When you
 * open a document type it will list all documents of that type in a 2nd panel.
 * then when you open one it will display that document in a 3rd panel.
 *
 * Singletons however only exist once and so we don't need to display the middle
 * list panel. Instead when you click on the singleton in the sidebar the
 * document should be displayed immediately in the next panel.
 *
 * This function creates a sidebar item for a singleton that behaves in this
 * way.
 */
export const createSingletonSidebarListItem = (
  S: StructureBuilder,
  opts: {
    type: string;
    title: string;
    icon: React.ReactNode | React.ComponentType;
  },
) => {
  // Specifying the `documentId` manually to ensure that we're editing the
  // single instance of the document and always remove dots from the
  // document ID to make it publicly accessible, see https://www.sanity.io/docs/content-lake/ids#k1d009274a97e
  const id = toCamelCase(opts.type.replace('.', ' '));

  return S.listItem()
    .title(opts.title)
    .id(id)
    .icon(opts.icon)
    .child(S.document().documentId(id).schemaType(opts.type).title(opts.title));
};
