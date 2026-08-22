import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image as ImageIcon, X, Folder as FolderIcon, Check } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { FileService } from '../../services/fileService';

interface MediaImportSheetProps {
  visible: boolean;
  onClose: () => void;
}

export const MediaImportSheet: React.FC<MediaImportSheetProps> = ({ visible, onClose }) => {
  const { colors } = useThemeStore();
  const { folders, activeFolderId, addMediaItem } = useVaultStore();

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(activeFolderId);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCameraCapture = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        alert('Camera permission is required to take photos directly into the vault.');
        return;
      }

      setIsProcessing(true);
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const saved = await FileService.saveMediaToVault(asset.uri, asset.fileName || 'camera_photo.jpg');
        addMediaItem(
          asset.fileName || `Photo ${new Date().toLocaleTimeString()}`,
          saved.localUri,
          saved.fileName,
          asset.mimeType || 'image/jpeg',
          saved.size || asset.fileSize,
          selectedFolderId
        );
        onClose();
      }
    } catch (e) {
      console.error('Camera capture error:', e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGalleryPicker = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        alert('Photo library permission is required to import photos.');
        return;
      }

      setIsProcessing(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        for (const asset of result.assets) {
          const saved = await FileService.saveMediaToVault(asset.uri, asset.fileName || 'imported_image.jpg');
          addMediaItem(
            asset.fileName || `Imported Photo`,
            saved.localUri,
            saved.fileName,
            asset.mimeType || 'image/jpeg',
            saved.size || asset.fileSize,
            selectedFolderId
          );
        }
        onClose();
      }
    } catch (e) {
      console.error('Gallery picker error:', e);
    } finally {
      setIsProcessing(false);
    }
  };

  const eligibleFolders = folders.filter((f) => !f.isDeleted);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlayBg }]}>
        <View style={[styles.sheet, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: colors.text }]}>Add Private Photos</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {isProcessing ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                Encrypting and saving into private vault...
              </Text>
            </View>
          ) : (
            <View style={styles.content}>
              {/* Import Options */}
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={[styles.optionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={handleCameraCapture}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconCircle, { backgroundColor: colors.primary + '20' }]}>
                    <Camera size={24} color={colors.primaryLight} />
                  </View>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>Take Photo</Text>
                  <Text style={[styles.optionDesc, { color: colors.textSecondary }]}>Direct private capture</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.optionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={handleGalleryPicker}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconCircle, { backgroundColor: colors.accent + '20' }]}>
                    <ImageIcon size={24} color={colors.accent} />
                  </View>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>Photo Library</Text>
                  <Text style={[styles.optionDesc, { color: colors.textSecondary }]}>Import existing photos</Text>
                </TouchableOpacity>
              </View>

              {/* Folder Selector */}
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Save into Folder</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.folderScroll}>
                <TouchableOpacity
                  style={[
                    styles.folderPill,
                    {
                      backgroundColor: selectedFolderId === null ? colors.primary + '20' : colors.surface,
                      borderColor: selectedFolderId === null ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedFolderId(null)}
                >
                  <FolderIcon size={14} color={selectedFolderId === null ? colors.primaryLight : colors.textSecondary} />
                  <Text
                    style={[
                      styles.folderPillText,
                      {
                        color: selectedFolderId === null ? colors.text : colors.textSecondary,
                        fontWeight: selectedFolderId === null ? '700' : '500',
                      },
                    ]}
                  >
                    Root (Vault)
                  </Text>
                </TouchableOpacity>

                {eligibleFolders.map((f) => {
                  const isSelected = selectedFolderId === f.id;
                  return (
                    <TouchableOpacity
                      key={f.id}
                      style={[
                        styles.folderPill,
                        {
                          backgroundColor: isSelected ? f.color + '25' : colors.surface,
                          borderColor: isSelected ? f.color : colors.border,
                        },
                      ]}
                      onPress={() => setSelectedFolderId(f.id)}
                    >
                      <FolderIcon size={14} color={f.color || colors.primary} />
                      <Text
                        style={[
                          styles.folderPillText,
                          {
                            color: isSelected ? colors.text : colors.textSecondary,
                            fontWeight: isSelected ? '700' : '500',
                          },
                        ]}
                      >
                        {f.name}
                      </Text>
                      {isSelected && <Check size={12} color={f.color} />}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}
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
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  content: {
    gap: 16,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  optionDesc: {
    fontSize: 11,
    textAlign: 'center',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  folderScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  folderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  folderPillText: {
    fontSize: 12,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
  },
});
