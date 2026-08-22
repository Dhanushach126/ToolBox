import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Folder as FolderIcon, MoreVertical, Pin, ChevronRight } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { Folder } from '../../types';

interface FolderCardProps {
  folder: Folder;
  onPress: () => void;
  onEdit?: () => void;
}

export const FolderCard: React.FC<FolderCardProps> = ({ folder, onPress, onEdit }) => {
  const { colors } = useThemeStore();
  const { getItemCountsForFolder, togglePinItem } = useVaultStore();

  const counts = getItemCountsForFolder(folder.id);
  const folderColor = folder.color || colors.primary;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.cardBg,
          borderColor: colors.cardBorder,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: folderColor + '20', borderColor: folderColor }]}>
          <FolderIcon size={20} color={folderColor} />
        </View>

        <View style={styles.actions}>
          {folder.isPinned && (
            <TouchableOpacity
              onPress={() => togglePinItem(folder.id, 'folder')}
              style={styles.pinBadge}
            >
              <Pin size={12} color={colors.accent} fill={colors.accent} />
            </TouchableOpacity>
          )}
          {onEdit && (
            <TouchableOpacity onPress={onEdit} style={styles.menuBtn}>
              <MoreVertical size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
        {folder.name}
      </Text>

      <View style={styles.footer}>
        <Text style={[styles.countText, { color: colors.textSecondary }]}>
          {counts.total === 0 ? 'Empty' : `${counts.total} ${counts.total === 1 ? 'item' : 'items'}`}
        </Text>
        <ChevronRight size={14} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    minHeight: 110,
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pinBadge: {
    padding: 4,
  },
  menuBtn: {
    padding: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 8,
    letterSpacing: -0.2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  countText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
