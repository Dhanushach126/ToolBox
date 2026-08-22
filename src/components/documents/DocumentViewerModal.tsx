import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import {
  X,
  FileText,
  Share2,
  Trash2,
  Folder as FolderIcon,
  Download,
  Eye,
  Calendar,
  HardDrive,
  Info,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { SharingService } from '../../services/sharingService';
import { DocumentItem } from '../../types';

interface DocumentViewerModalProps {
  visible: boolean;
  document: DocumentItem | null;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  visible,
  document,
  onClose,
}) => {
  const { colors } = useThemeStore();
  const { deleteDocumentItem, folders } = useVaultStore();

  const [activeView, setActiveView] = useState<'text' | 'details'>('text');

  if (!document) return null;

  const folder = document.folderId ? folders.find((f) => f.id === document.folderId) : null;

  const handleShare = async () => {
    if (document.extractedText) {
      await SharingService.shareText(document.title, document.extractedText);
    } else {
      await SharingService.shareImage(document.uri, document.title);
    }
  };

  const handleDelete = () => {
    const confirmDelete = async () => {
      await deleteDocumentItem(document.id, true);
      onClose();
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Permanently delete "${document.title}" from your vault?`)) {
        confirmDelete();
      }
    } else {
      Alert.alert('Delete Document', `Permanently delete "${document.title}" from vault?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: confirmDelete },
      ]);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Top Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <X size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.headerRight}>
            <TouchableOpacity onPress={handleShare} style={[styles.actionBtn, { backgroundColor: colors.surface }]}>
              <Share2 size={18} color={colors.text} />
            </TouchableOpacity>

            <TouchableOpacity onPress={handleDelete} style={[styles.actionBtn, { backgroundColor: colors.danger + '18' }]}>
              <Trash2 size={18} color={colors.danger} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Document Info Card */}
        <View style={[styles.docHeaderCard, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
          <View style={[styles.docIconRing, { backgroundColor: colors.primary + '20' }]}>
            <FileText size={28} color={colors.primaryLight} />
          </View>

          <View style={styles.docMeta}>
            <Text style={[styles.docTitle, { color: colors.text }]} numberOfLines={2}>
              {document.title}
            </Text>
            <View style={styles.badgeRow}>
              {folder && (
                <View style={[styles.folderChip, { backgroundColor: folder.color + '20', borderColor: folder.color }]}>
                  <FolderIcon size={12} color={folder.color} />
                  <Text style={[styles.folderChipText, { color: folder.color }]}>{folder.name}</Text>
                </View>
              )}
              <View style={[styles.typeChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.typeChipText, { color: colors.textSecondary }]}>
                  {document.mimeType.includes('pdf') ? 'PDF Document' : 'Encrypted Document'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* View Switcher */}
        <View style={[styles.tabRow, { backgroundColor: colors.surface }]}>
          <TouchableOpacity
            style={[styles.tab, activeView === 'text' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveView('text')}
          >
            <Text style={[styles.tabText, { color: activeView === 'text' ? '#FFFFFF' : colors.textSecondary }]}>
              Extracted Content
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeView === 'details' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveView('details')}
          >
            <Text style={[styles.tabText, { color: activeView === 'details' ? '#FFFFFF' : colors.textSecondary }]}>
              Document Specs
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content Body */}
        <ScrollView style={styles.contentScroll} contentContainerStyle={styles.contentContainer}>
          {activeView === 'text' ? (
            document.extractedText ? (
              <View style={[styles.contentCard, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
                <Text style={[styles.contentText, { color: colors.text }]}>{document.extractedText}</Text>
              </View>
            ) : (
              <View style={styles.emptyContent}>
                <Info size={32} color={colors.textSecondary} />
                <Text style={[styles.emptyContentText, { color: colors.textSecondary }]}>
                  Binary PDF document stored in private sandbox. Tap Share to open in external viewer.
                </Text>
              </View>
            )
          ) : (
            <View style={[styles.specsCard, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
              <View style={styles.specRow}>
                <Text style={[styles.specKey, { color: colors.textSecondary }]}>File Name</Text>
                <Text style={[styles.specValue, { color: colors.text }]}>{document.fileName}</Text>
              </View>

              <View style={[styles.specRow, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
                <Text style={[styles.specKey, { color: colors.textSecondary }]}>File Size</Text>
                <Text style={[styles.specValue, { color: colors.text }]}>{formatFileSize(document.fileSize)}</Text>
              </View>

              <View style={[styles.specRow, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
                <Text style={[styles.specKey, { color: colors.textSecondary }]}>Created Date</Text>
                <Text style={[styles.specValue, { color: colors.text }]}>
                  {new Date(document.createdAt).toLocaleString()}
                </Text>
              </View>

              <View style={[styles.specRow, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
                <Text style={[styles.specKey, { color: colors.textSecondary }]}>Storage Location</Text>
                <Text style={[styles.specValue, { color: colors.primaryLight }]}>Isolated Sandbox</Text>
              </View>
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  docIconRing: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docMeta: {
    flex: 1,
  },
  docTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  folderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    gap: 4,
  },
  folderChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  typeChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  typeChipText: {
    fontSize: 11,
    fontWeight: '500',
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  contentScroll: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  contentCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  contentText: {
    fontSize: 14,
    lineHeight: 22,
  },
  specsCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  specKey: {
    fontSize: 13,
    fontWeight: '500',
  },
  specValue: {
    fontSize: 13,
    fontWeight: '600',
    maxWidth: 200,
  },
  emptyContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyContentText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 280,
  },
});
