/**
 * The file system side of the tool: which templates exist, and the help text
 * that describes them. Impure, but nothing else.
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { countKeys, headerText, helpText } from './cli';
import type { Config } from './config';
import { parseJson } from './decode';
import { TARGETS, type Target } from './plan';

/** The templates of a target that exist: the base, then its layer. */
export const templatesOf = (config: Config, target: Target): string[] =>
  [config.baseTemplate, config.layerTemplate(target)].filter(existsSync);

const templateInfo = (file: string) =>
  existsSync(file)
    ? { file, keys: countKeys(readFileSync(file, 'utf8')) }
    : undefined;

export const helpFor = (config: Config): string =>
  helpText(
    config.projectName,
    templateInfo(config.baseTemplate) ?? {
      file: config.baseTemplate,
      keys: 0,
    },
    TARGETS.map((target) => ({
      target,
      layer: templateInfo(config.layerTemplate(target)),
      layerFile: config.layerTemplate(target),
    })),
  );

/**
 * Always a new file, so `mode` applies from the first byte (it doesn't to an
 * existing one) and a symlink at that path is replaced, not followed.
 */
export const writeSecretFile = (file: string, text: string): void => {
  rmSync(file, { force: true });
  writeFileSync(file, text, { mode: 0o600 });
};

/** The templates the given targets read, each once: the base, then the layers. */
export const headerFor = (
  config: Config,
  targets: readonly Target[],
  color: boolean,
): string =>
  headerText(
    config.projectName,
    targets,
    [...new Set(targets.flatMap((target) => templatesOf(config, target)))],
    { color },
  );

const readJson = (file: string): unknown => {
  if (!existsSync(file)) {
    return undefined;
  }
  try {
    return parseJson(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(
      `${file}: ${error instanceof Error ? error.message : error}`,
    );
  }
};

/** What `vercel link` left in this directory, if anything. */
export const readLinks = () => ({
  projectJson: readJson('.vercel/project.json'),
  repoJson: readJson('.vercel/repo.json'),
});
