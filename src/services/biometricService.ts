import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export interface BiometricStatus {
  isSupported: boolean;
  isEnrolled: boolean;
  biometryType: string;
}

export class BiometricService {
  /**
   * Checks if device supports biometric authentication and has enrolled credentials
   */
  static async checkStatus(): Promise<BiometricStatus> {
    if (Platform.OS === 'web') {
      return { isSupported: false, isEnrolled: false, biometryType: 'None' };
    }

    try {
      const isSupported = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

      let biometryType = 'Biometrics';
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        biometryType = 'Face ID / Face Recognition';
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        biometryType = 'Touch ID / Fingerprint';
      } else if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        biometryType = 'Iris Recognition';
      }

      return {
        isSupported,
        isEnrolled,
        biometryType,
      };
    } catch (err) {
      console.warn('Biometric status check failed:', err);
      return { isSupported: false, isEnrolled: false, biometryType: 'None' };
    }
  }

  /**
   * Prompts user for biometric authentication
   */
  static async authenticate(promptMessage = 'Unlock your Secure Vault'): Promise<boolean> {
    if (Platform.OS === 'web') return false;

    try {
      const status = await this.checkStatus();
      if (!status.isSupported || !status.isEnrolled) {
        return false;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel: 'Use PIN',
        fallbackLabel: 'Use PIN',
        disableDeviceFallback: true,
      });

      return result.success;
    } catch (err) {
      console.warn('Biometric authentication failed:', err);
      return false;
    }
  }
}
