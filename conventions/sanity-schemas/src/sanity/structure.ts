import { StructureBuilder } from 'sanity/structure';
import { createSingletonSidebarListItem } from './utils/create-singleton-sidebar-list-item';

export const structure = (S: StructureBuilder) => {
  return S.list()
    .title('Content')
    .items([
      // Routable documents
      S.divider().title('Web Pages'),
      createSingletonSidebarListItem(S, {
        type: 'homePage',
        title: 'Home Page',
        icon: () => '🏠',
      }),
      S.documentTypeListItem('page'),

      // One entry per section type, in the order of `PAGE_SECTION_REFERENCES`.
      S.divider().title('Page Sections'),
      S.documentTypeListItem('sectionText'),

      // Documents that are only referenced, never routed to
      S.divider().title('Tools'),
      S.documentTypeListItem('link'),
      S.documentTypeListItem('mediaImage'),

      S.divider(),
      createSingletonSidebarListItem(S, {
        type: 'settings',
        title: 'Settings',
        icon: () => '⚙️',
      }),
    ]);
};
