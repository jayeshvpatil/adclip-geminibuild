
import type { ImageFile } from '../types';

/**
 * Converts a File object to a base64 string and extracts its MIME type.
 * @param file The File object to convert.
 * @returns A promise that resolves to an object containing the base64 string and mimeType.
 */
export const fileToBase64 = (file: File): Promise<Omit<ImageFile, 'url'>> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      const mimeType = result.split(';')[0].split(':')[1];
      if (base64 && mimeType) {
        resolve({ base64, mimeType });
      } else {
        reject(new Error("Failed to parse file data."));
      }
    };
    reader.onerror = error => reject(error);
  });
};
