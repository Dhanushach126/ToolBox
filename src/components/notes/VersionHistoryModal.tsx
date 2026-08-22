import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import {
  X,
  History,
  RotateCcw,
  Clock,
  FileText,
  Check,
  ChevronRight,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { Note, NoteVersion } from '../../types';

interface VersionHistoryModalProps {
  visible: boolean;
  note: Note | null;
  onClose: () => void;
  onVersionRestored?: () => void;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  visible,
  note,
  onClose,
  onVersionRestored,
}) => {
  const { colors } = useThemeStore();
  const { restoreNoteVersion } = useVaultStore();

  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);

  if (!note) return null;

  const versions = note.versions || [];
  const selectedVersion =
    versions.find((v) => v.id === selectedVersionId) || versions[0] || null;

  const handleRestore = (version: NoteVersion) => {
    const confirmRestore = () => {
      restoreNoteVersion(note.id, version.id);
      if (onVersionRestored) onVersionRestored();
      onClose();
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Restore revision from ${new Date(version.timestamp).toLocaleTimeString()}? Current text will be preserved in version history.`)) {
        confirmRestore();
      }
    } else {
      Alert.alert(
        'Restore Note Version',
        `Revert to snapshot from ${new Date(version.timestamp).toLocaleString()}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Restore', style: 'default', onPress: confirmRestore },
        ]
      );
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <X size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.headerTitleRow}>
            <History size={18} color={colors.primaryLight} />
            <Text style={[styles.headerTitle, { color: colors.text }]}>Version History & Revisions</Text>
          </View>

          <View style={{ width: 32 }} />
        </View>

        {versions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Clock size={40} color={colors.textSecondary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Revision History</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Snapshots are automatically saved as you edit this note over time.
            </Text>
          </View>
        ) : (
          <View style={styles.body}>
            {/* Left/Top Timeline List */}
            <View style={[styles.timelineSection, { borderBottomColor: colors.border }]}>
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
                {versions.length} {versions.length === 1 ? 'SNAPSHOT' : 'SNAPSHOTS SAVED'}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.timelineScroll}>
                {versions.map((ver, idx) => {
                  const isSelected = selectedVersion?.id === ver.id;
                  const dateStr = new Date(ver.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  const dayStr = new Date(ver.timestamp).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <TouchableOpacity
                      key={ver.id}
                      style={[
                        styles.timelineCard,
                        {
                          backgroundColor: isSelected ? colors.primary + '20' : colors.cardBg,
                          borderColor: isSelected ? colors.primary : colors.cardBorder,
                        },
                      ]}
                      onPress={() => setSelectedVersionId(ver.id)}
                    >
                      <View style={styles.timelineCardHeader}>
                        <Clock size={12} color={isSelected ? colors.primaryLight : colors.textSecondary} />
                        <Text style={[styles.timeText, { color: isSelected ? colors.primaryLight : colors.textSecondary }]}>
                          {dateStr}
                        </Text>
                      </View>
                      <Text style={[styles.dayText, { color: colors.text }]} numberOfLines={1}>
                        {dayStr} {idx === 0 ? '(Latest)' : ''}
                      </Text>
                      <Text style={[styles.wordsText, { color: colors.textMuted }]}>
                        {ver.wordCount} words
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* Preview & Restore Panel */}
            {selectedVersion && (
              <ScrollView style={styles.previewScroll} contentContainerStyle={styles.previewContent}>
                <View style={styles.previewHeader}>
                  <View>
                    <Text style={[styles.previewTitle, { color: colors.text }]}>
                      {selectedVersion.title}
                    </Text>
                    <Text style={[styles.previewMeta, { color: colors.textSecondary }]}>
                      Recorded on {new Date(selectedVersion.timestamp).toLocaleString()} • {selectedVersion.wordCount} words
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.restoreBtn, { backgroundColor: colors.primary }]}
                    onPress={() => handleRestore(selectedVersion)}
                    activeOpacity={0.8}
                  >
                    <RotateCcw size={15} color="#FFFFFF" />
                    <Text style={styles.restoreBtnText}>Restore</Text>
                  </TouchableOpacity>
                </View>

                <View style={[styles.previewCard, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
                  <Text style={[styles.previewBody, { color: colors.text }]}>
                    {selectedVersion.content || '(Empty content snapshot)'}
                  </Text>
                </View>
              </ScrollView>
            )}
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 44 : (StatusBar.currentHeight || 28) + 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  body: {
    flex: 1,
  },
  timelineSection: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  timelineScroll: {
    flexDirection: 'row',
    gap: 10,
  },
  timelineCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: 110,
  },
  timelineCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dayText: {
    fontSize: 13,
    fontWeight: '700',
  },
  wordsText: {
    fontSize: 11,
    marginTop: 4,
  },
  previewScroll: {
    flex: 1,
  },
  previewContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  previewMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  restoreBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  previewCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 200,
  },
  previewBody: {
    fontSize: 14,
    lineHeight: 22,
  },
});
