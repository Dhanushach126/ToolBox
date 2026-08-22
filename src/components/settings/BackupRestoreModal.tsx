import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { X, Download, Upload, Shield, CheckCircle2, AlertTriangle, Key } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { useAuthStore } from '../../store/useAuthStore';
import { SharingService } from '../../services/sharingService';

interface BackupRestoreModalProps {
  visible: boolean;
  onClose: () => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({ visible, onClose }) => {
  const { colors } = useThemeStore();
  const { exportVaultData, importVaultData } = useVaultStore();
  const { sessionEncryptionKey } = useAuthStore();

  const [mode, setMode] = useState<'export' | 'import'>('export');
  const [customPassword, setCustomPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExport = async () => {
    setIsProcessing(true);
    setStatusMessage(null);
    try {
      const keyToUse = customPassword.trim() || sessionEncryptionKey || 'DEFAULT_VAULT_KEY';
      const encryptedData = exportVaultData(keyToUse);
      const fileName = `Vault_Backup_${new Date().toISOString().slice(0, 10)}.enc`;

      const success = await SharingService.exportEncryptedBackup(encryptedData, fileName);
      if (success) {
        setStatusMessage({
          type: 'success',
          text: 'Encrypted backup generated and shared successfully!',
        });
      }
    } catch (err) {
      console.error('Export backup failed:', err);
      setStatusMessage({
        type: 'error',
        text: 'Failed to export backup. Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImport = async () => {
    setIsProcessing(true);
    setStatusMessage(null);
    try {
      const backupString = await SharingService.pickBackupFile();
      if (!backupString) {
        setIsProcessing(false);
        return;
      }

      const keyToUse = customPassword.trim() || sessionEncryptionKey || 'DEFAULT_VAULT_KEY';
      const success = await importVaultData(backupString, keyToUse);

      if (success) {
        setStatusMessage({
          type: 'success',
          text: 'Vault restored successfully! All folders, notes, and checklists imported.',
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: 'Failed to decrypt backup. Verify your encryption key or password and try again.',
        });
      }
    } catch (err) {
      console.error('Import failed:', err);
      setStatusMessage({
        type: 'error',
        text: 'Invalid backup file or incorrect encryption key.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlayBg }]}>
        <View style={[styles.card, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Shield size={20} color={colors.primaryLight} />
              <Text style={[styles.title, { color: colors.text }]}>Encrypted Backup & Restore</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Mode Switcher */}
          <View style={[styles.tabRow, { backgroundColor: colors.surface }]}>
            <TouchableOpacity
              style={[styles.tab, mode === 'export' && { backgroundColor: colors.primary }]}
              onPress={() => {
                setMode('export');
                setStatusMessage(null);
              }}
            >
              <Download size={14} color={mode === 'export' ? '#FFFFFF' : colors.textSecondary} />
              <Text style={[styles.tabText, { color: mode === 'export' ? '#FFFFFF' : colors.textSecondary }]}>
                Export Backup
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, mode === 'import' && { backgroundColor: colors.primary }]}
              onPress={() => {
                setMode('import');
                setStatusMessage(null);
              }}
            >
              <Upload size={14} color={mode === 'import' ? '#FFFFFF' : colors.textSecondary} />
              <Text style={[styles.tabText, { color: mode === 'import' ? '#FFFFFF' : colors.textSecondary }]}>
                Import Backup
              </Text>
            </TouchableOpacity>
          </View>

          {/* Status Alert */}
          {statusMessage && (
            <View
              style={[
                styles.statusBanner,
                {
                  backgroundColor: statusMessage.type === 'success' ? colors.success + '18' : colors.danger + '18',
                  borderColor: statusMessage.type === 'success' ? colors.success : colors.danger,
                },
              ]}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 size={16} color={colors.success} />
              ) : (
                <AlertTriangle size={16} color={colors.danger} />
              )}
              <Text
                style={[
                  styles.statusText,
                  { color: statusMessage.type === 'success' ? colors.success : colors.danger },
                ]}
              >
                {statusMessage.text}
              </Text>
            </View>
          )}

          {/* Description */}
          <Text style={[styles.desc, { color: colors.textSecondary }]}>
            {mode === 'export'
              ? 'Export your encrypted vault as a single protected file. You can share this file or store it safely offline.'
              : 'Select a previously exported .enc backup file to restore your folders, notes, and tasks.'}
          </Text>

          {/* Password Protection */}
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Custom Password / Decryption Key (Optional)
          </Text>
          <View style={[styles.inputRow, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
            <Key size={16} color={colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Defaults to your current Master PIN"
              placeholderTextColor={colors.textMuted}
              value={customPassword}
              onChangeText={setCustomPassword}
              secureTextEntry
            />
          </View>

          {/* Action Button */}
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={mode === 'export' ? handleExport : handleImport}
            disabled={isProcessing}
            activeOpacity={0.8}
          >
            {isProcessing ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                {mode === 'export' ? <Download size={18} color="#FFFFFF" /> : <Upload size={18} color="#FFFFFF" />}
                <Text style={styles.actionButtonText}>
                  {mode === 'export' ? 'Export & Share Encrypted File' : 'Choose Backup File to Restore'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  card: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  tabRow: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
    marginBottom: 14,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  desc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 20,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 13,
    padding: 0,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
