import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Platform,
  ScrollView,
  Alert,
  StatusBar,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import {
  X,
  QrCode,
  Scan,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Key,
  Copy,
  Check,
  Send,
  Download,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { useAuthStore } from '../../store/useAuthStore';
import { QRTransferService } from '../../services/qrTransferService';

interface QRTransferModalProps {
  visible: boolean;
  mode?: 'send' | 'receive';
  itemData?: any;
  itemType?: 'note' | 'checklist' | 'credential';
  onClose: () => void;
  onItemImported?: () => void;
}

export const QRTransferModal: React.FC<QRTransferModalProps> = ({
  visible,
  mode = 'send',
  itemData,
  itemType = 'note',
  onClose,
  onItemImported,
}) => {
  const { colors } = useThemeStore();
  const { sessionEncryptionKey } = useAuthStore();
  const { createNote, createChecklist } = useVaultStore();

  const [activeTab, setActiveTab] = useState<'send' | 'receive'>(mode);
  const [customKey, setCustomKey] = useState('');
  const [manualScannedCode, setManualScannedCode] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const encryptionKeyToUse = customKey.trim() || sessionEncryptionKey || 'VAULT_DEFAULT_P2P_KEY';

  // Generate Encrypted QR String
  const qrPayloadString = itemData
    ? QRTransferService.generateEncryptedQRPayload(itemData, itemType, encryptionKeyToUse)
    : '';

  const handleProcessScannedPayload = (codeToProcess: string) => {
    if (!codeToProcess.trim()) return;

    setStatusMessage(null);
    const result = QRTransferService.parseEncryptedQRPayload(codeToProcess.trim(), encryptionKeyToUse);

    if (result.success && result.payload) {
      const { type, data } = result.payload;

      if (type === 'note') {
        createNote(
          data.title || 'Imported Note',
          data.content || '',
          null,
          [...(data.tags || []), 'P2P-Transfer'],
          data.color || colors.primary
        );
      } else if (type === 'checklist') {
        createChecklist(
          data.title || 'Imported Checklist',
          data.items || [],
          null,
          data.description,
          [...(data.tags || []), 'P2P-Transfer'],
          data.color || colors.success
        );
      }

      setStatusMessage({
        type: 'success',
        text: `Successfully decrypted and imported "${data.title || type}" into your vault!`,
      });
      if (onItemImported) onItemImported();
    } else {
      setStatusMessage({
        type: 'error',
        text: result.error || 'Failed to decrypt QR code. Verify that both devices use the same transfer key.',
      });
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Top Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <X size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.headerTitleRow}>
            <QrCode size={18} color={colors.primaryLight} />
            <Text style={[styles.headerTitle, { color: colors.text }]}>Encrypted P2P QR Transfer</Text>
          </View>

          <View style={{ width: 32 }} />
        </View>

        {/* Mode Selector */}
        <View style={[styles.tabRow, { backgroundColor: colors.surface }]}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'send' && { backgroundColor: colors.primary }]}
            onPress={() => {
              setActiveTab('send');
              setStatusMessage(null);
            }}
          >
            <Send size={14} color={activeTab === 'send' ? '#FFFFFF' : colors.textSecondary} />
            <Text style={[styles.tabText, { color: activeTab === 'send' ? '#FFFFFF' : colors.textSecondary }]}>
              Show Encrypted QR
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'receive' && { backgroundColor: colors.primary }]}
            onPress={() => {
              setActiveTab('receive');
              setStatusMessage(null);
            }}
          >
            <Download size={14} color={activeTab === 'receive' ? '#FFFFFF' : colors.textSecondary} />
            <Text style={[styles.tabText, { color: activeTab === 'receive' ? '#FFFFFF' : colors.textSecondary }]}>
              Scan / Import QR
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent}>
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

          {/* SEND MODE */}
          {activeTab === 'send' && (
            <View style={styles.sendContainer}>
              <View style={[styles.qrWrapper, { backgroundColor: '#FFFFFF', borderColor: colors.border }]}>
                {qrPayloadString ? (
                  <QRCode value={qrPayloadString} size={220} color="#000000" backgroundColor="#FFFFFF" />
                ) : (
                  <Text style={{ color: '#000000' }}>No item selected</Text>
                )}
              </View>

              <View style={styles.infoBox}>
                <Shield size={16} color={colors.primaryLight} />
                <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                  This QR code contains an AES-256 encrypted payload. Scan it with another device running Secure Vault to import instantly offline.
                </Text>
              </View>

              {/* Transfer Key Override */}
              <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: 12 }]}>
                Transfer Passcode (Optional Custom Key)
              </Text>
              <View style={[styles.inputRow, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                <Key size={15} color={colors.textSecondary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Defaults to Master Encryption Key"
                  placeholderTextColor={colors.textMuted}
                  value={customKey}
                  onChangeText={setCustomKey}
                  secureTextEntry
                />
              </View>
            </View>
          )}

          {/* RECEIVE MODE */}
          {activeTab === 'receive' && (
            <View style={styles.receiveContainer}>
              <View style={[styles.receiveGraphic, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Scan size={48} color={colors.primaryLight} />
                <Text style={[styles.graphicTitle, { color: colors.text }]}>Receive Encrypted Vault Item</Text>
                <Text style={[styles.graphicSubtitle, { color: colors.textSecondary }]}>
                  Paste encrypted transfer string or enter transfer payload to import notes and lists offline.
                </Text>
              </View>

              <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: 14 }]}>
                Encrypted QR String
              </Text>
              <TextInput
                style={[styles.rawCodeInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                placeholder="Paste VAULT_QR:U2FsdGVkX19..."
                placeholderTextColor={colors.textMuted}
                value={manualScannedCode}
                onChangeText={setManualScannedCode}
                multiline
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: 12 }]}>
                Decryption Key (if custom passcode was used)
              </Text>
              <View style={[styles.inputRow, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                <Key size={15} color={colors.textSecondary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Defaults to Master Encryption Key"
                  placeholderTextColor={colors.textMuted}
                  value={customKey}
                  onChangeText={setCustomKey}
                  secureTextEntry
                />
              </View>

              <TouchableOpacity
                style={[styles.importBtn, { backgroundColor: colors.primary, opacity: manualScannedCode.trim() ? 1 : 0.6 }]}
                onPress={() => handleProcessScannedPayload(manualScannedCode)}
                disabled={!manualScannedCode.trim()}
              >
                <Download size={16} color="#FFFFFF" />
                <Text style={styles.importBtnText}>Decrypt & Import to Vault</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 44 : (StatusBar.currentHeight || 28) + 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 12,
    padding: 4,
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
    fontSize: 12,
    fontWeight: '600',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  sendContainer: {
    alignItems: 'center',
  },
  qrWrapper: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    marginVertical: 10,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 12,
  },
  infoText: {
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
    alignSelf: 'flex-start',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    width: '100%',
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 13,
    padding: 0,
  },
  receiveContainer: {
    width: '100%',
  },
  receiveGraphic: {
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  graphicTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  graphicSubtitle: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
  },
  rawCodeInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 13,
    minHeight: 90,
  },
  importBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginTop: 20,
  },
  importBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
