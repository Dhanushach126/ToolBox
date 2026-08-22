import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { FileText, Pin, Star, Image as ImageIcon, Calendar } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { Note } from '../../types';

interface NoteCardProps {
  note: Note;
  onPress: () => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, onPress }) => {
  const { colors } = useThemeStore();
  const { togglePinItem, toggleFavoriteItem, folders } = useVaultStore();

  const folder = note.folderId ? folders.find((f) => f.id === note.folderId) : null;

  // Format date
  const formattedDate = new Date(note.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  // Strip markdown symbols for clean card preview
  const cleanSnippet = (note.content || '')
    .replace(/[#*`_>~-]/g, '')
    .replace(/\n+/g, ' ')
    .trim()
    .slice(0, 120);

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
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.iconBadge, { backgroundColor: (note.color || colors.primary) + '20' }]}>
            <FileText size={16} color={note.color || colors.primary} />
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
            onPress={() => toggleFavoriteItem(note.id, 'note')}
            style={styles.actionIcon}
          >
            <Star
              size={15}
              color={note.isFavorite ? colors.warning : colors.textMuted}
              fill={note.isFavorite ? colors.warning : 'transparent'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => togglePinItem(note.id, 'note')}
            style={styles.actionIcon}
          >
            <Pin
              size={15}
              color={note.isPinned ? colors.accent : colors.textMuted}
              fill={note.isPinned ? colors.accent : 'transparent'}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Title */}
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {note.title || 'Untitled Note'}
      </Text>

      {/* Content Preview */}
      {cleanSnippet.length > 0 && (
        <Text style={[styles.snippet, { color: colors.textSecondary }]} numberOfLines={3}>
          {cleanSnippet}
        </Text>
      )}

      {/* Tags & Attachments */}
      {note.tags && note.tags.length > 0 && (
        <View style={styles.tagsRow}>
          {note.tags.slice(0, 3).map((tag) => (
            <View key={tag} style={[styles.tagBadge, { backgroundColor: colors.badgeBg }]}>
              <Text style={[styles.tagText, { color: colors.primaryLight }]}>#{tag}</Text>
            </View>
          ))}
          {note.tags.length > 3 && (
            <Text style={[styles.moreTags, { color: colors.textMuted }]}>+{note.tags.length - 3}</Text>
          )}
        </View>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.dateWrapper}>
          <Calendar size={12} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>{formattedDate}</Text>
        </View>

        {note.imageAttachments && note.imageAttachments.length > 0 && (
          <View style={styles.attachmentBadge}>
            <ImageIcon size={12} color={colors.textSecondary} />
            <Text style={[styles.attachmentText, { color: colors.textSecondary }]}>
              {note.imageAttachments.length}
            </Text>
          </View>
        )}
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
    marginBottom: 6,
  },
  snippet: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  tagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  moreTags: {
    fontSize: 10,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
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
  attachmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  attachmentText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
