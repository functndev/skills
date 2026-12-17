/** ANSI styling, off unless enabled; pure. */
const CODES: Readonly<Record<string, string>> = {
  bold: '1',
  dim: '2',
  '-': '31', // red
  '+': '32', // green
  '~': '33', // yellow
  '!': '35', // magenta
  orange: '38;5;208', // 256-color palette
  'orange-bold': '1;38;5;208',
  'orange-dim': '2;38;5;208',
};

export const painter =
  (enabled: boolean) =>
  (style: string, text: string): string =>
    enabled && style in CODES
      ? `\u001b[${CODES[style]}m${text}\u001b[0m`
      : text;

export type Row = { text: string; style: string };

/** Rows in a box with a two-space margin; the border takes the `border` style. */
export const box = (
  rows: readonly Row[],
  paint: ReturnType<typeof painter>,
  border = 'orange',
): string[] => {
  const width = Math.max(...rows.map(({ text }) => text.length));
  const rule = '─'.repeat(width + 2);
  return [
    paint(border, `  ┌${rule}┐`),
    ...rows.map(
      ({ text, style }) =>
        `${paint(border, '  │ ')}${paint(style, text.padEnd(width))}${paint(border, ' │')}`,
    ),
    paint(border, `  └${rule}┘`),
  ];
};
