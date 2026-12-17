import { getImageDimensions } from '@sanity/asset-utils';
import {
  type SanityImageObject,
  createImageUrlBuilder,
} from '@sanity/image-url';
import { publicEnv } from '@/public-env';

/**
 * Sanity images are delivered in two stages:
 *
 * 1. The Sanity image CDN applies the geometry: the editor's crop, and for
 *    fixed aspect ratios a crop centred on the hotspot. This is baked into the
 *    source URL built here.
 * 2. Vercel Image Optimization (`next/image`, `/_next/image`) resizes that
 *    source to each `srcset` width, picks AVIF/WebP and caches the result.
 *    Its URL API only takes a width and a quality, which is why the geometry
 *    has to be done by Sanity.
 *
 * Each image (per aspect ratio) has exactly one source URL, so Vercel fetches
 * it from Sanity once and serves every width from its own cache.
 */

const imageUrlBuilder = createImageUrlBuilder({
  projectId: publicEnv.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: publicEnv.NEXT_PUBLIC_SANITY_DATASET,
});

// The source is re-encoded by Vercel, so it's kept close to lossless and only
// as large as the largest `deviceSizes` entry in `next.config.ts`.
const SOURCE_QUALITY = 90;
const MAX_SOURCE_WIDTH = 2560;

// Animated GIFs and SVGs are served as uploaded, without any transformation.
const UNOPTIMIZED_MIME_TYPES = new Set(['image/svg+xml', 'image/gif']);

/** The image fields read from a Sanity image object. */
export type SanityImageInput = {
  asset?: {
    _id: string;
    url: string | null;
    mimeType?: string | null;
  } | null;
  crop?: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  } | null;
  hotspot?: {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
  } | null;
};

export type SanityImageSource = {
  src: string;
  width: number;
  height: number;
  unoptimized: boolean;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function getCropInsets(image: SanityImageInput) {
  return {
    top: image.crop?.top ?? 0,
    bottom: image.crop?.bottom ?? 0,
    left: image.crop?.left ?? 0,
    right: image.crop?.right ?? 0,
  };
}

function toImageObject(
  image: SanityImageInput & { asset: { _id: string } },
): SanityImageObject {
  const { hotspot } = image;

  return {
    asset: { _id: image.asset._id },
    crop: getCropInsets(image),
    hotspot:
      hotspot?.x != null &&
      hotspot.y != null &&
      hotspot.width != null &&
      hotspot.height != null
        ? {
            x: hotspot.x,
            y: hotspot.y,
            width: hotspot.width,
            height: hotspot.height,
          }
        : undefined,
  };
}

/** The pixel dimensions of the image after the editor's crop. */
export function getCroppedDimensions(
  image: SanityImageInput & { asset: { _id: string } },
) {
  const { width, height } = getImageDimensions(image.asset._id);
  const crop = getCropInsets(image);

  return {
    width: Math.round(width * (1 - crop.left - crop.right)),
    height: Math.round(height * (1 - crop.top - crop.bottom)),
  };
}

/**
 * Builds the source URL and intrinsic dimensions to pass to `next/image`.
 *
 * Without `aspectRatio` the image keeps the ratio of the editor's crop. With
 * it, Sanity crops to that ratio around the hotspot, inside the editor's crop.
 */
export function getSanityImageSource(
  image: SanityImageInput | null | undefined,
  { aspectRatio }: { aspectRatio?: number } = {},
): SanityImageSource | null {
  const asset = image?.asset;
  if (!image || !asset?._id || !asset.url) return null;

  const withAsset = { ...image, asset };

  if (asset.mimeType && UNOPTIMIZED_MIME_TYPES.has(asset.mimeType)) {
    const { width, height } = getImageDimensions(asset._id);
    return { src: asset.url, width, height, unoptimized: true };
  }

  const cropped = getCroppedDimensions(withAsset);
  const builder = imageUrlBuilder
    .image(toImageObject(withAsset))
    .quality(SOURCE_QUALITY);

  if (aspectRatio) {
    // Never upscale: the ratio crop has to fit inside the editor's crop.
    const width = Math.min(
      MAX_SOURCE_WIDTH,
      cropped.width,
      Math.floor(cropped.height * aspectRatio),
    );
    const height = Math.round(width / aspectRatio);

    return {
      src: builder.width(width).height(height).url(),
      width,
      height,
      unoptimized: false,
    };
  }

  if (cropped.width > MAX_SOURCE_WIDTH) {
    return {
      src: builder.width(MAX_SOURCE_WIDTH).url(),
      width: MAX_SOURCE_WIDTH,
      height: Math.round((cropped.height / cropped.width) * MAX_SOURCE_WIDTH),
      unoptimized: false,
    };
  }

  return { src: builder.url(), ...cropped, unoptimized: false };
}

/**
 * The centre of the hotspot as fractions (0–1) of the editor's crop. Sanity
 * stores the hotspot relative to the uncropped image, so it's converted.
 */
export function getHotspotPosition(
  image: SanityImageInput | null | undefined,
): { x: number; y: number } | null {
  const hotspot = image?.hotspot;
  if (!image || hotspot?.x == null || hotspot.y == null) return null;

  const crop = getCropInsets(image);

  return {
    x: clamp((hotspot.x - crop.left) / (1 - crop.left - crop.right)),
    y: clamp((hotspot.y - crop.top) / (1 - crop.top - crop.bottom)),
  };
}

/**
 * The hotspot as a CSS `object-position`, for images rendered with
 * `object-fit: cover`. The hotspot then sits at the same fraction of the box
 * as of the image.
 */
export function getHotspotObjectPosition(
  image: SanityImageInput | null | undefined,
): string | undefined {
  const position = getHotspotPosition(image);
  if (!position) return undefined;

  return `${(position.x * 100).toFixed(2)}% ${(position.y * 100).toFixed(2)}%`;
}

/**
 * A 1200×630 Open Graph image cropped around the hotspot. It's served straight
 * from the Sanity CDN, because crawlers fetch a single fixed size.
 */
export function getSanityOpenGraphImage(
  image: SanityImageInput | null | undefined,
): { url: string; width: number; height: number } | null {
  const asset = image?.asset;
  if (!image || !asset?._id) return null;

  const width = 1200;
  const height = 630;

  return {
    url: imageUrlBuilder
      .image(toImageObject({ ...image, asset }))
      .width(width)
      .height(height)
      .quality(80)
      .url(),
    width,
    height,
  };
}
