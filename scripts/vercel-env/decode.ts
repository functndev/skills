/**
 * Tiny decoders for data that comes from outside (here: Vercel's API
 * responses): parse once at the edge into the type the rest of the code uses,
 * or say exactly where the input isn't what was expected. No dependencies.
 *
 * Decoders return a `Result` instead of throwing, and compose. Error messages
 * carry a path and the *kind* of the offending input, never the input itself:
 * Vercel's responses contain secrets.
 */

export type Failure = { ok: false; error: string };
export type Result<T> = { ok: true; value: T } | Failure;
export type Decoder<T> = (input: unknown, path: string) => Result<T>;

type Value<D> = D extends Decoder<infer T> ? T : never;

const ok = <T>(value: T): Result<T> => ({ ok: true, value });

const kindOf = (input: unknown): string =>
  input === null ? 'null' : Array.isArray(input) ? 'an array' : typeof input;

const fail = (path: string, expected: string, input: unknown): Failure => ({
  ok: false,
  error: `${path}: expected ${expected}, got ${kindOf(input)}`,
});

/** All values, or the first failure. */
const sequence = <T>(results: readonly Result<T>[]): Result<T[]> =>
  results.find((result): result is Failure => !result.ok) ??
  ok(results.flatMap((result) => (result.ok ? [result.value] : [])));

export const string: Decoder<string> = (input, path) =>
  typeof input === 'string' ? ok(input) : fail(path, 'a string', input);

/** `null` and a missing value both become `undefined`. */
export const nullish =
  <T>(decoder: Decoder<T>): Decoder<T | undefined> =>
  (input, path) =>
    input === null || input === undefined
      ? ok(undefined)
      : decoder(input, path);

export const array =
  <T>(item: Decoder<T>): Decoder<T[]> =>
  (input, path) =>
    Array.isArray(input)
      ? sequence(
          input.map((element, index) => item(element, `${path}[${index}]`)),
        )
      : fail(path, 'an array', input);

/** The first decoder that accepts the input; `expected` says what's wanted. */
export const oneOf =
  <A, B>(
    expected: string,
    first: Decoder<A>,
    second: Decoder<B>,
  ): Decoder<A | B> =>
  (input, path) => {
    const a = first(input, path);
    if (a.ok) {
      return a;
    }
    const b = second(input, path);
    return b.ok ? b : fail(path, expected, input);
  };

/** The listed fields; others are ignored, as Vercel returns many we don't use. */
export const object =
  <S extends Readonly<Record<string, Decoder<unknown>>>>(
    shape: S,
  ): Decoder<{ [K in keyof S]: Value<S[K]> }> =>
  (input, path) => {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
      return fail(path, 'an object', input);
    }
    const record = input as Record<string, unknown>;
    const fields = sequence(
      Object.keys(shape).map((key) => {
        const result = shape[key](record[key], `${path}.${key}`);
        return result.ok ? ok([key, result.value] as const) : result;
      }),
    );
    return fields.ok
      ? ok(Object.fromEntries(fields.value) as { [K in keyof S]: Value<S[K]> })
      : fields;
  };

/** The edge: the decoded value, or an error that says where it went wrong. */
export const decode = <T>(
  decoder: Decoder<T>,
  input: unknown,
  what: string,
  root = 'response',
): T => {
  const result = decoder(input, root);
  if (!result.ok) {
    throw new Error(`Unexpected ${what}: ${result.error}`);
  }
  return result.value;
};

/**
 * `{}` for an empty body. A body that isn't JSON is reported without any of
 * its text: `JSON.parse` quotes the start of it in its message, and Vercel's
 * responses contain secrets.
 */
export const parseJson = (text: string): unknown => {
  if (!text.trim()) {
    return {};
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('the response is not valid JSON');
  }
};
