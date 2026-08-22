import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export class SecureStorageService {
  private static isSecureStoreAvailable: boolean | null = null;

  private static async checkAvailability(): Promise<boolean> {
    if (this.isSecureStoreAvailable !== null) return this.isSecureStoreAvailable;
    try {
      if (Platform.OS === 'web') {
        this.isSecureStoreAvailable = false;
        return false;
      }
      this.isSecureStoreAvailable = await SecureStore.isAvailableAsync();
      return this.isSecureStoreAvailable;
    } catch {
      this.isSecureStoreAvailable = false;
      return false;
    }
  }

  /**
   * Stores a key-value pair in hardware SecureStore or persistent storage
   */
  static async setItem(key: string, value: string): Promise<void> {
    try {
      const isAvailable = await this.checkAvailability();
      if (isAvailable) {
        await SecureStore.setItemAsync(key, value, {
          keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
        });
      } else {
        await AsyncStorage.setItem(`@vault_${key}`, value);
      }
    } catch (err) {
      console.warn(`SecureStore write fallback for key ${key}:`, err);
      await AsyncStorage.setItem(`@vault_${key}`, value);
    }
  }

  /**
   * Retrieves a key-value pair
   */
  static async getItem(key: string): Promise<string | null> {
    try {
      const isAvailable = await this.checkAvailability();
      if (isAvailable) {
        const val = await SecureStore.getItemAsync(key);
        if (val !== null) return val;
      }
      return await AsyncStorage.getItem(`@vault_${key}`);
    } catch (err) {
      console.warn(`SecureStore read fallback for key ${key}:`, err);
      return await AsyncStorage.getItem(`@vault_${key}`);
    }
  }

  /**
   * Deletes a key-value pair
   */
  static async deleteItem(key: string): Promise<void> {
    try {
      const isAvailable = await this.checkAvailability();
      if (isAvailable) {
        await SecureStore.deleteItemAsync(key);
      }
      await AsyncStorage.removeItem(`@vault_${key}`);
    } catch (err) {
      console.warn(`SecureStore delete fallback for key ${key}:`, err);
      await AsyncStorage.removeItem(`@vault_${key}`);
    }
  }
}
