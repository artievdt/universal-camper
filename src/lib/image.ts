export const getImageSrc = (image?: string | null): string => {
  if (!image) return '';

  const src = image.trim();

  if (!src) return '';

  // Extract base64 data URI if it is incorrectly prefixed with a storage URL.
  const dataUriIndex = src.indexOf('data:image/');

  if (dataUriIndex !== -1) {
    return src.slice(dataUriIndex);
  }

  // Already a valid URL.
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }

  // Raw base64 image.
  if (/^[A-Za-z0-9+/]+={0,2}$/.test(src) && src.length > 100) {
    return `data:image/jpeg;base64,${src}`;
  }

  return src;
};
