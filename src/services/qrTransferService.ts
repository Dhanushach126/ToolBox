import { CryptoService } from './cryptoService';
import { QRTransferPayload } from '../types';
import { SHA256 } from 'crypto-es';

export class QRTransferService {
  /**
   * Encrypts and encodes an item payload into a secure QR-ready string
   */
  static generateEncryptedQRPayload(
    data: any,
    type: 'note' | 'checklist' | 'credential',
    encryptionKey: string
  ): string {
    const rawDataJson = JSON.stringify(data);
    const checksum = SHA256(rawDataJson).toString().substring(0, 8);

    const payload: QRTransferPayload = {
      version: 1,
      timestamp: Date.now(),
      type,
      data,
      checksum,
    };

    const encrypted = CryptoService.encryptObject(payload, encryptionKey);
    return `VAULT_QR:${encrypted}`;
  }

  /**
   * Decodes and decrypts a scanned QR string
   */
  static parseEncryptedQRPayload(
    scannedText: string,
    encryptionKey: string
  ): { success: boolean; payload?: QRTransferPayload; error?: string } {
    try {
      if (!scannedText.startsWith('VAULT_QR:')) {
        return { success: false, error: 'Invalid QR code. Not a Secure Vault transfer code.' };
      }

      const encryptedPart = scannedText.replace('VAULT_QR:', '');
      const decrypted = CryptoService.decryptObject<QRTransferPayload | null>(
        encryptedPart,
        encryptionKey,
        null
      );

      if (!decrypted || !decrypted.data || !decrypted.checksum) {
        return { success: false, error: 'Decryption failed. Incorrect master key or corrupted code.' };
      }

      // Verify checksum
      const rawDataJson = JSON.stringify(decrypted.data);
      const computedChecksum = SHA256(rawDataJson).toString().substring(0, 8);

      if (computedChecksum !== decrypted.checksum) {
        return { success: false, error: 'Checksum mismatch. QR code data was corrupted.' };
      }

      return { success: true, payload: decrypted };
    } catch (err) {
      console.error('QR parse error:', err);
      return { success: false, error: 'Failed to process QR code payload.' };
    }
  }
}
