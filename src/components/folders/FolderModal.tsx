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
} from 'react-native';
import { X, Check, Trash2, Folder as FolderIcon, CornerDownRight } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { DEFAULT_FOLDER_COLORS } from '../../constants/theme';
import { Folder } from '../../types';

interface FolderModalProps {
  visible: boolean;
  folderToEdit?: Folder | null;
  onClose: () => void;
}

export const FolderModal: React.FC<FolderModalProps> = ({
  visible,
  folderToEdit,
  onClose,
}) => {
  const { colors } = useThemeStore();
  const {
    folders,
    activeFolderId,
    createFolder,
    updateFolder,
    deleteFolder,
  } = useVaultStore();

  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(DEFAULT_FOLDER_COLORS[0]);
  const [parentId, setParentId] = useState<string | null>(activeFolderId);

  useEffect(() => {
    if (folderToEdit) {
      setName(folderToEdit.name);
      setSelectedColor(folderToEdit.color || DEFAULT_FOLDER_COLORS[0]);
      setParentId(folderToEdit.parentId);
    } else {
      setName('');
      setSelectedColor(DEFAULT_FOLDER_COLORS[0]);
      setParentId(activeFolderId);
    }
  }, [folderToEdit, activeFolderId, visible]);

  const handleSave = () => {
    if (!name.trim()) return;

    if (folderToEdit) {
      updateFolder(folderToEdit.id, {
        name: name.trim(),
        color: selectedColor,
        parentId,
      });
    } else {
      createFolder(name.trim(), selectedColor, parentId);
    }
    onClose();
  };

  const handleDelete = () => {
    if (!folderToEdit) return;

    const confirmDelete = () => {
      deleteFolder(folderToEdit.id, false);
      onClose();
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Delete folder "${folderToEdit.name}" and move items to Trash?`)) {
        confirmDelete();
      }
    } else {
      Alert.alert(
        'Delete Folder',
        `Are you sure you want to delete "${folderToEdit.name}"? Contained items will also be moved to Trash.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: confirmDelete },
        ]
      );
    }
  };

  // Filter out the current folder and its children from parent candidates to prevent cyclic loops
  const eligibleParents = folders.filter(
    (f) => !f.isDeleted && (!folderToEdit || (f.id !== folderToEdit.id && f.parentId !== folderToEdit.id))
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlayBg }]}>
        <View style={[styles.modalCard, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.titleRow}>
              <View style={[styles.iconBadge, { backgroundColor: selectedColor + '25', borderColor: selectedColor }]}>
                <FolderIcon size={18} color={selectedColor} />
              </View>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {folderToEdit ? 'Edit Folder' : 'New Folder'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            {/* Folder Name */}
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Folder Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
              placeholder="e.g. Work Documents, Identity & Passports..."
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              autoFocus={!folderToEdit}
            />

            {/* Color Palette */}
            <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: 16 }]}>Folder Color</Text>
            <View style={styles.paletteRow}>
              {DEFAULT_FOLDER_COLORS.map((c) => {
                const isSelected = selectedColor === c;
                return (
                  <TouchableOpacity
                    key={c}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: c, borderColor: isSelected ? '#FFFFFF' : 'transparent' },
                    ]}
                    onPress={() => setSelectedColor(c)}
                    activeOpacity={0.8}
                  >
                    {isSelected && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Parent Folder / Nesting Selector */}
            <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: 18 }]}>Location / Parent Folder</Text>
            <View style={styles.parentList}>
              <TouchableOpacity
                style={[
                  styles.parentOption,
                  {
                    backgroundColor: parentId === null ? colors.primary + '18' : colors.surface,
                    borderColor: parentId === null ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setParentId(null)}
              >
                <FolderIcon size={15} color={parentId === null ? colors.primaryLight : colors.textSecondary} />
                <Text style={[styles.parentOptionText, { color: parentId === null ? colors.text : colors.textSecondary }]}>
                  Root (Main Vault)
                </Text>
              </TouchableOpacity>

              {eligibleParents.map((pf) => (
                <TouchableOpacity
                  key={pf.id}
                  style={[
                    styles.parentOption,
                    {
                      backgroundColor: parentId === pf.id ? colors.primary + '18' : colors.surface,
                      borderColor: parentId === pf.id ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setParentId(pf.id)}
                >
                  <CornerDownRight size={14} color={pf.color || colors.primary} />
                  <Text style={[styles.parentOptionText, { color: parentId === pf.id ? colors.text : colors.textSecondary }]}>
                    {pf.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
            {folderToEdit ? (
              <TouchableOpacity
                style={[styles.deleteBtn, { backgroundColor: colors.danger + '18', borderColor: colors.danger }]}
                onPress={handleDelete}
              >
                <Trash2 size={16} color={colors.danger} />
                <Text style={[styles.deleteBtnText, { color: colors.danger }]}>Delete</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}

            <View style={styles.rightButtons}>
              <TouchableOpacity style={[styles.cancelButton, { backgroundColor: colors.surface }]} onPress={onClose}>
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: selectedColor || colors.primary, opacity: name.trim() ? 1 : 0.6 }]}
                onPress={handleSave}
                disabled={!name.trim()}
              >
                <Text style={styles.saveButtonText}>{folderToEdit ? 'Save Changes' : 'Create Folder'}</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    maxHeight: '85%',
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  formScroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 44,
    fontSize: 14,
  },
  paletteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parentList: {
    gap: 8,
    marginBottom: 20,
  },
  parentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  parentOptionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  deleteBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  rightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cancelButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cancelButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  saveButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
