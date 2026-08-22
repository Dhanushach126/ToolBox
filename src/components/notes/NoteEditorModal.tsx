import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  Image,
  StatusBar,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  X,
  Share2,
  Trash2,
  Bold,
  Italic,
  Heading,
  Code,
  List,
  CheckSquare,
  Quote,
  Image as ImageIcon,
  Folder as FolderIcon,
  Tag,
  Plus,
  History,
  QrCode,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { SharingService } from '../../services/sharingService';
import { FileService } from '../../services/fileService';
import { DEFAULT_FOLDER_COLORS } from '../../constants/theme';
import { Note } from '../../types';
import { VersionHistoryModal } from './VersionHistoryModal';
import { QRTransferModal } from '../transfer/QRTransferModal';

interface NoteEditorModalProps {
  visible: boolean;
  noteToEdit?: Note | null;
  onClose: () => void;
}

export const NoteEditorModal: React.FC<NoteEditorModalProps> = ({
  visible,
  noteToEdit,
  onClose,
}) => {
  const { colors } = useThemeStore();
  const {
    folders,
    activeFolderId,
    createNote,
    updateNote,
    deleteNote,
  } = useVaultStore();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(activeFolderId);
  const [selectedColor, setSelectedColor] = useState(DEFAULT_FOLDER_COLORS[0]);
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [imageAttachments, setImageAttachments] = useState<string[]>([]);
  const [showTagInput, setShowTagInput] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    if (noteToEdit) {
      setTitle(noteToEdit.title);
      setContent(noteToEdit.content);
      setSelectedFolderId(noteToEdit.folderId);
      setSelectedColor(noteToEdit.color || DEFAULT_FOLDER_COLORS[0]);
      setTags(noteToEdit.tags || []);
      setImageAttachments(noteToEdit.imageAttachments || []);
    } else {
      setTitle('');
      setContent('');
      setSelectedFolderId(activeFolderId);
      setSelectedColor(DEFAULT_FOLDER_COLORS[0]);
      setTags([]);
      setImageAttachments([]);
    }
  }, [noteToEdit, activeFolderId, visible]);

  const handleSave = () => {
    if (!title.trim() && !content.trim()) {
      onClose();
      return;
    }

    if (noteToEdit) {
      updateNote(
        noteToEdit.id,
        {
          title: title.trim() || 'Untitled Note',
          content,
          folderId: selectedFolderId,
          color: selectedColor,
          tags,
          imageAttachments,
        },
        true // Save version snapshot
      );
    } else {
      createNote(
        title.trim() || 'Untitled Note',
        content,
        selectedFolderId,
        tags,
        selectedColor,
        imageAttachments
      );
    }
    onClose();
  };

  const handleShare = async () => {
    if (!title.trim() && !content.trim()) return;
    await SharingService.shareText(title || 'Secure Note', content);
  };

  const handleDelete = () => {
    if (!noteToEdit) return;

    const confirmDelete = () => {
      deleteNote(noteToEdit.id, false);
      onClose();
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Delete this note and move to Trash?')) {
        confirmDelete();
      }
    } else {
      Alert.alert('Delete Note', 'Are you sure you want to move this note to Trash?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: confirmDelete },
      ]);
    }
  };

  const insertFormatting = (prefix: string, suffix = '') => {
    setContent((prev) => `${prev}\n${prefix}${suffix}`);
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access photos is required.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const saved = await FileService.saveMediaToVault(asset.uri, asset.fileName || 'note_img.jpg');
        setImageAttachments((prev) => [...prev, saved.localUri]);
      }
    } catch (e) {
      console.error('Failed to attach image:', e);
    }
  };

  const handleAddTag = () => {
    const cleanTag = newTagInput.trim().replace(/^#/, '');
    if (cleanTag && !tags.includes(cleanTag)) {
      setTags([...tags, cleanTag]);
      setNewTagInput('');
      setShowTagInput(false);
    }
  };

  const removeTag = (t: string) => {
    setTags(tags.filter((item) => item !== t));
  };

  const removeAttachment = (uri: string) => {
    setImageAttachments(imageAttachments.filter((u) => u !== uri));
  };

  const eligibleFolders = folders.filter((f) => !f.isDeleted);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleSave}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Top Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
            <X size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.headerRight}>
            {noteToEdit && (
              <>
                <TouchableOpacity
                  onPress={() => setShowHistoryModal(true)}
                  style={[styles.actionBtn, { backgroundColor: colors.surface }]}
                >
                  <History size={18} color={colors.text} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setShowQRModal(true)}
                  style={[styles.actionBtn, { backgroundColor: colors.surface }]}
                >
                  <QrCode size={18} color={colors.text} />
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity onPress={handleShare} style={[styles.actionBtn, { backgroundColor: colors.surface }]}>
              <Share2 size={18} color={colors.text} />
            </TouchableOpacity>

            {noteToEdit && (
              <TouchableOpacity onPress={handleDelete} style={[styles.actionBtn, { backgroundColor: colors.danger + '18' }]}>
                <Trash2 size={18} color={colors.danger} />
              </TouchableOpacity>
            )}

            <TouchableOpacity style={[styles.doneBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
              <Text style={styles.doneBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
          {/* Title Input */}
          <TextInput
            style={[styles.titleInput, { color: colors.text }]}
            placeholder="Note Title..."
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
            multiline={false}
          />

          {/* Folder & Color Pills */}
          <View style={styles.metaRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.metaScroll}>
              <TouchableOpacity
                style={[
                  styles.folderPill,
                  {
                    backgroundColor: selectedFolderId
                      ? (eligibleFolders.find((f) => f.id === selectedFolderId)?.color || colors.primary) + '20'
                      : colors.surface,
                    borderColor: selectedFolderId
                      ? eligibleFolders.find((f) => f.id === selectedFolderId)?.color || colors.primary
                      : colors.border,
                  },
                ]}
                onPress={() => {
                  const index = eligibleFolders.findIndex((f) => f.id === selectedFolderId);
                  if (index === -1) {
                    setSelectedFolderId(eligibleFolders[0]?.id || null);
                  } else if (index === eligibleFolders.length - 1) {
                    setSelectedFolderId(null);
                  } else {
                    setSelectedFolderId(eligibleFolders[index + 1].id);
                  }
                }}
              >
                <FolderIcon
                  size={13}
                  color={
                    selectedFolderId
                      ? eligibleFolders.find((f) => f.id === selectedFolderId)?.color || colors.primary
                      : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.metaPillText,
                    {
                      color: selectedFolderId
                        ? eligibleFolders.find((f) => f.id === selectedFolderId)?.color || colors.text
                        : colors.textSecondary,
                    },
                  ]}
                >
                  {selectedFolderId
                    ? eligibleFolders.find((f) => f.id === selectedFolderId)?.name || 'Folder'
                    : 'No Folder (Root)'}
                </Text>
              </TouchableOpacity>

              {DEFAULT_FOLDER_COLORS.slice(0, 5).map((col) => (
                <TouchableOpacity
                  key={col}
                  style={[
                    styles.colorPill,
                    { backgroundColor: col, borderColor: selectedColor === col ? '#FFFFFF' : 'transparent' },
                  ]}
                  onPress={() => setSelectedColor(col)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Tags Section */}
          <View style={styles.tagsContainer}>
            {tags.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tagBadge, { backgroundColor: colors.badgeBg }]}
                onPress={() => removeTag(t)}
              >
                <Text style={[styles.tagBadgeText, { color: colors.primaryLight }]}>#{t}</Text>
                <X size={12} color={colors.primaryLight} />
              </TouchableOpacity>
            ))}

            {showTagInput ? (
              <View style={[styles.tagInputWrapper, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                <TextInput
                  style={[styles.tagInput, { color: colors.text }]}
                  placeholder="tag..."
                  placeholderTextColor={colors.textMuted}
                  value={newTagInput}
                  onChangeText={setNewTagInput}
                  onSubmitEditing={handleAddTag}
                  autoFocus
                />
                <TouchableOpacity onPress={handleAddTag} style={styles.tagAddBtn}>
                  <Plus size={14} color={colors.primary} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.addTagBtn, { backgroundColor: colors.surface }]}
                onPress={() => setShowTagInput(true)}
              >
                <Tag size={12} color={colors.textSecondary} />
                <Text style={[styles.addTagText, { color: colors.textSecondary }]}>+ Tag</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Image Attachments */}
          {imageAttachments.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.attachmentScroll}>
              {imageAttachments.map((uri, idx) => (
                <View key={`img_${idx}`} style={styles.imageThumbContainer}>
                  <Image source={{ uri }} style={styles.imageThumb} />
                  <TouchableOpacity
                    style={styles.removeImageBtn}
                    onPress={() => removeAttachment(uri)}
                  >
                    <X size={12} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}

          {/* Note Content Area */}
          <TextInput
            style={[styles.contentInput, { color: colors.text }]}
            placeholder="Type your private notes here (Markdown supported)..."
            placeholderTextColor={colors.textMuted}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </ScrollView>

        {/* Markdown & Attachment Toolbar */}
        <View style={[styles.toolbar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toolbarScroll}>
            <TouchableOpacity style={styles.toolBtn} onPress={() => insertFormatting('**bold text**')}>
              <Bold size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.toolBtn} onPress={() => insertFormatting('*italic text*')}>
              <Italic size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.toolBtn} onPress={() => insertFormatting('### Heading')}>
              <Heading size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.toolBtn} onPress={() => insertFormatting('- ')}>
              <List size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.toolBtn} onPress={() => insertFormatting('- [ ] ')}>
              <CheckSquare size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.toolBtn} onPress={() => insertFormatting('```\n// Code\n```')}>
              <Code size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.toolBtn} onPress={() => insertFormatting('> ')}>
              <Quote size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.toolBtn, { backgroundColor: colors.primary + '20' }]} onPress={handlePickImage}>
              <ImageIcon size={18} color={colors.primaryLight} />
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Submodals */}
        <VersionHistoryModal
          visible={showHistoryModal}
          note={noteToEdit || null}
          onClose={() => setShowHistoryModal(false)}
          onVersionRestored={() => {
            const updated = useVaultStore.getState().notes.find((n) => n.id === noteToEdit?.id);
            if (updated) {
              setTitle(updated.title);
              setContent(updated.content);
            }
          }}
        />

        <QRTransferModal
          visible={showQRModal}
          mode="send"
          itemType="note"
          itemData={noteToEdit ? { title, content, tags } : null}
          onClose={() => setShowQRModal(false)}
        />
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  scrollArea: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  titleInput: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 12,
    padding: 0,
  },
  metaRow: {
    marginBottom: 12,
  },
  metaScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  folderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  metaPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  colorPill: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  tagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  tagBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  addTagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  addTagText: {
    fontSize: 12,
    fontWeight: '500',
  },
  tagInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 8,
    height: 28,
  },
  tagInput: {
    fontSize: 12,
    padding: 0,
    width: 70,
  },
  tagAddBtn: {
    padding: 2,
  },
  attachmentScroll: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  imageThumbContainer: {
    position: 'relative',
    marginRight: 10,
  },
  imageThumb: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },
  removeImageBtn: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentInput: {
    fontSize: 15,
    lineHeight: 24,
    minHeight: 250,
    padding: 0,
  },
  toolbar: {
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  toolbarScroll: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toolBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
