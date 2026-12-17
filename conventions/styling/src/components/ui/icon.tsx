import type { ComponentType, SVGProps } from 'react';
import { cn } from '@/lib/cn';

type IconProps = {
  /** An icon component from the project's icon library, e.g. `RiArrowRightLine`. */
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Only for icons that carry meaning on their own; decorative icons stay hidden. */
  label?: string;
  className?: string;
};

/** Renders an icon at the surrounding font size, hidden from assistive tech unless labelled. */
export function Icon({ icon: IconComponent, label, className }: IconProps) {
  return (
    <IconComponent
      className={cn('size-[1em] shrink-0', className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      focusable="false"
    />
  );
}
