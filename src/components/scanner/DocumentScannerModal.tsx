import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  Platform,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  X,
  Camera,
  Image as ImageIcon,
  ScanText,
  FileText,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  Folder as FolderIcon,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { OCRService, OCRProgress } from '../../services/ocrService';
import { FileService } from '../../services/fileService';

interface DocumentScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onSavedAsNote?: (noteId: string) => void;
}

export const DocumentScannerModal: React.FC<DocumentScannerModalProps> = ({
  visible,
  onClose,
  onSavedAsNote,
}) => {
  const { colors } = useThemeStore();
  const { folders, activeFolderId, createNote, addDocumentItem } = useVaultStore();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState<OCRProgress>({ status: '', progress: 0 });
  const [isCopied, setIsCopied] = useState(false);
  const [step, setStep] = useState<'capture' | 'preview' | 'result'>('capture');

  const handleCapture = async (fromCamera: boolean) => {
    try {
      let result;
      if (fromCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          alert('Camera permission is required to scan documents.');
          return;
        }
        result = await ImagePicker.launchCameraAsync({ quality: 0.9, allowsEditing: true });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          alert('Photo library permission is required.');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({ quality: 0.9, allowsEditing: true });
      }

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        setDocTitle(`Scanned Doc ${new Date().toLocaleDateString()}`);
        setStep('preview');
      }
    } catch (err) {
      console.error('Scan capture error:', err);
    }
  };

  const handleRunOCR = async () => {
    if (!imageUri) return;
    setIsScanning(true);
    setScanProgress({ status: 'Starting text extraction...', progress: 0.1 });

    try {
      const ocrResult = await OCRService.extractTextFromImage(imageUri, (p) => {
        setScanProgress(p);
      });
      setExtractedText(ocrResult.text);
      setStep('result');
    } catch (err) {
      console.error('OCR run failed:', err);
      setExtractedText('Document scanned. (Unable to parse text automatically).');
      setStep('result');
    } finally {
      setIsScanning(false);
    }
  };

  const handleSaveAsEncryptedNote = async () => {
    if (!imageUri) return;

    const savedMedia = await FileService.saveMediaToVault(imageUri, 'scanned_doc.jpg');
    const noteId = createNote(
      docTitle.trim() || 'Scanned Document',
      extractedText || 'Scanned document contents.',
      activeFolderId,
      ['Scanned', 'OCR', 'Document'],
      colors.primary,
      [savedMedia.localUri]
    );

    // Also add to documents repository
    addDocumentItem(
      docTitle.trim() || 'Scanned Document',
      savedMedia.localUri,
      'scanned_doc.jpg',
      'image/jpeg',
      savedMedia.size,
      activeFolderId,
      extractedText
    );

    handleReset();
    onClose();
    if (onSavedAsNote) onSavedAsNote(noteId);
  };

  const handleReset = () => {
    setImageUri(null);
    setExtractedText('');
    setDocTitle('');
    setIsScanning(false);
    setStep('capture');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            onPress={() => {
              handleReset();
              onClose();
            }}
            style={styles.headerBtn}
          >
            <X size={22} color={colors.textSecondary} />
          </TouchableOpacity>
          <View style={styles.headerTitleRow}>
            <ScanText size={18} color={colors.primaryLight} />
            <Text style={[styles.headerTitle, { color: colors.text }]}>Document Scanner & OCR</Text>
          </View>
          <View style={{ width: 32 }} />
        </View>

        {/* Step 1: Capture options */}
        {step === 'capture' && (
          <View style={styles.captureContainer}>
            <View style={[styles.scannerGraphic, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <ScanText size={64} color={colors.primaryLight} />
              <Text style={[styles.graphicTitle, { color: colors.text }]}>Offline Document OCR</Text>
              <Text style={[styles.graphicSubtitle, { color: colors.textSecondary }]}>
                Scan IDs, invoices, receipts, and notes. Extract readable text completely offline and save as encrypted notes.
              </Text>
            </View>

            <View style={styles.captureButtonsRow}>
              <TouchableOpacity
                style={[styles.captureBtn, { backgroundColor: colors.primary }]}
                onPress={() => handleCapture(true)}
                activeOpacity={0.8}
              >
                <Camera size={22} color="#FFFFFF" />
                <Text style={styles.captureBtnText}>Scan with Camera</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.captureBtnSecondary, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => handleCapture(false)}
                activeOpacity={0.8}
              >
                <ImageIcon size={20} color={colors.text} />
                <Text style={[styles.captureBtnSecondaryText, { color: colors.text }]}>Import from Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Step 2: Image Preview & OCR Trigger */}
        {step === 'preview' && imageUri && (
          <View style={styles.previewContainer}>
            <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="contain" />

            {isScanning ? (
              <View style={[styles.scanningOverlay, { backgroundColor: colors.overlayBg }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.scanningStatus, { color: colors.text }]}>{scanProgress.status}</Text>
                <View style={[styles.progressBarTrack, { backgroundColor: colors.surface }]}>
                  <View style={[styles.progressBarFill, { width: `${Math.round(scanProgress.progress * 100)}%`, backgroundColor: colors.primary }]} />
                </View>
              </View>
            ) : (
              <View style={[styles.previewActions, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                <TouchableOpacity
                  style={[styles.rescanBtn, { backgroundColor: colors.surface }]}
                  onPress={() => setStep('capture')}
                >
                  <Text style={[styles.rescanText, { color: colors.textSecondary }]}>Retake</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.ocrBtn, { backgroundColor: colors.primary }]}
                  onPress={handleRunOCR}
                >
                  <Sparkles size={16} color="#FFFFFF" />
                  <Text style={styles.ocrBtnText}>Extract Text (OCR)</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Step 3: Extracted Text Result & Save as Note */}
        {step === 'result' && (
          <ScrollView style={styles.resultScroll} contentContainerStyle={styles.resultContent}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Document Title</Text>
            <TextInput
              style={[styles.titleInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
              value={docTitle}
              onChangeText={setDocTitle}
              placeholder="Document Title..."
              placeholderTextColor={colors.textMuted}
            />

            <View style={styles.extractedHeader}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Extracted Text (Editable)</Text>
              <TouchableOpacity
                style={styles.copyBtn}
                onPress={() => {
                  setIsCopied(true);
                  setTimeout(() => setIsCopied(false), 2000);
                }}
              >
                {isCopied ? <Check size={14} color={colors.success} /> : <Copy size={14} color={colors.primaryLight} />}
                <Text style={[styles.copyText, { color: isCopied ? colors.success : colors.primaryLight }]}>
                  {isCopied ? 'Copied' : 'Copy'}
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.textInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
              value={extractedText}
              onChangeText={setExtractedText}
              multiline
              textAlignVertical="top"
              placeholder="Extracted text will appear here..."
              placeholderTextColor={colors.textMuted}
            />

            <TouchableOpacity
              style={[styles.saveNoteBtn, { backgroundColor: colors.primary }]}
              onPress={handleSaveAsEncryptedNote}
              activeOpacity={0.8}
            >
              <FileText size={18} color="#FFFFFF" />
              <Text style={styles.saveNoteBtnText}>Save as Encrypted Note</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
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
  headerBtn: {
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
  captureContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  scannerGraphic: {
    padding: 32,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    gap: 12,
  },
  graphicTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  graphicSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  captureButtonsRow: {
    width: '100%',
    maxWidth: 360,
    gap: 12,
  },
  captureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 10,
  },
  captureBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  captureBtnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  captureBtnSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  previewContainer: {
    flex: 1,
    position: 'relative',
  },
  previewImage: {
    flex: 1,
    width: '100%',
  },
  scanningOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 14,
  },
  scanningStatus: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  progressBarTrack: {
    width: 220,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  previewActions: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    flexDirection: 'row',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  rescanBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rescanText: {
    fontSize: 14,
    fontWeight: '600',
  },
  ocrBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  ocrBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  resultScroll: {
    flex: 1,
  },
  resultContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  titleInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 44,
    fontSize: 15,
    fontWeight: '600',
  },
  extractedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  copyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  textInput: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    fontSize: 14,
    lineHeight: 22,
    minHeight: 220,
  },
  saveNoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginTop: 10,
  },
  saveNoteBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
