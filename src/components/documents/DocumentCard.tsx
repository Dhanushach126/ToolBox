import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FileText, Pin, Star, Calendar, HardDrive } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { DocumentItem } from '../../types';

interface DocumentCardProps {
  document: DocumentItem;
  onPress: () => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({ document, onPress }) => {
  const { colors } = useThemeStore();
  const { togglePinItem, toggleFavoriteItem, folders } = useVaultStore();

  const folder = document.folderId ? folders.find((f) => f.id === document.folderId) : null;
  const formattedDate = new Date(document.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const cleanSnippet = (document.extractedText || '').replace(/\n+/g, ' ').trim().slice(0, 100);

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
        <View style={styles.headerLeft}>
          <View style={[styles.iconBadge, { backgroundColor: colors.primary + '20' }]}>
            <FileText size={16} color={colors.primaryLight} />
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
            onPress={() => toggleFavoriteItem(document.id, 'document')}
            style={styles.actionIcon}
          >
            <Star
              size={15}
              color={document.isFavorite ? colors.warning : colors.textMuted}
              fill={document.isFavorite ? colors.warning : 'transparent'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => togglePinItem(document.id, 'document')}
            style={styles.actionIcon}
          >
            <Pin
              size={15}
              color={document.isPinned ? colors.accent : colors.textMuted}
              fill={document.isPinned ? colors.accent : 'transparent'}
            />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {document.title}
      </Text>

      {cleanSnippet.length > 0 ? (
        <Text style={[styles.snippet, { color: colors.textSecondary }]} numberOfLines={2}>
          {cleanSnippet}
        </Text>
      ) : (
        <Text style={[styles.snippet, { color: colors.textMuted }]}>
          {document.mimeType.includes('pdf') ? 'Encrypted PDF Document' : 'Encrypted File'}
        </Text>
      )}

      <View style={styles.footer}>
        <View style={styles.dateWrapper}>
          <Calendar size={12} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>{formattedDate}</Text>
        </View>

        {document.fileSize && (
          <Text style={[styles.sizeText, { color: colors.textMuted }]}>
            {formatFileSize(document.fileSize)}
          </Text>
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
  sizeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
