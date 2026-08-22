import { create } from 'zustand';
import { CryptoService } from '../services/cryptoService';
import { SecureStorageService } from '../services/secureStorage';
import { BiometricService, BiometricStatus } from '../services/biometricService';

interface AuthState {
  isInitialized: boolean;
  isUnlocked: boolean;
  isPinSet: boolean;
  pinSalt: string | null;
  pinHash: string | null;
  isBiometricsEnabled: boolean;
  biometricStatus: BiometricStatus;
  autoLockMinutes: number; // 0 = Immediate, 1, 5, 15, -1 = never
  isPrivacyShieldEnabled: boolean;
  lastActiveTimestamp: number;
  sessionEncryptionKey: string;

  initSecurity: () => Promise<void>;
  setupPin: (newPin: string) => Promise<boolean>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  unlockWithBiometrics: () => Promise<boolean>;
  lock: () => void;
  changePin: (oldPin: string, newPin: string) => Promise<boolean>;
  toggleBiometrics: (enabled: boolean) => Promise<void>;
  setAutoLockMinutes: (minutes: number) => Promise<void>;
  setPrivacyShield: (enabled: boolean) => Promise<void>;
  updateActivity: () => void;
  checkAutoLock: () => void;
}

const STORAGE_KEYS = {
  PIN_HASH: 'vault_sec_pin_hash',
  PIN_SALT: 'vault_sec_pin_salt',
  BIOMETRICS: 'vault_sec_biometrics',
  AUTO_LOCK: 'vault_sec_autolock',
  PRIVACY_SHIELD: 'vault_sec_privacy_shield',
};

export const useAuthStore = create<AuthState>((set, get) => ({
  isInitialized: false,
  isUnlocked: false,
  isPinSet: false,
  pinSalt: null,
  pinHash: null,
  isBiometricsEnabled: false,
  biometricStatus: { isSupported: false, isEnrolled: false, biometryType: 'None' },
  autoLockMinutes: 0, // default immediate on background
  isPrivacyShieldEnabled: true,
  lastActiveTimestamp: Date.now(),
  sessionEncryptionKey: '',

  initSecurity: async () => {
    try {
      const pinHash = await SecureStorageService.getItem(STORAGE_KEYS.PIN_HASH);
      const pinSalt = await SecureStorageService.getItem(STORAGE_KEYS.PIN_SALT);
      const bioPref = await SecureStorageService.getItem(STORAGE_KEYS.BIOMETRICS);
      const autoLockVal = await SecureStorageService.getItem(STORAGE_KEYS.AUTO_LOCK);
      const shieldVal = await SecureStorageService.getItem(STORAGE_KEYS.PRIVACY_SHIELD);

      const bioStatus = await BiometricService.checkStatus();
      const isPinSet = Boolean(pinHash && pinSalt);
      const isBiometricsEnabled = bioPref === 'true' && bioStatus.isEnrolled;
      const autoLockMinutes = autoLockVal !== null ? parseInt(autoLockVal, 10) : 0;
      const isPrivacyShieldEnabled = shieldVal !== null ? shieldVal === 'true' : true;

      set({
        isInitialized: true,
        isPinSet,
        pinHash,
        pinSalt,
        isBiometricsEnabled,
        biometricStatus: bioStatus,
        autoLockMinutes,
        isPrivacyShieldEnabled,
        isUnlocked: !isPinSet, // if no pin configured yet, unlocked for onboarding
        sessionEncryptionKey: !isPinSet ? 'DEFAULT_INITIAL_KEY' : '',
        lastActiveTimestamp: Date.now(),
      });
    } catch (err) {
      console.error('Failed to init security store:', err);
      set({ isInitialized: true, isUnlocked: true });
    }
  },

  setupPin: async (newPin: string): Promise<boolean> => {
    try {
      const salt = CryptoService.generateSalt(16);
      const hash = CryptoService.hashPin(newPin, salt);

      await SecureStorageService.setItem(STORAGE_KEYS.PIN_HASH, hash);
      await SecureStorageService.setItem(STORAGE_KEYS.PIN_SALT, salt);

      // Session encryption key derived from PIN and salt
      const sessionKey = hash;

      set({
        isPinSet: true,
        pinHash: hash,
        pinSalt: salt,
        isUnlocked: true,
        sessionEncryptionKey: sessionKey,
        lastActiveTimestamp: Date.now(),
      });
      return true;
    } catch (err) {
      console.error('Error setting up PIN:', err);
      return false;
    }
  },

  unlockWithPin: async (pin: string): Promise<boolean> => {
    const { pinHash, pinSalt } = get();
    if (!pinHash || !pinSalt) return false;

    const isValid = CryptoService.verifyPin(pin, pinSalt, pinHash);
    if (isValid) {
      set({
        isUnlocked: true,
        sessionEncryptionKey: pinHash,
        lastActiveTimestamp: Date.now(),
      });
      return true;
    }
    return false;
  },

  unlockWithBiometrics: async (): Promise<boolean> => {
    const { isBiometricsEnabled, pinHash } = get();
    if (!isBiometricsEnabled || !pinHash) return false;

    const success = await BiometricService.authenticate('Authenticate to unlock your Secure Vault');
    if (success) {
      set({
        isUnlocked: true,
        sessionEncryptionKey: pinHash,
        lastActiveTimestamp: Date.now(),
      });
      return true;
    }
    return false;
  },

  lock: () => {
    const { isPinSet } = get();
    if (isPinSet) {
      set({
        isUnlocked: false,
        sessionEncryptionKey: '',
      });
    }
  },

  changePin: async (oldPin: string, newPin: string): Promise<boolean> => {
    const { pinHash, pinSalt } = get();
    if (!pinHash || !pinSalt) return false;

    const isValid = CryptoService.verifyPin(oldPin, pinSalt, pinHash);
    if (!isValid) return false;

    return await get().setupPin(newPin);
  },

  toggleBiometrics: async (enabled: boolean) => {
    await SecureStorageService.setItem(STORAGE_KEYS.BIOMETRICS, enabled ? 'true' : 'false');
    set({ isBiometricsEnabled: enabled });
  },

  setAutoLockMinutes: async (minutes: number) => {
    await SecureStorageService.setItem(STORAGE_KEYS.AUTO_LOCK, minutes.toString());
    set({ autoLockMinutes: minutes });
  },

  setPrivacyShield: async (enabled: boolean) => {
    await SecureStorageService.setItem(STORAGE_KEYS.PRIVACY_SHIELD, enabled ? 'true' : 'false');
    set({ isPrivacyShieldEnabled: enabled });
  },

  updateActivity: () => {
    set({ lastActiveTimestamp: Date.now() });
  },

  checkAutoLock: () => {
    const { isUnlocked, isPinSet, autoLockMinutes, lastActiveTimestamp } = get();
    if (!isUnlocked || !isPinSet) return;
    if (autoLockMinutes === -1) return; // Never auto-lock

    const elapsedMs = Date.now() - lastActiveTimestamp;
    const limitMs = autoLockMinutes * 60 * 1000;

    if (elapsedMs >= limitMs) {
      get().lock();
    }
  },
}));
