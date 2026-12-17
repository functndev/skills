import { createDataAttribute } from 'next-sanity';
import Image from 'next/image';
import { ComponentProps } from 'react';
import { cn } from '@/lib/cn';
import {
  getHotspotObjectPosition,
  getSanityImageSource,
} from '@/lib/media/sanity-image';
import { SanityPartial } from '@/lib/types/sanity.types';
import { STUDIO_BASE_PATH } from '@/sanity/constants';

type SanityImageLayoutProps =
  /**
   * Fills its parent with `object-fit: cover`, positioned on the hotspot. The
   * parent sets the size and needs `position: relative`. Use it for heroes and
   * for boxes whose aspect ratio changes between breakpoints.
   */
  | { layout: 'cover'; sizes: string; aspectRatio?: never }
  /**
   * A fixed aspect ratio that scales with its width. Sanity crops the source
   * to the ratio around the hotspot, so no pixels are hidden by CSS.
   */
  | { layout: 'aspect'; aspectRatio: number; sizes: string }
  /** Keeps the ratio of the editor's crop and scales with its width. */
  | { layout?: 'intrinsic'; sizes?: string; aspectRatio?: never };

/** The `next/image` props that are derived from `media` and `layout`. */
type DerivedImageProps =
  | 'src'
  | 'alt'
  | 'width'
  | 'height'
  | 'fill'
  | 'sizes'
  | 'preload'
  | 'placeholder'
  | 'blurDataURL'
  | 'unoptimized';

type SanityImageProps = SanityImageLayoutProps &
  Omit<ComponentProps<typeof Image>, DerivedImageProps> & {
    media: SanityPartial<'mediaImage'>;
    /**
     * Preloads the image at high priority. Use it for the largest image above
     * the fold.
     */
    preload?: boolean;
    /**
     * Shows the blurred low-quality placeholder from Sanity while loading. On
     * by default. Turn it off for images with transparency, such as logos,
     * where the placeholder would show behind the image.
     */
    blur?: boolean;
    /** Renders `alt=""` instead of the image's alt text, for images that carry no information. */
    decorative?: boolean;
  };

export function SanityImage({
  media,
  layout = 'intrinsic',
  aspectRatio,
  sizes,
  className,
  style,
  preload,
  fetchPriority = preload ? 'high' : undefined,
  blur = true,
  decorative = false,
  ...props
}: SanityImageProps) {
  const source = getSanityImageSource(media.image, { aspectRatio });

  if (!source) {
    return null;
  }

  // Images without alt text carry no stega string, so the overlay is linked to
  // the image document explicitly.
  const dataSanity = createDataAttribute({
    baseUrl: STUDIO_BASE_PATH,
    id: media._id,
    type: media._type,
    path: 'image',
  }).toString();

  const lqip = media.image?.asset?.metadata?.lqip;
  const placeholder =
    blur && lqip && !source.unoptimized
      ? ({ placeholder: 'blur', blurDataURL: lqip } as const)
      : {};

  if (layout === 'cover') {
    return (
      <Image
        data-sanity={dataSanity}
        {...props}
        fill
        src={source.src}
        alt={decorative ? '' : (media.altText ?? '')}
        sizes={sizes}
        preload={preload}
        fetchPriority={fetchPriority}
        unoptimized={source.unoptimized}
        className={cn('object-cover', className)}
        style={{
          objectPosition: getHotspotObjectPosition(media.image),
          ...style,
        }}
        {...placeholder}
      />
    );
  }

  return (
    <Image
      data-sanity={dataSanity}
      {...props}
      src={source.src}
      width={source.width}
      height={source.height}
      alt={decorative ? '' : (media.altText ?? '')}
      sizes={sizes}
      preload={preload}
      fetchPriority={fetchPriority}
      unoptimized={source.unoptimized}
      className={cn('h-auto w-full', className)}
      style={style}
      {...placeholder}
    />
  );
}
