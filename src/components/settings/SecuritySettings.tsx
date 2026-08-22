import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
  Alert,
} from 'react-native';
import {
  Shield,
  KeyRound,
  Fingerprint,
  Clock,
  EyeOff,
  Palette,
  HardDrive,
  Database,
  Trash2,
  ChevronRight,
  Check,
  Download,
  Lock,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useVaultStore } from '../../store/useVaultStore';
import { THEME_PRESETS } from '../../constants/theme';
import { ThemePreset } from '../../types';
import { BackupRestoreModal } from './BackupRestoreModal';

interface SecuritySettingsProps {
  onOpenPinChange: () => void;
}

export const SecuritySettings: React.FC<SecuritySettingsProps> = ({ onOpenPinChange }) => {
  const { colors, preset, setPreset } = useThemeStore();
  const {
    isPinSet,
    isBiometricsEnabled,
    biometricStatus,
    autoLockMinutes,
    isPrivacyShieldEnabled,
    toggleBiometrics,
    setAutoLockMinutes,
    setPrivacyShield,
    lock,
  } = useAuthStore();
  const { notes, checklists, media, folders } = useVaultStore();

  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showAutoLockPicker, setShowAutoLockPicker] = useState(false);

  const autoLockOptions = [
    { label: 'Immediately (on background)', value: 0 },
    { label: 'After 1 minute', value: 1 },
    { label: 'After 5 minutes', value: 5 },
    { label: 'After 15 minutes', value: 15 },
    { label: 'Never (Manual lock only)', value: -1 },
  ];

  const currentAutoLockLabel =
    autoLockOptions.find((opt) => opt.value === autoLockMinutes)?.label || 'Immediately';

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.pageTitle, { color: colors.text }]}>Settings & Security</Text>
        <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
          Manage encryption, authentication locks, themes and data
        </Text>
      </View>

      {/* Security & Access Section */}
      <Text style={[styles.sectionTitle, { color: colors.primaryLight }]}>SECURITY & PROTECTION</Text>
      <View style={[styles.card, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
        {/* Master PIN */}
        <TouchableOpacity style={styles.row} onPress={onOpenPinChange} activeOpacity={0.7}>
          <View style={styles.rowLeft}>
            <View style={[styles.iconBadge, { backgroundColor: colors.primary + '20' }]}>
              <KeyRound size={18} color={colors.primaryLight} />
            </View>
            <View>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                {isPinSet ? 'Change Master PIN' : 'Set Master PIN'}
              </Text>
              <Text style={[styles.rowSubtitle, { color: colors.textSecondary }]}>
                {isPinSet ? '4-digit encryption passcode active' : 'Protect with 4-digit code'}
              </Text>
            </View>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Biometrics */}
        {biometricStatus.isSupported && (
          <View style={[styles.row, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconBadge, { backgroundColor: colors.accent + '20' }]}>
                <Fingerprint size={18} color={colors.accent} />
              </View>
              <View>
                <Text style={[styles.rowTitle, { color: colors.text }]}>Biometric Unlock</Text>
                <Text style={[styles.rowSubtitle, { color: colors.textSecondary }]}>
                  {biometricStatus.biometryType}
                </Text>
              </View>
            </View>
            <Switch
              value={isBiometricsEnabled}
              onValueChange={toggleBiometrics}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        )}

        {/* Auto-Lock Timeout */}
        <TouchableOpacity
          style={[styles.row, { borderTopColor: colors.border, borderTopWidth: 1 }]}
          onPress={() => setShowAutoLockPicker(!showAutoLockPicker)}
          activeOpacity={0.7}
        >
          <View style={styles.rowLeft}>
            <View style={[styles.iconBadge, { backgroundColor: colors.warning + '20' }]}>
              <Clock size={18} color={colors.warning} />
            </View>
            <View>
              <Text style={[styles.rowTitle, { color: colors.text }]}>Auto-Lock Timeout</Text>
              <Text style={[styles.rowSubtitle, { color: colors.textSecondary }]}>{currentAutoLockLabel}</Text>
            </View>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {showAutoLockPicker && (
          <View style={[styles.pickerBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {autoLockOptions.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.pickerItem, autoLockMinutes === opt.value && { backgroundColor: colors.primary + '18' }]}
                onPress={() => {
                  setAutoLockMinutes(opt.value);
                  setShowAutoLockPicker(false);
                }}
              >
                <Text style={[styles.pickerText, { color: autoLockMinutes === opt.value ? colors.primaryLight : colors.text }]}>
                  {opt.label}
                </Text>
                {autoLockMinutes === opt.value && <Check size={16} color={colors.primaryLight} />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Privacy Shield */}
        <View style={[styles.row, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
          <View style={styles.rowLeft}>
            <View style={[styles.iconBadge, { backgroundColor: colors.success + '20' }]}>
              <EyeOff size={18} color={colors.success} />
            </View>
            <View>
              <Text style={[styles.rowTitle, { color: colors.text }]}>Privacy Screen Shield</Text>
              <Text style={[styles.rowSubtitle, { color: colors.textSecondary }]}>
                Hide app preview in task switcher
              </Text>
            </View>
          </View>
          <Switch
            value={isPrivacyShieldEnabled}
            onValueChange={setPrivacyShield}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Theme & Aesthetics */}
      <Text style={[styles.sectionTitle, { color: colors.primaryLight, marginTop: 24 }]}>APPEARANCE & THEME</Text>
      <View style={[styles.card, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
        <View style={styles.themeGrid}>
          {(Object.keys(THEME_PRESETS) as ThemePreset[]).map((themeKey) => {
            const item = THEME_PRESETS[themeKey];
            const isSelected = preset === themeKey;
            return (
              <TouchableOpacity
                key={themeKey}
                style={[
                  styles.themeItem,
                  {
                    backgroundColor: item.colors.surface,
                    borderColor: isSelected ? item.colors.primary : item.colors.border,
                    borderWidth: isSelected ? 2 : 1,
                  },
                ]}
                onPress={() => setPreset(themeKey)}
                activeOpacity={0.7}
              >
                <View style={[styles.colorBlob, { backgroundColor: item.colors.primary }]} />
                <Text style={[styles.themeName, { color: item.colors.text }]}>{item.name}</Text>
                {isSelected && <Check size={14} color={item.colors.primaryLight} style={styles.themeCheck} />}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Backup & Data Storage */}
      <Text style={[styles.sectionTitle, { color: colors.primaryLight, marginTop: 24 }]}>BACKUP & STORAGE</Text>
      <View style={[styles.card, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
        <TouchableOpacity style={styles.row} onPress={() => setShowBackupModal(true)} activeOpacity={0.7}>
          <View style={styles.rowLeft}>
            <View style={[styles.iconBadge, { backgroundColor: colors.primary + '20' }]}>
              <Download size={18} color={colors.primaryLight} />
            </View>
            <View>
              <Text style={[styles.rowTitle, { color: colors.text }]}>Encrypted Backup & Restore</Text>
              <Text style={[styles.rowSubtitle, { color: colors.textSecondary }]}>Export or import protected file</Text>
            </View>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Storage stats */}
        <View style={[styles.statsRow, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: colors.text }]}>{folders.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Folders</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: colors.text }]}>{notes.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Notes</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: colors.text }]}>{checklists.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Lists</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: colors.text }]}>{media.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Photos</Text>
          </View>
        </View>
      </View>

      {/* Manual Lock Action */}
      {isPinSet && (
        <TouchableOpacity style={[styles.lockActionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={lock}>
          <Lock size={16} color={colors.primaryLight} />
          <Text style={[styles.lockActionText, { color: colors.primaryLight }]}>Lock Vault Now</Text>
        </TouchableOpacity>
      )}

      <View style={{ height: 40 }} />

      <BackupRestoreModal visible={showBackupModal} onClose={() => setShowBackupModal(false)} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  rowSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  pickerBox: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  pickerText: {
    fontSize: 13,
    fontWeight: '500',
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    padding: 14,
  },
  themeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
    width: '47%',
    position: 'relative',
  },
  colorBlob: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  themeName: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  themeCheck: {
    position: 'absolute',
    right: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 14,
  },
  statItem: {
    alignItems: 'center',
  },
  statNum: {
    fontSize: 16,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  lockActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 16,
    gap: 8,
  },
  lockActionText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
