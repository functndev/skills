import { annotationLinkSchema } from './annotations/link';
import { blockSettingsLlmsSchema } from './blocks/block-settings-llms';
import { linkSchema } from './documents/link';
import { mediaImageSchema } from './documents/media-image';
import { pageSchema } from './documents/page';
import { textSchema } from './documents/section-text';
import { footerSchema } from './objects/footer';
import { footerColumnSchema } from './objects/footer-column';
import { llmsSchema } from './objects/llms';
import { mainMenuSchema } from './objects/main-menu';
import { mainMenuSubmenuSchema } from './objects/main-menu-submenu';
import { notFoundSchema } from './objects/not-found';
import { organizationSchema } from './objects/organization';
import { seoDefaultsSchema } from './objects/seo-defaults';
import { seoMetadataSchema } from './objects/seo-metadata';
import { websiteSchema } from './objects/website';
import { homePageSchema } from './singletons/home-page';
import { settingsSchema } from './singletons/settings';

const objects = [
  seoMetadataSchema,
  seoDefaultsSchema,
  notFoundSchema,
  mainMenuSchema,
  mainMenuSubmenuSchema,
  footerSchema,
  footerColumnSchema,
  llmsSchema,
  organizationSchema,
  websiteSchema,
];

const sections = [textSchema];

const blocks = [blockSettingsLlmsSchema];

const annotations = [annotationLinkSchema];

const documents = [linkSchema, pageSchema, mediaImageSchema];

export const singletons = [homePageSchema, settingsSchema];

export const sanitySchemas = [
  ...annotations,
  ...documents,
  ...singletons,
  ...objects,
  ...sections,
  ...blocks,
];
