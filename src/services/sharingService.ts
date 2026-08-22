import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import { Share, Platform } from 'react-native';

export class SharingService {
  /**
   * Shares an image or media file using the native share sheet
   */
  static async shareImage(fileUri: string, dialogTitle = 'Share Vault Image'): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        // On web, open image in new tab or trigger download
        if (navigator.share && navigator.canShare) {
          try {
            const response = await fetch(fileUri);
            const blob = await response.blob();
            const file = new File([blob], 'vault_image.jpg', { type: blob.type || 'image/jpeg' });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({ files: [file], title: dialogTitle });
              return true;
            }
          } catch (e) {
            console.warn('Web navigator share failed:', e);
          }
        }
        window.open(fileUri, '_blank');
        return true;
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        throw new Error('Sharing is not available on this device');
      }

      await Sharing.shareAsync(fileUri, {
        dialogTitle,
        mimeType: 'image/jpeg',
        UTI: 'public.jpeg',
      });
      return true;
    } catch (err) {
      console.error('Failed to share image:', err);
      return false;
    }
  }

  /**
   * Shares text content (e.g. Note content or Checklist summary)
   */
  static async shareText(title: string, message: string): Promise<boolean> {
    try {
      const result = await Share.share({
        title,
        message: `${title ? `${title}\n\n` : ''}${message}`,
      });
      return result.action === Share.sharedAction;
    } catch (err) {
      console.error('Failed to share text:', err);
      return false;
    }
  }

  /**
   * Exports an encrypted vault backup string to a file and triggers the share sheet
   */
  static async exportEncryptedBackup(encryptedPayload: string, fileName = 'vault_backup.enc'): Promise<boolean> {
    try {
      if (Platform.OS === 'web' || !FileSystem.documentDirectory) {
        // Web download
        const blob = new Blob([encryptedPayload], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        return true;
      }

      const backupFilePath = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(backupFilePath, encryptedPayload, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(backupFilePath, {
          dialogTitle: 'Save / Export Encrypted Vault Backup',
          mimeType: 'application/octet-stream',
          UTI: 'public.data',
        });
      }
      return true;
    } catch (err) {
      console.error('Failed to export backup file:', err);
      return false;
    }
  }

  /**
   * Prompts user to pick an encrypted backup file from device storage
   */
  static async pickBackupFile(): Promise<string | null> {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return null;
      }

      const asset = result.assets[0];
      if (Platform.OS === 'web') {
        if (asset.file) {
          return await asset.file.text();
        }
        return null;
      }

      const content = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      return content;
    } catch (err) {
      console.error('Failed to pick backup file:', err);
      return null;
    }
  }
}
