import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Image,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import {
  X,
  Share2,
  Trash2,
  Edit3,
  Check,
  Folder as FolderIcon,
  Info,
  Square,
  Shield,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { SharingService } from '../../services/sharingService';
import { MediaItem } from '../../types';
import { PhotoRedactorModal } from './PhotoRedactorModal';

interface ImageViewerModalProps {
  visible: boolean;
  mediaItem: MediaItem | null;
  onClose: () => void;
}

export const ImageViewerModal: React.FC<ImageViewerModalProps> = ({
  visible,
  mediaItem,
  onClose,
}) => {
  const { colors } = useThemeStore();
  const { updateMediaItem, deleteMediaItem, folders } = useVaultStore();

  const [isEditingCaption, setIsEditingCaption] = useState(false);
  const [caption, setCaption] = useState(mediaItem?.caption || '');
  const [isSharing, setIsSharing] = useState(false);
  const [showRedactor, setShowRedactor] = useState(false);
  const [currentItem, setCurrentItem] = useState<MediaItem | null>(mediaItem);

  React.useEffect(() => {
    setCurrentItem(mediaItem);
    setCaption(mediaItem?.caption || '');
  }, [mediaItem]);

  if (!currentItem) return null;

  const folder = currentItem.folderId ? folders.find((f) => f.id === currentItem.folderId) : null;

  const handleShare = async () => {
    setIsSharing(true);
    try {
      await SharingService.shareImage(currentItem.uri, currentItem.title || 'Secure Vault Image');
    } catch (e) {
      console.error('Share error:', e);
    } finally {
      setIsSharing(false);
    }
  };

  const handleSaveCaption = () => {
    updateMediaItem(currentItem.id, { caption });
    setIsEditingCaption(false);
  };

  const handleDelete = () => {
    const confirmDelete = async () => {
      await deleteMediaItem(currentItem.id, true);
      onClose();
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to permanently delete this photo from your vault?')) {
        confirmDelete();
      }
    } else {
      Alert.alert(
        'Delete Image',
        'Are you sure you want to permanently delete this image from your secure storage?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: confirmDelete },
        ]
      );
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Modal visible={visible} transparent={false} animationType="fade" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: '#000000' }]}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <X size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={() => setShowRedactor(true)}
              style={[styles.redactBtn, { backgroundColor: '#1E2433' }]}
              activeOpacity={0.8}
            >
              <Square size={14} color="#FFFFFF" fill="#FFFFFF" />
              <Text style={styles.redactBtnText}>Redact</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShare}
              style={[styles.shareBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.8}
            >
              <Share2 size={16} color="#FFFFFF" />
              <Text style={styles.shareBtnText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleDelete} style={styles.iconBtn}>
              <Trash2 size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Center High-Res Image Display */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: currentItem.uri }} style={styles.fullImage} resizeMode="contain" />
        </View>

        {/* Bottom Details & Caption Card */}
        <View style={[styles.bottomCard, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
          <View style={styles.detailsHeader}>
            <View style={styles.titleRow}>
              <Text style={[styles.mediaTitle, { color: colors.text }]} numberOfLines={1}>
                {currentItem.title || currentItem.fileName}
              </Text>
              {currentItem.isRedacted && (
                <View style={[styles.redactedBadge, { backgroundColor: colors.danger + '20', borderColor: colors.danger }]}>
                  <Text style={[styles.redactedBadgeText, { color: colors.danger }]}>CENSORED</Text>
                </View>
              )}
              {folder && (
                <View style={[styles.folderChip, { backgroundColor: folder.color + '25', borderColor: folder.color }]}>
                  <FolderIcon size={12} color={folder.color} />
                  <Text style={[styles.folderChipText, { color: folder.color }]}>{folder.name}</Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              onPress={() => {
                if (isEditingCaption) {
                  handleSaveCaption();
                } else {
                  setCaption(currentItem.caption || '');
                  setIsEditingCaption(true);
                }
              }}
              style={styles.editBtn}
            >
              {isEditingCaption ? <Check size={18} color={colors.success} /> : <Edit3 size={16} color={colors.textSecondary} />}
            </TouchableOpacity>
          </View>

          {isEditingCaption ? (
            <TextInput
              style={[styles.captionInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
              placeholder="Add caption or private notes for this photo..."
              placeholderTextColor={colors.textMuted}
              value={caption}
              onChangeText={setCaption}
              autoFocus
              multiline
            />
          ) : (
            <Text style={[styles.captionText, { color: currentItem.caption ? colors.textSecondary : colors.textMuted }]}>
              {currentItem.caption || 'No caption added. Tap edit to add private notes.'}
            </Text>
          )}

          <View style={styles.metaFooter}>
            <Text style={[styles.metaText, { color: colors.textMuted }]}>
              {formatFileSize(currentItem.fileSize)} • {new Date(currentItem.createdAt).toLocaleDateString()}
            </Text>
            <View style={styles.shieldTag}>
              <Info size={11} color={colors.primaryLight} />
              <Text style={[styles.shieldTagText, { color: colors.primaryLight }]}>Sandbox Storage</Text>
            </View>
          </View>
        </View>

        {/* Photo Redactor Modal */}
        <PhotoRedactorModal
          visible={showRedactor}
          mediaItem={currentItem}
          onClose={() => setShowRedactor(false)}
          onRedactionComplete={(updated) => {
            setCurrentItem(updated);
          }}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 44 : (StatusBar.currentHeight || 28) + 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 10,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  redactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  redactBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  shareBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  bottomCard: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 10,
  },
  mediaTitle: {
    fontSize: 16,
    fontWeight: '700',
    maxWidth: 150,
  },
  redactedBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  redactedBadgeText: {
    fontSize: 9,
    fontWeight: '900',
  },
  folderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    gap: 4,
  },
  folderChipText: {
    fontSize: 10,
    fontWeight: '600',
  },
  editBtn: {
    padding: 6,
  },
  captionInput: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    fontSize: 13,
    minHeight: 40,
    marginBottom: 10,
  },
  captionText: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  metaFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: 8,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '500',
  },
  shieldTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  shieldTagText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
