/**
 * Reading a resolved template: `KEY=value` lines into variables, and layering
 * several templates. Pure.
 */

export type EnvVars = Readonly<Record<string, string>>;

const LINE = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/;

/**
 * A value wrapped in one matching pair of quotes (the dotenv way to protect
 * `#` or spaces, as in `.env.tpl`) is the text inside. Everything else stays
 * as written, an unmatched quote included. Unlike a dotenv reader this
 * doesn't process escapes, expand `$VAR` or cut trailing comments: a secret is
 * a literal value.
 */
const unquote = (value: string): string =>
  /^(["'])[\s\S]*\1$/.test(value) ? value.slice(1, -1) : value;

/**
 * The variables of an injected template. Comments and blank lines are
 * skipped; empty values are dropped, as the app reads them as unset anyway
 * (`emptyStringAsUndefined`) and Vercel doesn't take them.
 */
export const parseEnv = (text: string): EnvVars =>
  Object.fromEntries(
    text
      .split('\n')
      .map((line) => LINE.exec(line.trim()))
      .flatMap((match) => {
        const value = unquote(match?.[2] ?? '');
        return match && value ? [[match[1], value] as const] : [];
      }),
  );

/** Layers win key by key, the later over the earlier. */
export const mergeLayers = (...layers: readonly EnvVars[]): EnvVars =>
  Object.assign({}, ...layers);
