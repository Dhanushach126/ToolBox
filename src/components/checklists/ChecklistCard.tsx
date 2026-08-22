import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CheckSquare, Square, Pin, Star, CheckCircle2, Calendar } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { Checklist } from '../../types';

interface ChecklistCardProps {
  checklist: Checklist;
  onPress: () => void;
}

export const ChecklistCard: React.FC<ChecklistCardProps> = ({ checklist, onPress }) => {
  const { colors } = useThemeStore();
  const { togglePinItem, toggleFavoriteItem, toggleChecklistItem, folders } = useVaultStore();

  const folder = checklist.folderId ? folders.find((f) => f.id === checklist.folderId) : null;
  const totalItems = checklist.items.length;
  const completedItems = checklist.items.filter((i) => i.isCompleted).length;
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const formattedDate = new Date(checklist.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  const cardColor = checklist.color || colors.success;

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
      {/* Top Row */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.iconBadge, { backgroundColor: cardColor + '20' }]}>
            <CheckSquare size={16} color={cardColor} />
          </View>
          {folder && (
            <View style={[styles.folderChip, { backgroundColor: folder.color + '18', borderColor: folder.color }]}>
              <Text style={[styles.folderChipText, { color: folder.color }]} numberOfLines={1}>
                {folder.name}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => toggleFavoriteItem(checklist.id, 'checklist')}
            style={styles.actionIcon}
          >
            <Star
              size={15}
              color={checklist.isFavorite ? colors.warning : colors.textMuted}
              fill={checklist.isFavorite ? colors.warning : 'transparent'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => togglePinItem(checklist.id, 'checklist')}
            style={styles.actionIcon}
          >
            <Pin
              size={15}
              color={checklist.isPinned ? colors.accent : colors.textMuted}
              fill={checklist.isPinned ? colors.accent : 'transparent'}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Title */}
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {checklist.title || 'Untitled Checklist'}
      </Text>

      {/* Progress Bar */}
      <View style={styles.progressSection}>
        <View style={styles.progressTextRow}>
          <Text style={[styles.progressCount, { color: colors.textSecondary }]}>
            {completedItems}/{totalItems} Completed
          </Text>
          <Text style={[styles.progressPercent, { color: cardColor }]}>{progressPercent}%</Text>
        </View>
        <View style={[styles.progressBarTrack, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${progressPercent}%`,
                backgroundColor: progressPercent === 100 ? colors.success : cardColor,
              },
            ]}
          />
        </View>
      </View>

      {/* Item Snippets with live toggle */}
      {checklist.items.slice(0, 3).map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.itemRow}
          onPress={() => toggleChecklistItem(checklist.id, item.id)}
          activeOpacity={0.7}
        >
          {item.isCompleted ? (
            <CheckCircle2 size={16} color={colors.success} />
          ) : (
            <Square size={16} color={colors.textSecondary} />
          )}
          <Text
            style={[
              styles.itemText,
              {
                color: item.isCompleted ? colors.textMuted : colors.text,
                textDecorationLine: item.isCompleted ? 'line-through' : 'none',
              },
            ]}
            numberOfLines={1}
          >
            {item.text}
          </Text>
        </TouchableOpacity>
      ))}

      {checklist.items.length > 3 && (
        <Text style={[styles.moreItemsText, { color: colors.textMuted }]}>
          +{checklist.items.length - 3} more items...
        </Text>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.dateWrapper}>
          <Calendar size={12} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>{formattedDate}</Text>
        </View>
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
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    maxWidth: 120,
  },
  folderChipText: {
    fontSize: 10,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionIcon: {
    padding: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
    marginBottom: 8,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  progressCount: {
    fontSize: 11,
    fontWeight: '500',
  },
  progressPercent: {
    fontSize: 11,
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
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 3,
  },
  itemText: {
    fontSize: 13,
    flex: 1,
  },
  moreItemsText: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 4,
    paddingLeft: 24,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  dateWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
