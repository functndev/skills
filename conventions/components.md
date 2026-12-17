---
paths:
  - 'src/**/*.tsx'
---

# Components

Depends on: styling

## Rules

- Server components by default; `'use client'` only for browser APIs, handlers or hooks.
- **Single-element components** type props as `ComponentProps<'tag'>` (from `react`, not `HTMLAttributes`) plus their own, and spread the rest onto the element: `{...props}` first, then the component's own attributes, then `className` last in `cn()`. `Omit` props the component controls.
- Wrappers take the wrapped component's props (`ComponentProps<typeof X>`).
- Don't spread props in multi-element components or components taking CMS data (spreading would render `_id`/`_type`).
- **Designs:** use the shared components (buttons, pills, icon buttons…) and text styles as they are; consistency beats matching small prototype differences. Override via `className` only when the design clearly intends a different look, and note it in the PR.
- **Handover HTML** gives behaviour and semantics, not structure: rebuild it with our components, tokens and breakpoints.

## Example

```tsx
type OverlinePillProps = ComponentProps<'span'> & {
  size?: 'md' | 'sm';
};

export function OverlinePill({
  size = 'md',
  className,
  children,
  ...props
}: OverlinePillProps) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center uppercase',
        size === 'md' && 'text-label-sharp-medium-md h-11 px-4',
        size === 'sm' && 'text-label-sharp-medium-sm h-8 px-3',
        className,
      )}
    >
      {children}
    </span>
  );
}
```
