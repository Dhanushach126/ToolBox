import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { LayoutGrid, FolderClosed, FileText, CheckSquare, Image as ImageIcon, Settings } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { TabType } from '../../types';

interface BottomNavigationProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  badgeCounts?: {
    notes: number;
    checklists: number;
    media: number;
    folders: number;
  };
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onSelectTab,
  badgeCounts,
}) => {
  const { colors } = useThemeStore();

  const tabs: { id: TabType; label: string; icon: any; count?: number }[] = [
    { id: 'all', label: 'Vault', icon: LayoutGrid },
    { id: 'folders', label: 'Folders', icon: FolderClosed, count: badgeCounts?.folders },
    { id: 'notes', label: 'Notes', icon: FileText, count: badgeCounts?.notes },
    { id: 'checklists', label: 'Lists', icon: CheckSquare, count: badgeCounts?.checklists },
    { id: 'media', label: 'Media', icon: ImageIcon, count: badgeCounts?.media },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.tabBarBg, borderTopColor: colors.border }]}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const IconComponent = tab.icon;

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabItem}
            onPress={() => onSelectTab(tab.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconWrapper, isActive && { backgroundColor: colors.primary + '20' }]}>
              <IconComponent
                size={20}
                color={isActive ? colors.primaryLight : colors.textSecondary}
                strokeWidth={isActive ? 2.3 : 1.8}
              />
              {tab.count !== undefined && tab.count > 0 && (
                <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.badgeText}>{tab.count > 99 ? '99+' : tab.count}</Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.label,
                {
                  color: isActive ? colors.primaryLight : colors.textSecondary,
                  fontWeight: isActive ? '700' : '500',
                },
              ]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    borderTopWidth: 1,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  iconWrapper: {
    width: 36,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -5,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  label: {
    fontSize: 10,
    marginTop: 2,
  },
});
