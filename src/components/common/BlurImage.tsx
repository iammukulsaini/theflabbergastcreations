"use client";

import Image, { type ImageProps } from "next/image";

const DARK_SHIMMER_BLUR =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjI0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmV0IGZpbGw9IiMxNDE0MTYiLz48cmVjdCB3aWR0aD0iMzIwIiBoZWlnaHQ9IjI0MCIgZmlsbD0iIzE0MTQxNiIvPjwvc3ZnPg==";

export function BlurImage({
  alt,
  className = "",
  ...props
}: ImageProps) {
  return (
    <Image
      alt={alt}
      placeholder="blur"
      blurDataURL={DARK_SHIMMER_BLUR}
      className={className}
      {...props}
    />
  );
}
