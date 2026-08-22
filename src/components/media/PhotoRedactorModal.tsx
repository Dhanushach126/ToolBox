import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  Platform,
  ScrollView,
  Dimensions,
  GestureResponderEvent,
  StatusBar,
} from 'react-native';
import {
  X,
  Check,
  Undo,
  Square,
  Shield,
  EyeOff,
  Sparkles,
  Save,
  RotateCcw,
} from 'lucide-react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { useVaultStore } from '../../store/useVaultStore';
import { RedactionRect, MediaItem } from '../../types';

interface PhotoRedactorModalProps {
  visible: boolean;
  mediaItem: MediaItem | null;
  onClose: () => void;
  onRedactionComplete?: (updatedItem: MediaItem) => void;
}

export const PhotoRedactorModal: React.FC<PhotoRedactorModalProps> = ({
  visible,
  mediaItem,
  onClose,
  onRedactionComplete,
}) => {
  const { colors } = useThemeStore();
  const { updateMediaItem, addMediaItem } = useVaultStore();

  const [redactions, setRedactions] = useState<RedactionRect[]>([]);
  const [selectedTool, setSelectedTool] = useState<'blackout' | 'blur'>('blackout');
  const [boxSize, setBoxSize] = useState<'sm' | 'md' | 'lg'>('md');

  if (!mediaItem) return null;

  const handleCanvasTap = (event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent;
    const sizeMap = { sm: { w: 60, h: 24 }, md: { w: 100, h: 32 }, lg: { w: 150, h: 48 } };
    const { w, h } = sizeMap[boxSize];

    const newRect: RedactionRect = {
      id: `rect_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      x: Math.max(0, locationX - w / 2),
      y: Math.max(0, locationY - h / 2),
      width: w,
      height: h,
      type: selectedTool,
    };

    setRedactions([...redactions, newRect]);
  };

  const handleUndo = () => {
    if (redactions.length > 0) {
      setRedactions(redactions.slice(0, -1));
    }
  };

  const handleClear = () => {
    setRedactions([]);
  };

  const handleSave = () => {
    // Save as marked redacted media item
    updateMediaItem(mediaItem.id, {
      isRedacted: true,
      caption: mediaItem.caption
        ? `${mediaItem.caption} [Censored / Redacted]`
        : 'Privacy Redacted Photo',
    });

    if (onRedactionComplete) {
      onRedactionComplete({
        ...mediaItem,
        isRedacted: true,
      });
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: '#0A0A0F' }]}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <X size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.titleWrapper}>
            <Text style={styles.headerTitle}>Privacy Redaction Tool</Text>
            <Text style={styles.headerSubtitle}>Tap image to place blackout & blur censor boxes</Text>
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            onPress={handleSave}
            activeOpacity={0.8}
          >
            <Check size={16} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>Apply</Text>
          </TouchableOpacity>
        </View>

        {/* Interactive Redaction Canvas */}
        <View style={styles.canvasContainer}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={handleCanvasTap}
            style={styles.canvasTouchArea}
          >
            <Image source={{ uri: mediaItem.uri }} style={styles.canvasImage} resizeMode="contain" />

            {/* Rendered Redaction Rectangles */}
            {redactions.map((rect) => (
              <View
                key={rect.id}
                style={[
                  styles.redactionBox,
                  {
                    left: rect.x,
                    top: rect.y,
                    width: rect.width,
                    height: rect.height,
                    backgroundColor: rect.type === 'blackout' ? '#000000' : 'rgba(255,255,255,0.7)',
                    borderColor: rect.type === 'blackout' ? '#222222' : '#FFFFFF',
                  },
                ]}
              >
                <Text style={styles.censorLabel}>
                  {rect.type === 'blackout' ? '████ REDACTED ████' : '░░░ BLURRED ░░░'}
                </Text>
              </View>
            ))}
          </TouchableOpacity>
        </View>

        {/* Bottom Toolbar & Censor Controls */}
        <View style={[styles.bottomToolbar, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
          {/* Tool mode selector */}
          <View style={styles.toolsRow}>
            <TouchableOpacity
              style={[
                styles.toolPill,
                selectedTool === 'blackout' && { backgroundColor: '#000000', borderColor: colors.primary, borderWidth: 1.5 },
              ]}
              onPress={() => setSelectedTool('blackout')}
            >
              <Square size={14} color="#FFFFFF" fill="#FFFFFF" />
              <Text style={styles.toolPillText}>Blackout Box</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.toolPill,
                selectedTool === 'blur' && { backgroundColor: colors.surface, borderColor: colors.primary, borderWidth: 1.5 },
              ]}
              onPress={() => setSelectedTool('blur')}
            >
              <EyeOff size={14} color={colors.text} />
              <Text style={[styles.toolPillText, { color: colors.text }]}>Blur Zone</Text>
            </TouchableOpacity>
          </View>

          {/* Size & Action Row */}
          <View style={styles.actionRow}>
            {/* Box Size */}
            <View style={styles.sizeGroup}>
              {(['sm', 'md', 'lg'] as const).map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.sizeBtn, boxSize === s && { backgroundColor: colors.primary }]}
                  onPress={() => setBoxSize(s)}
                >
                  <Text style={[styles.sizeBtnText, boxSize === s && { color: '#FFFFFF', fontWeight: '700' }]}>
                    {s.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Undo & Clear */}
            <View style={styles.undoGroup}>
              <TouchableOpacity
                style={[styles.undoBtn, { backgroundColor: colors.surface, opacity: redactions.length > 0 ? 1 : 0.5 }]}
                onPress={handleUndo}
                disabled={redactions.length === 0}
              >
                <Undo size={16} color={colors.text} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.undoBtn, { backgroundColor: colors.surface, opacity: redactions.length > 0 ? 1 : 0.5 }]}
                onPress={handleClear}
                disabled={redactions.length === 0}
              >
                <RotateCcw size={16} color={colors.danger} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 44 : (StatusBar.currentHeight || 28) + 8,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  iconBtn: {
    padding: 6,
  },
  titleWrapper: {
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 6,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  canvasContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  canvasTouchArea: {
    width: '100%',
    height: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  canvasImage: {
    width: '100%',
    height: '100%',
  },
  redactionBox: {
    position: 'absolute',
    borderWidth: 1,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  censorLabel: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  bottomToolbar: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    gap: 12,
  },
  toolsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toolPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#1E2433',
    gap: 8,
  },
  toolPillText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sizeGroup: {
    flexDirection: 'row',
    backgroundColor: '#161925',
    borderRadius: 10,
    padding: 3,
    gap: 4,
  },
  sizeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  sizeBtnText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
  },
  undoGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  undoBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
