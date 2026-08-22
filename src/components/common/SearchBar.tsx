import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, ScrollView, Text } from 'react-native';
import { Search, X, Pin, Star, FileText, CheckSquare, Image as ImageIcon, Folder } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { ItemType } from '../../types';

interface SearchBarProps {
  onClose?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onClose }) => {
  const { colors } = useThemeStore();
  const {
    searchQuery,
    setSearchQuery,
    activeFilterType,
    setActiveFilterType,
    notes,
    checklists,
  } = useVaultStore();

  // Extract unique tags from notes & checklists
  const allTags = Array.from(
    new Set([
      ...notes.flatMap((n) => n.tags || []),
      ...checklists.flatMap((c) => c.tags || []),
    ])
  );

  const filterChips: { id: ItemType | 'all'; label: string; icon: any }[] = [
    { id: 'all', label: 'All Items', icon: Search },
    { id: 'note', label: 'Notes', icon: FileText },
    { id: 'checklist', label: 'Lists', icon: CheckSquare },
    { id: 'media', label: 'Media', icon: ImageIcon },
    { id: 'folder', label: 'Folders', icon: Folder },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceSubtle, borderBottomColor: colors.border }]}>
      <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
        <Search size={18} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder="Search notes, texts, lists, tags..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoFocus={true}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
            <X size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
        {onClose && (
          <TouchableOpacity onPress={onClose} style={[styles.cancelBtn, { backgroundColor: colors.surface }]}>
            <Text style={[styles.cancelText, { color: colors.primaryLight }]}>Done</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
        {filterChips.map((chip) => {
          const isSelected = activeFilterType === chip.id;
          const IconComp = chip.icon;
          return (
            <TouchableOpacity
              key={chip.id}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setActiveFilterType(chip.id)}
              activeOpacity={0.7}
            >
              <IconComp size={13} color={isSelected ? '#FFFFFF' : colors.textSecondary} />
              <Text
                style={[
                  styles.chipText,
                  { color: isSelected ? '#FFFFFF' : colors.textSecondary, fontWeight: isSelected ? '700' : '500' },
                ]}
              >
                {chip.label}
              </Text>
            </TouchableOpacity>
          );
        })}

        {allTags.map((tag) => (
          <TouchableOpacity
            key={`tag_${tag}`}
            style={[
              styles.chip,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setSearchQuery(tag)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, { color: colors.textSecondary }]}>#{tag}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 42,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    height: '100%',
    padding: 0,
  },
  clearBtn: {
    padding: 4,
  },
  cancelBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 6,
  },
  cancelText: {
    fontSize: 13,
    fontWeight: '600',
  },
  chipsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingBottom: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 5,
  },
  chipText: {
    fontSize: 12,
  },
});
