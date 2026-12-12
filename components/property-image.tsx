"use client";

import Image from "next/image";
import { useState } from "react";

const fallbackImage = "/properties/placeholder.svg";

type PropertyImageProps = {
  src?: string;
  alt: string;
  sizes: string;
  className?: string;
};

export function PropertyImage({
  src,
  alt,
  sizes,
  className,
}: PropertyImageProps) {
  const [imageSrc, setImageSrc] = useState(src || fallbackImage);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="property-image-fallback"
        role="img"
        aria-label={`${alt} — ảnh đang được cập nhật`}
      >
        Ảnh đang được cập nhật
      </div>
    );
  }

  return (
    <Image
      className={className}
      src={imageSrc}
      alt={alt}
      fill
      sizes={sizes}
      onError={() => {
        if (imageSrc !== fallbackImage) {
          setImageSrc(fallbackImage);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}
