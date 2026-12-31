export const getImageSrc = (image?: string | null): string => {
  if (!image || typeof image !== 'string') return '';

  const src = image.trim();
  if (!src) return '';

  const dataUriIndex = src.indexOf('data:image/');
  if (dataUriIndex !== -1) {
    return src.slice(dataUriIndex);
  }

  if (src.startsWith('/9j/')) {
    return `data:image/jpeg;base64,${src}`;
  }
  if (src.startsWith('iVBOR')) {
    return `data:image/png;base64,${src}`;
  }
  if (src.startsWith('R0lGOD')) {
    return `data:image/gif;base64,${src}`;
  }
  if (/^[A-Za-z0-9+/]+={0,2}$/.test(src) && src.length > 100) {
    return `data:image/jpeg;base64,${src}`;
  }

  if (src.startsWith('https://') || src.startsWith('http://') || src.startsWith('/')) {
    return src;
  }

  return '';
};

export function isDataUri(src: string): boolean {
  return src.startsWith('data:image/');
}

export function isProxiedStorageUrl(src: string): boolean {
  if (!src || isDataUri(src)) return false;
  if (src.startsWith('/')) return true;
  try {
    const parsed = new URL(src);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'api-universal.evdtechnology.com' &&
      parsed.pathname.startsWith('/storage/')
    );
  } catch {
    return false;
  }
}

export function hasImageExtension(url: string): boolean {
  try {
    const pathname = new URL(url).pathname;
    return /\.(jpe?g|png|webp|avif|gif)$/i.test(pathname);
  } catch {
    return /\.(jpe?g|png|webp|avif|gif)(?:$|\?)/i.test(url);
  }
}
