import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Vibration,
  StatusBar,
} from 'react-native';
import { Lock, Fingerprint, Delete, Shield, KeyRound, Check } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useVaultStore } from '../../store/useVaultStore';

interface LockScreenProps {
  mode?: 'unlock' | 'setup';
  onSetupComplete?: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ mode = 'unlock', onSetupComplete }) => {
  const { colors } = useThemeStore();
  const {
    isPinSet,
    unlockWithPin,
    unlockWithBiometrics,
    setupPin,
    isBiometricsEnabled,
    biometricStatus,
  } = useAuthStore();
  const { loadVault } = useVaultStore();

  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [setupStep, setSetupStep] = useState<'enter' | 'confirm'>('enter');
  const [errorMessage, setErrorMessage] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const isSetupMode = mode === 'setup' || !isPinSet;

  // Auto trigger biometrics on mount if enabled and in unlock mode
  useEffect(() => {
    if (!isSetupMode && isBiometricsEnabled) {
      handleBiometricUnlock();
    }
  }, [isSetupMode, isBiometricsEnabled]);

  const handleBiometricUnlock = async () => {
    const success = await unlockWithBiometrics();
    if (success) {
      const auth = useAuthStore.getState();
      await loadVault(auth.sessionEncryptionKey);
    }
  };

  const handleDigitPress = async (digit: string) => {
    if (pin.length >= 6) return;
    const newPin = pin + digit;
    setPin(newPin);
    setErrorMessage('');

    // When 4 to 6 digits reached, check or proceed
    if (isSetupMode) {
      if (setupStep === 'enter' && newPin.length === 4) {
        // Ready for confirm step
        setTimeout(() => {
          setConfirmPin(newPin);
          setPin('');
          setSetupStep('confirm');
        }, 150);
      } else if (setupStep === 'confirm' && newPin.length === 4) {
        if (newPin === confirmPin) {
          setIsVerifying(true);
          const success = await setupPin(newPin);
          setIsVerifying(false);
          if (success) {
            const auth = useAuthStore.getState();
            await loadVault(auth.sessionEncryptionKey);
            if (onSetupComplete) onSetupComplete();
          }
        } else {
          triggerError('PINs do not match. Try again.');
          setPin('');
          setConfirmPin('');
          setSetupStep('enter');
        }
      }
    } else {
      if (newPin.length >= 4) {
        // Attempt unlock
        const success = await unlockWithPin(newPin);
        if (success) {
          const auth = useAuthStore.getState();
          await loadVault(auth.sessionEncryptionKey);
        } else if (newPin.length === 6 || newPin.length === 4) {
          // If failed on 4 digits, don't clear immediately unless 6 or failed deliberately
          setTimeout(async () => {
            const retry = await unlockWithPin(newPin);
            if (retry) {
              const auth = useAuthStore.getState();
              await loadVault(auth.sessionEncryptionKey);
            } else if (newPin.length >= 4) {
              triggerError('Incorrect PIN. Please try again.');
              setPin('');
            }
          }, 100);
        }
      }
    }
  };

  const handleDelete = () => {
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
      setErrorMessage('');
    }
  };

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
    if (Platform.OS !== 'web') {
      try {
        Vibration.vibrate(200);
      } catch {}
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header Info */}
      <View style={styles.header}>
        <View style={[styles.iconRing, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {isSetupMode ? (
            <KeyRound size={36} color={colors.primaryLight} />
          ) : (
            <Lock size={36} color={colors.primaryLight} />
          )}
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          {isSetupMode
            ? setupStep === 'enter'
              ? 'Create Master PIN'
              : 'Confirm Master PIN'
            : 'Unlock Secure Vault'}
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {isSetupMode
            ? setupStep === 'enter'
              ? 'Set a 4-digit PIN to encrypt and protect your notes & media'
              : 'Re-enter your 4-digit PIN to verify'
            : 'Enter your passcode or use biometrics to decrypt your data'}
        </Text>

        {errorMessage.length > 0 && (
          <View style={[styles.errorContainer, { backgroundColor: colors.danger + '1A', borderColor: colors.danger }]}>
            <Text style={[styles.errorText, { color: colors.danger }]}>{errorMessage}</Text>
          </View>
        )}
      </View>

      {/* PIN Dots */}
      <View style={styles.dotsContainer}>
        {[0, 1, 2, 3].map((index) => {
          const filled = pin.length > index;
          return (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  borderColor: filled ? colors.primary : colors.border,
                  backgroundColor: filled ? colors.primary : colors.surface,
                  transform: [{ scale: filled ? 1.2 : 1 }],
                },
              ]}
            />
          );
        })}
      </View>

      {/* Numeric Keypad */}
      <View style={styles.keypad}>
        {[
          ['1', '2', '3'],
          ['4', '5', '6'],
          ['7', '8', '9'],
        ].map((row, rIdx) => (
          <View key={`row_${rIdx}`} style={styles.keypadRow}>
            {row.map((digit) => (
              <TouchableOpacity
                key={digit}
                style={[styles.keyButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => handleDigitPress(digit)}
                activeOpacity={0.6}
              >
                <Text style={[styles.keyDigit, { color: colors.text }]}>{digit}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        <View style={styles.keypadRow}>
          {/* Biometrics / Empty button */}
          {!isSetupMode && isBiometricsEnabled && biometricStatus.isSupported ? (
            <TouchableOpacity
              style={[styles.keyButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={handleBiometricUnlock}
              activeOpacity={0.6}
            >
              <Fingerprint size={28} color={colors.primaryLight} />
            </TouchableOpacity>
          ) : (
            <View style={styles.keyButtonPlaceholder} />
          )}

          {/* 0 Key */}
          <TouchableOpacity
            style={[styles.keyButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => handleDigitPress('0')}
            activeOpacity={0.6}
          >
            <Text style={[styles.keyDigit, { color: colors.text }]}>0</Text>
          </TouchableOpacity>

          {/* Delete Key */}
          <TouchableOpacity
            style={[styles.keyButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handleDelete}
            activeOpacity={0.6}
          >
            <Delete size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Security badge at bottom */}
      <View style={styles.footer}>
        <Shield size={14} color={colors.textMuted} />
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          Hardware-Backed AES-256 Client-Side Protection
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 28) + 16,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  header: {
    alignItems: 'center',
  },
  iconRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  errorContainer: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
    marginVertical: 20,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  keypad: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
    gap: 14,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
  },
  keyButton: {
    flex: 1,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyButtonPlaceholder: {
    flex: 1,
    height: 64,
  },
  keyDigit: {
    fontSize: 24,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  footerText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
