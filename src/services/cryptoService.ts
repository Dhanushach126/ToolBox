import { AES, SHA256, Utf8 } from 'crypto-es';

// Internal fallback secret key combined with device master key
const DEFAULT_KEY_SALT = 'VAULT_MASTER_APP_SALT_SECURE_V1';

export class CryptoService {
  /**
   * Generates a random cryptographic salt hex string
   */
  static generateSalt(length = 16): string {
    const chars = '0123456789abcdef';
    let salt = '';
    for (let i = 0; i < length; i++) {
      salt += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return salt;
  }

  /**
   * Hashes a PIN with a salt using SHA-256
   */
  static hashPin(pin: string, salt: string): string {
    return SHA256(pin + ':' + salt + ':' + DEFAULT_KEY_SALT).toString();
  }

  /**
   * Verifies a user-entered PIN against stored salted hash
   */
  static verifyPin(pin: string, salt: string, storedHash: string): boolean {
    const computed = this.hashPin(pin, salt);
    return computed === storedHash;
  }

  /**
   * Encrypts plaintext data using AES-256 with a provided or default master key
   */
  static encrypt(plainText: string, secretKey: string): string {
    try {
      if (!plainText) return '';
      const key = secretKey || DEFAULT_KEY_SALT;
      return AES.encrypt(plainText, key).toString();
    } catch (error) {
      console.error('Encryption error:', error);
      return plainText;
    }
  }

  /**
   * Decrypts AES-256 ciphertext
   */
  static decrypt(cipherText: string, secretKey: string): string {
    try {
      if (!cipherText) return '';
      const key = secretKey || DEFAULT_KEY_SALT;
      const bytes = AES.decrypt(cipherText, key);
      const decrypted = bytes.toString(Utf8);
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      return cipherText;
    }
  }

  /**
   * Serializes and encrypts an entire object / array
   */
  static encryptObject<T>(obj: T, secretKey: string): string {
    const json = JSON.stringify(obj);
    return this.encrypt(json, secretKey);
  }

  /**
   * Decrypts ciphertext and deserializes into an object / array
   */
  static decryptObject<T>(cipherText: string, secretKey: string, fallback: T): T {
    try {
      if (!cipherText) return fallback;
      const decryptedJson = this.decrypt(cipherText, secretKey);
      if (!decryptedJson || typeof decryptedJson !== 'string') return fallback;
      const trimmed = decryptedJson.trim();
      if (!trimmed || (!trimmed.startsWith('{') && !trimmed.startsWith('['))) {
        return fallback;
      }
      return JSON.parse(trimmed) as T;
    } catch {
      return fallback;
    }
  }
}
