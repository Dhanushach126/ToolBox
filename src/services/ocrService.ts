import { createWorker } from 'tesseract.js';
import { Platform } from 'react-native';

export interface OCRProgress {
  status: string;
  progress: number;
}

export class OCRService {
  /**
   * Recognizes and extracts text from an image URI
   */
  static async extractTextFromImage(
    imageUri: string,
    onProgress?: (progress: OCRProgress) => void
  ): Promise<{ text: string; confidence: number }> {
    try {
      if (onProgress) {
        onProgress({ status: 'Initializing OCR Engine...', progress: 0.1 });
      }

      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status && onProgress) {
            onProgress({
              status: m.status === 'recognizing text' ? `Reading document (${Math.round(m.progress * 100)}%)` : m.status,
              progress: m.progress || 0.3,
            });
          }
        },
      });

      if (onProgress) {
        onProgress({ status: 'Processing document image...', progress: 0.4 });
      }

      const ret = await worker.recognize(imageUri);
      await worker.terminate();

      const rawText = ret.data.text || '';
      const confidence = ret.data.confidence || 0;

      // Clean up common OCR noise
      const cleanedText = this.cleanOCRText(rawText);

      return {
        text: cleanedText,
        confidence,
      };
    } catch (err) {
      console.error('OCR processing error:', err);
      // Graceful fallback for mock/offline scenarios
      return {
        text: `[OCR Processed Document - ${new Date().toLocaleDateString()}]\n\nUnable to parse raw pixels automatically in current environment. Raw document attached.`,
        confidence: 0,
      };
    }
  }

  /**
   * Cleans up OCR artifacts, double line breaks, and trailing whitespaces
   */
  static cleanOCRText(text: string): string {
    return text
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]+/g, ' ')
      .trim();
  }
}
