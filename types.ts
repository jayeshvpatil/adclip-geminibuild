export interface ImageFile {
  base64: string;
  mimeType: string;
  url: string; // Object URL for preview
}

export const ASPECT_RATIOS = ['1:1', '16:9', '9:16'] as const;
export type AspectRatio = typeof ASPECT_RATIOS[number];
