/**
 * Extracts the Figma FILE_KEY from a Figma URL
 * Supports formats:
 * - https://www.figma.com/file/{FILE_KEY}/...
 * - https://www.figma.com/design/{FILE_KEY}/...
 * - https://figma.com/file/{FILE_KEY}/...
 */
export function extractFigmaFileKey(url: string): string | null {
  try {
    // Remove trailing slashes and query params
    const cleanUrl = url.trim().split("?")[0].replace(/\/$/, "");
    
    // Match patterns like /file/{FILE_KEY} or /design/{FILE_KEY}
    const patterns = [
      /\/file\/([a-zA-Z0-9]+)/,
      /\/design\/([a-zA-Z0-9]+)/,
    ];

    for (const pattern of patterns) {
      const match = cleanUrl.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  } catch (error) {
    return null;
  }
}
