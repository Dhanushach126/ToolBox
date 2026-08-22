import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Shield } from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';

interface PrivacyShieldProps {
  visible: boolean;
}

export const PrivacyShield: React.FC<PrivacyShieldProps> = ({ visible }) => {
  const { colors } = useThemeStore();

  if (!visible) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Shield size={48} color={colors.primaryLight} />
        <Text style={[styles.title, { color: colors.text }]}>Secure Vault</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Protected by AES-256 Encryption
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    padding: 32,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
});
