import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { ChevronRight, Home, Folder } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';

export const BreadcrumbNav: React.FC = () => {
  const { colors } = useThemeStore();
  const { activeFolderId, setActiveFolderId, getBreadcrumbs } = useVaultStore();

  const breadcrumbs = getBreadcrumbs(activeFolderId);

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceSubtle, borderBottomColor: colors.border }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Root button */}
        <TouchableOpacity
          style={[styles.crumbItem, !activeFolderId && { backgroundColor: colors.primary + '20' }]}
          onPress={() => setActiveFolderId(null)}
          activeOpacity={0.7}
        >
          <Home size={14} color={!activeFolderId ? colors.primaryLight : colors.textSecondary} />
          <Text
            style={[
              styles.crumbText,
              { color: !activeFolderId ? colors.primaryLight : colors.textSecondary, fontWeight: !activeFolderId ? '700' : '500' },
            ]}
          >
            Vault
          </Text>
        </TouchableOpacity>

        {breadcrumbs.map((folder, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <React.Fragment key={folder.id}>
              <ChevronRight size={14} color={colors.textMuted} style={styles.separator} />
              <TouchableOpacity
                style={[
                  styles.crumbItem,
                  isLast && { backgroundColor: folder.color + '25', borderColor: folder.color, borderWidth: 1 },
                ]}
                onPress={() => setActiveFolderId(folder.id)}
                activeOpacity={0.7}
              >
                <Folder size={13} color={folder.color || colors.primary} />
                <Text
                  style={[
                    styles.crumbText,
                    {
                      color: isLast ? colors.text : colors.textSecondary,
                      fontWeight: isLast ? '700' : '500',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {folder.name}
                </Text>
              </TouchableOpacity>
            </React.Fragment>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16,
  },
  crumbItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 5,
  },
  crumbText: {
    fontSize: 12,
  },
  separator: {
    marginHorizontal: 2,
  },
});
