'use client';

import Image from 'next/image';
import { isDataUri, isProxiedStorageUrl } from '@/lib/image';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  loading?: 'eager' | 'lazy';
  sizes?: string;
  onError?: () => void;
}

export function SafeImage({
  src,
  alt,
  className = '',
  priority = false,
  loading = 'lazy',
  sizes = '100vw',
  onError,
}: SafeImageProps) {
  if (!src) return null;

  if (isProxiedStorageUrl(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        loading={priority ? undefined : loading}
        sizes={sizes}
        onError={onError}
        className={className}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : loading}
      decoding="async"
      referrerPolicy={isDataUri(src) ? undefined : 'no-referrer'}
      onError={onError}
      className={`h-full w-full ${className}`}
    />
  );
}
