export const getImageSrc = (image?: string | null): string => {
  if (!image || typeof image !== 'string') return '';

  const src = image.trim();
  if (!src) return '';

  // Backend sometimes prefixes base64 data URIs with its storage domain.
  const dataUriIndex = src.indexOf('data:image/');
  if (dataUriIndex !== -1) {
    const uri = src.slice(dataUriIndex);
    return uri;
  }

  // Raw base64 image string.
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

  // Safe HTTP/HTTPS or relative local asset path.
  if (src.startsWith('https://') || src.startsWith('http://') || src.startsWith('/')) {
    return src;
  }

  return '';
};

export function isDataUri(src: string): boolean {
  return src.startsWith('data:image/');
}

export function hasImageExtension(url: string): boolean {
  try {
    const pathname = new URL(url).pathname;
    return /\.(jpe?g|png|webp|avif|gif)$/i.test(pathname);
  } catch {
    return /\.(jpe?g|png|webp|avif|gif)(?:$|\?)/i.test(url);
  }
}
