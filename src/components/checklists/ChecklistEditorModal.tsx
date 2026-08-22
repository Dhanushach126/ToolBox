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
  StatusBar,
} from 'react-native';
import {
  X,
  Share2,
  Trash2,
  Plus,
  CheckCircle2,
  Square,
  Folder as FolderIcon,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { SharingService } from '../../services/sharingService';
import { DEFAULT_FOLDER_COLORS } from '../../constants/theme';
import { Checklist, ChecklistItem } from '../../types';

interface ChecklistEditorModalProps {
  visible: boolean;
  checklistToEdit?: Checklist | null;
  onClose: () => void;
}

export const ChecklistEditorModal: React.FC<ChecklistEditorModalProps> = ({
  visible,
  checklistToEdit,
  onClose,
}) => {
  const { colors } = useThemeStore();
  const {
    folders,
    activeFolderId,
    createChecklist,
    updateChecklist,
    deleteChecklist,
  } = useVaultStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(activeFolderId);
  const [selectedColor, setSelectedColor] = useState(DEFAULT_FOLDER_COLORS[2]); // Green default
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [newItemText, setNewItemText] = useState('');
  const [newItemPriority, setNewItemPriority] = useState<'low' | 'medium' | 'high'>('medium');

  useEffect(() => {
    if (checklistToEdit) {
      setTitle(checklistToEdit.title);
      setDescription(checklistToEdit.description || '');
      setSelectedFolderId(checklistToEdit.folderId);
      setSelectedColor(checklistToEdit.color || DEFAULT_FOLDER_COLORS[2]);
      setItems(checklistToEdit.items || []);
    } else {
      setTitle('');
      setDescription('');
      setSelectedFolderId(activeFolderId);
      setSelectedColor(DEFAULT_FOLDER_COLORS[2]);
      setItems([
        { id: `itm_init_${Date.now()}`, text: '', isCompleted: false, priority: 'medium' },
      ]);
    }
  }, [checklistToEdit, activeFolderId, visible]);

  const handleSave = () => {
    const validItems = items.filter((i) => i.text.trim().length > 0);
    if (!title.trim() && validItems.length === 0) {
      onClose();
      return;
    }

    if (checklistToEdit) {
      updateChecklist(checklistToEdit.id, {
        title: title.trim() || 'Untitled Checklist',
        description,
        folderId: selectedFolderId,
        color: selectedColor,
        items: validItems,
      });
    } else {
      createChecklist(
        title.trim() || 'Untitled Checklist',
        validItems,
        selectedFolderId,
        description,
        [],
        selectedColor
      );
    }
    onClose();
  };

  const handleShare = async () => {
    const validItems = items.filter((i) => i.text.trim().length > 0);
    if (!title.trim() && validItems.length === 0) return;

    const formattedList = validItems
      .map((it) => `${it.isCompleted ? '[x]' : '[ ]'} ${it.text}${it.priority === 'high' ? ' (⚡ High)' : ''}`)
      .join('\n');

    const message = `${description ? `${description}\n\n` : ''}${formattedList}`;
    await SharingService.shareText(title || 'Secure Checklist', message);
  };

  const handleDelete = () => {
    if (!checklistToEdit) return;

    const confirmDelete = () => {
      deleteChecklist(checklistToEdit.id, false);
      onClose();
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Delete this checklist and move to Trash?')) {
        confirmDelete();
      }
    } else {
      Alert.alert('Delete Checklist', 'Are you sure you want to move this checklist to Trash?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: confirmDelete },
      ]);
    }
  };

  const handleAddItem = () => {
    if (!newItemText.trim()) return;
    const newItem: ChecklistItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      text: newItemText.trim(),
      isCompleted: false,
      priority: newItemPriority,
    };
    setItems([...items, newItem]);
    setNewItemText('');
  };

  const toggleItem = (id: string) => {
    setItems(
      items.map((it) => (it.id === id ? { ...it, isCompleted: !it.isCompleted } : it))
    );
  };

  const updateItemText = (id: string, text: string) => {
    setItems(items.map((it) => (it.id === id ? { ...it, text } : it)));
  };

  const removeItem = (id: string) => {
    setItems(items.filter((it) => it.id !== id));
  };

  const total = items.filter((i) => i.text.trim()).length;
  const completed = items.filter((i) => i.text.trim() && i.isCompleted).length;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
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
            <TouchableOpacity onPress={handleShare} style={[styles.actionBtn, { backgroundColor: colors.surface }]}>
              <Share2 size={18} color={colors.text} />
            </TouchableOpacity>

            {checklistToEdit && (
              <TouchableOpacity onPress={handleDelete} style={[styles.actionBtn, { backgroundColor: colors.danger + '18' }]}>
                <Trash2 size={18} color={colors.danger} />
              </TouchableOpacity>
            )}

            <TouchableOpacity style={[styles.doneBtn, { backgroundColor: selectedColor || colors.primary }]} onPress={handleSave}>
              <Text style={styles.doneBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
          {/* Title Input */}
          <TextInput
            style={[styles.titleInput, { color: colors.text }]}
            placeholder="Checklist Title..."
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
          />

          {/* Description */}
          <TextInput
            style={[styles.descInput, { color: colors.textSecondary }]}
            placeholder="Add brief description or notes..."
            placeholderTextColor={colors.textMuted}
            value={description}
            onChangeText={setDescription}
          />

          {/* Progress bar banner */}
          <View style={[styles.progressBanner, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressTitle, { color: colors.text }]}>Progress Tracker</Text>
              <Text style={[styles.progressValue, { color: selectedColor }]}>
                {completed} of {total} items ({progressPercent}%)
              </Text>
            </View>
            <View style={[styles.progressBarTrack, { backgroundColor: colors.background }]}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progressPercent}%`, backgroundColor: selectedColor },
                ]}
              />
            </View>
          </View>

          {/* Meta & Folder Row */}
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

          {/* Checklist Items */}
          <View style={styles.itemsList}>
            {items.map((item) => (
              <View key={item.id} style={[styles.itemCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                <TouchableOpacity onPress={() => toggleItem(item.id)} style={styles.checkToggle}>
                  {item.isCompleted ? (
                    <CheckCircle2 size={20} color={selectedColor} />
                  ) : (
                    <Square size={20} color={colors.textSecondary} />
                  )}
                </TouchableOpacity>

                <TextInput
                  style={[
                    styles.itemInput,
                    {
                      color: item.isCompleted ? colors.textMuted : colors.text,
                      textDecorationLine: item.isCompleted ? 'line-through' : 'none',
                    },
                  ]}
                  placeholder="Task item..."
                  placeholderTextColor={colors.textMuted}
                  value={item.text}
                  onChangeText={(txt) => updateItemText(item.id, txt)}
                />

                <TouchableOpacity onPress={() => removeItem(item.id)} style={styles.removeBtn}>
                  <X size={16} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Quick Add Bar */}
          <View style={[styles.addBar, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
            <TextInput
              style={[styles.addInput, { color: colors.text }]}
              placeholder="+ Add new task item..."
              placeholderTextColor={colors.textMuted}
              value={newItemText}
              onChangeText={setNewItemText}
              onSubmitEditing={handleAddItem}
              returnKeyType="done"
            />

            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: selectedColor, opacity: newItemText.trim() ? 1 : 0.6 }]}
              onPress={handleAddItem}
              disabled={!newItemText.trim()}
            >
              <Plus size={16} color="#FFFFFF" strokeWidth={3} />
            </TouchableOpacity>
          </View>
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
  headerBtn: {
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
    marginBottom: 4,
    padding: 0,
  },
  descInput: {
    fontSize: 14,
    marginBottom: 16,
    padding: 0,
  },
  progressBanner: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  metaRow: {
    marginBottom: 16,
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
  itemsList: {
    gap: 10,
    marginBottom: 16,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  checkToggle: {
    paddingRight: 10,
  },
  itemInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  removeBtn: {
    padding: 4,
  },
  addBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 40,
  },
  addInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
    padding: 0,
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
