/** The 1Password side of the tool: resolves templates with `op inject`. */
import type { Config } from './config';
import { templatesOf } from './files';
import type { Target } from './plan';
import { type EnvVars, mergeLayers, parseEnv } from './template';

/** Resolves the `op://` references of a template. Throws if one can't be. */
const inject = async (template: string): Promise<EnvVars> => {
  const proc = Bun.spawn(['op', 'inject', '-i', template], {
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const [out, err] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
  ]);
  if ((await proc.exited) !== 0) {
    throw new Error(`op inject failed for ${template}:\n${err.trim()}`);
  }
  return parseEnv(out);
};

/**
 * The templates of a target and the variables they resolve to. Each file is
 * injected once, and one after another: parallel `op` processes each ask for
 * authorization.
 */
export const makeResolver = (config: Config) => {
  const cache = new Map<string, EnvVars>();
  const injectOnce = async (template: string): Promise<EnvVars> => {
    const known = cache.get(template);
    if (known) {
      return known;
    }
    const vars = await inject(template);
    cache.set(template, vars);
    return vars;
  };

  return async (target: Target) => {
    const templates = templatesOf(config, target);
    const layers: EnvVars[] = [];
    for (const template of templates) {
      layers.push(await injectOnce(template));
    }
    return { templates, vars: mergeLayers(...layers) };
  };
};
