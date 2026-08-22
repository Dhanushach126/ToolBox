import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

const MEDIA_DIRECTORY = (FileSystem.documentDirectory || '') + 'vault_media/';

export class FileService {
  private static isDirCreated = false;

  /**
   * Ensures the sandboxed media directory exists
   */
  static async ensureMediaDirectory(): Promise<string> {
    if (Platform.OS === 'web' || !FileSystem.documentDirectory) {
      return '';
    }

    if (!this.isDirCreated) {
      try {
        const dirInfo = await FileSystem.getInfoAsync(MEDIA_DIRECTORY);
        if (!dirInfo.exists) {
          await FileSystem.makeDirectoryAsync(MEDIA_DIRECTORY, { intermediates: true });
        }
        this.isDirCreated = true;
      } catch (err) {
        console.warn('Error ensuring media directory:', err);
      }
    }
    return MEDIA_DIRECTORY;
  }

  /**
   * Copies an external image from camera / gallery into the sandboxed vault directory
   */
  static async saveMediaToVault(sourceUri: string, originalFileName?: string): Promise<{ localUri: string; fileName: string; size: number }> {
    if (Platform.OS === 'web' || !FileSystem.documentDirectory) {
      return {
        localUri: sourceUri,
        fileName: originalFileName || `img_${Date.now()}.jpg`,
        size: 0,
      };
    }

    try {
      await this.ensureMediaDirectory();
      const ext = sourceUri.split('.').pop()?.split('?')[0] || 'jpg';
      const cleanExt = ext.length > 5 ? 'jpg' : ext;
      const fileName = `vault_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${cleanExt}`;
      const destinationUri = `${MEDIA_DIRECTORY}${fileName}`;

      await FileSystem.copyAsync({
        from: sourceUri,
        to: destinationUri,
      });

      const fileInfo = await FileSystem.getInfoAsync(destinationUri);
      return {
        localUri: destinationUri,
        fileName,
        size: fileInfo.exists && typeof fileInfo.size === 'number' ? fileInfo.size : 0,
      };
    } catch (err) {
      console.error('Failed to copy media into vault:', err);
      return {
        localUri: sourceUri,
        fileName: originalFileName || `img_${Date.now()}.jpg`,
        size: 0,
      };
    }
  }

  /**
   * Deletes a media file from the sandboxed vault directory
   */
  static async deleteMediaFile(uri: string): Promise<boolean> {
    if (Platform.OS === 'web' || !uri || !FileSystem.documentDirectory) return true;

    try {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(uri, { idempotent: true });
      }
      return true;
    } catch (err) {
      console.warn('Failed to delete media file:', err);
      return false;
    }
  }

  /**
   * Reads a file as base64 string (useful for encrypted vault backup)
   */
  static async readFileAsBase64(uri: string): Promise<string | null> {
    if (Platform.OS === 'web' || !uri || !FileSystem.documentDirectory) return null;
    try {
      return await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
    } catch (err) {
      console.warn('Failed to read file as Base64:', err);
      return null;
    }
  }

  /**
   * Writes base64 string back to a file in the vault
   */
  static async writeBase64ToVault(base64Data: string, extension = 'jpg'): Promise<string | null> {
    if (Platform.OS === 'web' || !FileSystem.documentDirectory) return null;
    try {
      await this.ensureMediaDirectory();
      const fileName = `restored_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${extension}`;
      const fileUri = `${MEDIA_DIRECTORY}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, base64Data, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return fileUri;
    } catch (err) {
      console.error('Failed to write Base64 file:', err);
      return null;
    }
  }
}
