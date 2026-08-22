import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { Image as ImageIcon, Pin, Star, Calendar } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { MediaItem } from '../../types';

interface MediaGridProps {
  items: MediaItem[];
  onSelectMedia: (item: MediaItem) => void;
}

export const MediaGrid: React.FC<MediaGridProps> = ({ items, onSelectMedia }) => {
  const { colors } = useThemeStore();
  const { togglePinItem, toggleFavoriteItem, folders } = useVaultStore();

  const screenWidth = Dimensions.get('window').width;
  const isTabletOrLarge = screenWidth > 600;
  const itemWidth = isTabletOrLarge ? (screenWidth - 48) / 3 : (screenWidth - 40) / 2;

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={[styles.emptyIconCircle, { backgroundColor: colors.surface }]}>
          <ImageIcon size={32} color={colors.textSecondary} />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>No Media Found</Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
          Import sensitive images or take private photos to store securely in your isolated vault.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.gridContainer}>
      {items.map((media) => {
        const folder = media.folderId ? folders.find((f) => f.id === media.folderId) : null;
        const formattedDate = new Date(media.createdAt).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        });

        return (
          <TouchableOpacity
            key={media.id}
            style={[
              styles.card,
              {
                width: itemWidth,
                backgroundColor: colors.cardBg,
                borderColor: colors.cardBorder,
              },
            ]}
            onPress={() => onSelectMedia(media)}
            activeOpacity={0.8}
          >
            {/* Image Preview */}
            <View style={styles.imageWrapper}>
              <Image source={{ uri: media.uri }} style={styles.thumbnail} resizeMode="cover" />

              {/* Floating actions */}
              <View style={styles.topFloatRow}>
                <TouchableOpacity
                  onPress={() => toggleFavoriteItem(media.id, 'media')}
                  style={[styles.floatIconBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
                >
                  <Star
                    size={13}
                    color={media.isFavorite ? colors.warning : '#FFFFFF'}
                    fill={media.isFavorite ? colors.warning : 'transparent'}
                  />
                </TouchableOpacity>

                {media.isPinned && (
                  <View style={[styles.floatIconBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
                    <Pin size={13} color={colors.accent} fill={colors.accent} />
                  </View>
                )}
              </View>

              {folder && (
                <View style={[styles.folderBadge, { backgroundColor: folder.color + 'D9' }]}>
                  <Text style={styles.folderBadgeText} numberOfLines={1}>
                    {folder.name}
                  </Text>
                </View>
              )}
            </View>

            {/* Details */}
            <View style={styles.details}>
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                {media.title || media.fileName}
              </Text>
              {media.caption && (
                <Text style={[styles.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                  {media.caption}
                </Text>
              )}
              <View style={styles.dateRow}>
                <Calendar size={11} color={colors.textMuted} />
                <Text style={[styles.dateText, { color: colors.textMuted }]}>{formattedDate}</Text>
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  imageWrapper: {
    width: '100%',
    height: 120,
    position: 'relative',
    backgroundColor: '#1E2433',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  topFloatRow: {
    position: 'absolute',
    top: 6,
    right: 6,
    flexDirection: 'row',
    gap: 4,
  },
  floatIconBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    maxWidth: 90,
  },
  folderBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  details: {
    padding: 10,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
  },
  caption: {
    fontSize: 11,
    marginTop: 2,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  dateText: {
    fontSize: 10,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
});
