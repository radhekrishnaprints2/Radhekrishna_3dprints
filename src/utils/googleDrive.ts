/**
 * Converts a standard Google Drive share link into a direct web-embeddable image URL.
 * Works for both '/file/d/FILE_ID/view' and '?id=FILE_ID' formats.
 */
export const getGoogleDriveEmbedUrl = (url: string): string => {
  if (!url) return '';
  
  const trimmed = url.trim();

  // Pattern 1: /file/d/FILE_ID/view
  const fileDMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileDMatch && fileDMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${fileDMatch[1]}`;
  }

  // Pattern 2: ?id=FILE_ID or &id=FILE_ID
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${idMatch[1]}`;
  }

  // Pattern 3: already a direct image preview URL or Google User Content
  if (trimmed.includes('lh3.googleusercontent.com') || trimmed.includes('drive.google.com/uc')) {
    return trimmed;
  }

  // Fallback to original URL
  return trimmed;
};
