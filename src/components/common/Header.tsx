import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Lock, Search, Grid, List, ShieldCheck, Folder as FolderIcon, ChevronLeft } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useVaultStore } from '../../store/useVaultStore';

interface HeaderProps {
  title?: string;
  onOpenSearch?: () => void;
  onBack?: () => void;
  showBack?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Secure Vault',
  onOpenSearch,
  onBack,
  showBack = false,
}) => {
  const { colors } = useThemeStore();
  const { lock, isPinSet } = useAuthStore();
  const { viewMode, setViewMode, activeFolderId, folders } = useVaultStore();

  const activeFolder = activeFolderId ? folders.find((f) => f.id === activeFolderId) : null;
  const displayTitle = activeFolder ? activeFolder.name : title;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
      <View style={styles.leftContainer}>
        {showBack ? (
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: colors.surface }]}
            onPress={onBack}
            activeOpacity={0.7}
          >
            <ChevronLeft size={20} color={colors.text} />
          </TouchableOpacity>
        ) : activeFolder ? (
          <View style={[styles.folderBadge, { backgroundColor: activeFolder.color + '22', borderColor: activeFolder.color }]}>
            <FolderIcon size={16} color={activeFolder.color} />
          </View>
        ) : (
          <View style={[styles.shieldBadge, { backgroundColor: colors.primary + '22', borderColor: colors.primary }]}>
            <ShieldCheck size={18} color={colors.primary} />
          </View>
        )}

        <View style={styles.titleWrapper}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {displayTitle}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {activeFolder ? 'Protected Folder' : 'AES-256 Encrypted'}
          </Text>
        </View>
      </View>

      <View style={styles.rightContainer}>
        {onOpenSearch && (
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: colors.surface }]}
            onPress={onOpenSearch}
            activeOpacity={0.7}
          >
            <Search size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.iconButton, { backgroundColor: colors.surface }]}
          onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          activeOpacity={0.7}
        >
          {viewMode === 'grid' ? (
            <List size={18} color={colors.textSecondary} />
          ) : (
            <Grid size={18} color={colors.textSecondary} />
          )}
        </TouchableOpacity>

        {isPinSet && (
          <TouchableOpacity
            style={[styles.lockButton, { backgroundColor: colors.primary }]}
            onPress={lock}
            activeOpacity={0.8}
          >
            <Lock size={15} color="#FFFFFF" />
            <Text style={styles.lockText}>Lock</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 12 : 14,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  shieldBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  folderBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  titleWrapper: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 5,
  },
  lockText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
