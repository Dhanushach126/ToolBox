import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  AppState,
  AppStateStatus,
  StatusBar,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import {
  Plus,
  FileText,
  CheckSquare,
  Image as ImageIcon,
  Folder as FolderIcon,
  Search,
  Sparkles,
  Inbox,
  ScanText,
  QrCode,
  FileSpreadsheet,
} from 'lucide-react-native';

// Stores & Services
import { useThemeStore } from './src/store/useThemeStore';
import { useAuthStore } from './src/store/useAuthStore';
import { useVaultStore } from './src/store/useVaultStore';
import { FileService } from './src/services/fileService';

// Types
import { TabType, Note, Checklist, MediaItem, Folder, DocumentItem } from './src/types';

// Components
import { Header } from './src/components/common/Header';
import { BottomNavigation } from './src/components/common/BottomNavigation';
import { SearchBar } from './src/components/common/SearchBar';
import { PrivacyShield } from './src/components/common/PrivacyShield';
import { LockScreen } from './src/components/auth/LockScreen';
import { BreadcrumbNav } from './src/components/folders/BreadcrumbNav';
import { FolderCard } from './src/components/folders/FolderCard';
import { FolderModal } from './src/components/folders/FolderModal';
import { NoteCard } from './src/components/notes/NoteCard';
import { NoteEditorModal } from './src/components/notes/NoteEditorModal';
import { ChecklistCard } from './src/components/checklists/ChecklistCard';
import { ChecklistEditorModal } from './src/components/checklists/ChecklistEditorModal';
import { MediaGrid } from './src/components/media/MediaGrid';
import { ImageViewerModal } from './src/components/media/ImageViewerModal';
import { MediaImportSheet } from './src/components/media/MediaImportSheet';
import { SecuritySettings } from './src/components/settings/SecuritySettings';

// New Superpower Modals
import { DocumentScannerModal } from './src/components/scanner/DocumentScannerModal';
import { DocumentViewerModal } from './src/components/documents/DocumentViewerModal';
import { DocumentCard } from './src/components/documents/DocumentCard';
import { QRTransferModal } from './src/components/transfer/QRTransferModal';

export default function App() {
  const { colors, preset, loadSavedTheme } = useThemeStore();
  const {
    isInitialized,
    isUnlocked,
    isPinSet,
    isPrivacyShieldEnabled,
    sessionEncryptionKey,
    initSecurity,
    checkAutoLock,
    updateActivity,
  } = useAuthStore();

  const {
    folders,
    notes,
    checklists,
    media,
    documents,
    activeFolderId,
    setActiveFolderId,
    searchQuery,
    activeFilterType,
    viewMode,
    loadVault,
    saveVault,
    addDocumentItem,
  } = useVaultStore();

  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [showSearch, setShowSearch] = useState(false);
  const [isAppBackgrounded, setIsAppBackgrounded] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showPinSetupModal, setShowPinSetupModal] = useState(false);

  // Modal Editing States
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [showNoteModal, setShowNoteModal] = useState(false);

  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [showChecklistModal, setShowChecklistModal] = useState(false);

  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [showFolderModal, setShowFolderModal] = useState(false);

  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [showMediaImportSheet, setShowMediaImportSheet] = useState(false);

  // Superpower Modals
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<DocumentItem | null>(null);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [showQRTransferModal, setShowQRTransferModal] = useState(false);

  const appState = useRef(AppState.currentState);

  // 1. Initial Load & Security Bootstrap
  useEffect(() => {
    const bootstrap = async () => {
      await loadSavedTheme();
      await initSecurity();
    };
    bootstrap();
  }, []);

  // 2. Load / Save Encrypted Vault when session key is available
  useEffect(() => {
    if (isUnlocked && sessionEncryptionKey) {
      loadVault(sessionEncryptionKey);
    }
  }, [isUnlocked, sessionEncryptionKey]);

  useEffect(() => {
    if (isUnlocked && sessionEncryptionKey) {
      saveVault(sessionEncryptionKey);
    }
  }, [folders, notes, checklists, media, documents]);

  // 3. App State & Auto-Lock Lifecycle Handler
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (appState.current.match(/active/) && nextAppState.match(/inactive|background/)) {
        setIsAppBackgrounded(true);
        checkAutoLock();
      } else if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        setIsAppBackgrounded(false);
        checkAutoLock();
        updateActivity();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Document Picker (PDF / docs import)
  const handleImportDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'text/*', 'application/msword'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const saved = await FileService.saveMediaToVault(asset.uri, asset.name);
        addDocumentItem(
          asset.name,
          saved.localUri,
          saved.fileName,
          asset.mimeType || 'application/pdf',
          asset.size,
          activeFolderId
        );
      }
    } catch (err) {
      console.error('Import document failed:', err);
    }
  };

  // Show loading spinner while initializing storage
  if (!isInitialized) {
    return (
      <View style={[styles.loadingScreen, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // If Vault is locked, render LockScreen
  if (!isUnlocked || showPinSetupModal) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'left', 'right']}>
          <StatusBar barStyle={preset === 'light' ? 'dark-content' : 'light-content'} backgroundColor={colors.background} />
          <LockScreen
            mode={showPinSetupModal ? 'setup' : isPinSet ? 'unlock' : 'setup'}
            onSetupComplete={() => setShowPinSetupModal(false)}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // Data Filtering
  const cleanQuery = searchQuery.trim().toLowerCase();

  const filteredFolders = folders.filter((f) => {
    if (f.isDeleted) return false;
    if (activeTab === 'folders') {
      if (cleanQuery) return f.name.toLowerCase().includes(cleanQuery);
      return f.parentId === activeFolderId;
    }
    if (cleanQuery) return f.name.toLowerCase().includes(cleanQuery);
    return f.parentId === activeFolderId;
  });

  const filteredNotes = notes.filter((n) => {
    if (n.isDeleted) return false;
    if (activeTab === 'checklists' || activeTab === 'media' || activeTab === 'documents' || activeTab === 'folders') return false;
    if (cleanQuery) {
      const matchTitle = n.title.toLowerCase().includes(cleanQuery);
      const matchContent = n.content.toLowerCase().includes(cleanQuery);
      const matchTags = n.tags?.some((t) => t.toLowerCase().includes(cleanQuery));
      return matchTitle || matchContent || matchTags;
    }
    return n.folderId === activeFolderId;
  });

  const filteredChecklists = checklists.filter((c) => {
    if (c.isDeleted) return false;
    if (activeTab === 'notes' || activeTab === 'media' || activeTab === 'documents' || activeTab === 'folders') return false;
    if (cleanQuery) {
      const matchTitle = c.title.toLowerCase().includes(cleanQuery);
      const matchDesc = (c.description || '').toLowerCase().includes(cleanQuery);
      const matchItems = c.items.some((i) => i.text.toLowerCase().includes(cleanQuery));
      return matchTitle || matchDesc || matchItems;
    }
    return c.folderId === activeFolderId;
  });

  const filteredMedia = media.filter((m) => {
    if (m.isDeleted) return false;
    if (activeTab === 'notes' || activeTab === 'checklists' || activeTab === 'documents' || activeTab === 'folders') return false;
    if (cleanQuery) {
      const matchTitle = (m.title || m.fileName).toLowerCase().includes(cleanQuery);
      const matchCaption = (m.caption || '').toLowerCase().includes(cleanQuery);
      return matchTitle || matchCaption;
    }
    return m.folderId === activeFolderId;
  });

  const filteredDocuments = documents.filter((d) => {
    if (d.isDeleted) return false;
    if (activeTab === 'notes' || activeTab === 'checklists' || activeTab === 'media' || activeTab === 'folders') return false;
    if (cleanQuery) {
      const matchTitle = d.title.toLowerCase().includes(cleanQuery);
      const matchText = (d.extractedText || '').toLowerCase().includes(cleanQuery);
      return matchTitle || matchText;
    }
    return d.folderId === activeFolderId;
  });

  const totalVisibleItems =
    filteredFolders.length +
    filteredNotes.length +
    filteredChecklists.length +
    filteredMedia.length +
    filteredDocuments.length;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
        <StatusBar barStyle={preset === 'light' ? 'dark-content' : 'light-content'} backgroundColor={colors.background} />

        {/* Privacy Screen Shield when app switcher is active */}
        <PrivacyShield visible={isAppBackgrounded && isPrivacyShieldEnabled} />

        {/* Top Header */}
        <Header
          onOpenSearch={() => setShowSearch(!showSearch)}
          showBack={activeFolderId !== null}
          onBack={() => setActiveFolderId(null)}
        />

        {/* Search & Filter Bar */}
        {showSearch && <SearchBar onClose={() => setShowSearch(false)} />}

        {/* Breadcrumb Bar */}
        {activeTab !== 'settings' && <BreadcrumbNav />}

        {/* Main Content Area */}
        {activeTab === 'settings' ? (
          <SecuritySettings onOpenPinChange={() => setShowPinSetupModal(true)} />
        ) : (
          <ScrollView
            style={styles.contentScroll}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* Empty State */}
            {totalVisibleItems === 0 && (
              <View style={styles.emptyState}>
                <View style={[styles.emptyIconCircle, { backgroundColor: colors.surface }]}>
                  <Inbox size={36} color={colors.textSecondary} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>No Items in this Folder</Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                  Tap the '+' button below to scan documents with OCR, write notes, create checklists, or import PDFs.
                </Text>
              </View>
            )}

            {/* Folder Cards */}
            {filteredFolders.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>FOLDERS</Text>
                <View style={viewMode === 'grid' ? styles.gridRow : undefined}>
                  {filteredFolders.map((folder) => (
                    <View key={folder.id} style={viewMode === 'grid' ? styles.gridCol : undefined}>
                      <FolderCard
                        folder={folder}
                        onPress={() => setActiveFolderId(folder.id)}
                        onEdit={() => {
                          setSelectedFolder(folder);
                          setShowFolderModal(true);
                        }}
                      />
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Documents & PDFs */}
            {filteredDocuments.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>PDFS & DOCUMENTS</Text>
                <View style={viewMode === 'grid' ? styles.gridRow : undefined}>
                  {filteredDocuments.map((doc) => (
                    <View key={doc.id} style={viewMode === 'grid' ? styles.gridCol : undefined}>
                      <DocumentCard
                        document={doc}
                        onPress={() => {
                          setSelectedDocument(doc);
                          setShowDocumentViewer(true);
                        }}
                      />
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Notes & Texts */}
            {filteredNotes.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>NOTES & TEXTS</Text>
                <View style={viewMode === 'grid' ? styles.gridRow : undefined}>
                  {filteredNotes.map((note) => (
                    <View key={note.id} style={viewMode === 'grid' ? styles.gridCol : undefined}>
                      <NoteCard
                        note={note}
                        onPress={() => {
                          setSelectedNote(note);
                          setShowNoteModal(true);
                        }}
                      />
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Checklists & Tasks */}
            {filteredChecklists.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>CHECKLISTS & TO-DOS</Text>
                <View style={viewMode === 'grid' ? styles.gridRow : undefined}>
                  {filteredChecklists.map((chk) => (
                    <View key={chk.id} style={viewMode === 'grid' ? styles.gridCol : undefined}>
                      <ChecklistCard
                        checklist={chk}
                        onPress={() => {
                          setSelectedChecklist(chk);
                          setShowChecklistModal(true);
                        }}
                      />
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Media & Photos */}
            {filteredMedia.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>PRIVATE MEDIA VAULT</Text>
                <MediaGrid
                  items={filteredMedia}
                  onSelectMedia={(item) => {
                    setSelectedMedia(item);
                    setShowImageViewer(true);
                  }}
                />
              </View>
            )}

            <View style={{ height: 90 }} />
          </ScrollView>
        )}

        {/* Floating Quick Create Menu */}
        {showCreateMenu && (
          <View style={styles.createMenuBackdrop}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              onPress={() => setShowCreateMenu(false)}
              activeOpacity={1}
            />
            <View style={[styles.createMenuCard, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
              {/* Document Scanner (OCR) */}
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setShowCreateMenu(false);
                  setShowScannerModal(true);
                }}
              >
                <View style={[styles.menuIconCircle, { backgroundColor: colors.primary + '25' }]}>
                  <ScanText size={18} color={colors.primaryLight} />
                </View>
                <View>
                  <Text style={[styles.menuItemTitle, { color: colors.text }]}>Scan Document (OCR)</Text>
                  <Text style={[styles.menuItemDesc, { color: colors.textSecondary }]}>Camera text extraction</Text>
                </View>
              </TouchableOpacity>

              {/* Import PDF */}
              <TouchableOpacity
                style={[styles.menuItem, { borderTopColor: colors.border, borderTopWidth: 1 }]}
                onPress={() => {
                  setShowCreateMenu(false);
                  handleImportDocument();
                }}
              >
                <View style={[styles.menuIconCircle, { backgroundColor: '#38BDF820' }]}>
                  <FileSpreadsheet size={18} color="#38BDF8" />
                </View>
                <View>
                  <Text style={[styles.menuItemTitle, { color: colors.text }]}>Import PDF / Doc</Text>
                  <Text style={[styles.menuItemDesc, { color: colors.textSecondary }]}>Confidential files</Text>
                </View>
              </TouchableOpacity>

              {/* New Note */}
              <TouchableOpacity
                style={[styles.menuItem, { borderTopColor: colors.border, borderTopWidth: 1 }]}
                onPress={() => {
                  setShowCreateMenu(false);
                  setSelectedNote(null);
                  setShowNoteModal(true);
                }}
              >
                <View style={[styles.menuIconCircle, { backgroundColor: colors.primary + '20' }]}>
                  <FileText size={18} color={colors.primaryLight} />
                </View>
                <View>
                  <Text style={[styles.menuItemTitle, { color: colors.text }]}>New Note</Text>
                  <Text style={[styles.menuItemDesc, { color: colors.textSecondary }]}>Markdown & revisions</Text>
                </View>
              </TouchableOpacity>

              {/* New Checklist */}
              <TouchableOpacity
                style={[styles.menuItem, { borderTopColor: colors.border, borderTopWidth: 1 }]}
                onPress={() => {
                  setShowCreateMenu(false);
                  setSelectedChecklist(null);
                  setShowChecklistModal(true);
                }}
              >
                <View style={[styles.menuIconCircle, { backgroundColor: colors.success + '20' }]}>
                  <CheckSquare size={18} color={colors.success} />
                </View>
                <View>
                  <Text style={[styles.menuItemTitle, { color: colors.text }]}>New Checklist</Text>
                  <Text style={[styles.menuItemDesc, { color: colors.textSecondary }]}>To-Dos & task progress</Text>
                </View>
              </TouchableOpacity>

              {/* Private Photo */}
              <TouchableOpacity
                style={[styles.menuItem, { borderTopColor: colors.border, borderTopWidth: 1 }]}
                onPress={() => {
                  setShowCreateMenu(false);
                  setShowMediaImportSheet(true);
                }}
              >
                <View style={[styles.menuIconCircle, { backgroundColor: colors.accent + '20' }]}>
                  <ImageIcon size={18} color={colors.accent} />
                </View>
                <View>
                  <Text style={[styles.menuItemTitle, { color: colors.text }]}>Private Photo</Text>
                  <Text style={[styles.menuItemDesc, { color: colors.textSecondary }]}>Camera & redaction</Text>
                </View>
              </TouchableOpacity>

              {/* P2P QR Transfer */}
              <TouchableOpacity
                style={[styles.menuItem, { borderTopColor: colors.border, borderTopWidth: 1 }]}
                onPress={() => {
                  setShowCreateMenu(false);
                  setShowQRTransferModal(true);
                }}
              >
                <View style={[styles.menuIconCircle, { backgroundColor: '#8B5CF620' }]}>
                  <QrCode size={18} color="#8B5CF6" />
                </View>
                <View>
                  <Text style={[styles.menuItemTitle, { color: colors.text }]}>P2P QR Transfer</Text>
                  <Text style={[styles.menuItemDesc, { color: colors.textSecondary }]}>Offline encrypted import</Text>
                </View>
              </TouchableOpacity>

              {/* New Folder */}
              <TouchableOpacity
                style={[styles.menuItem, { borderTopColor: colors.border, borderTopWidth: 1 }]}
                onPress={() => {
                  setShowCreateMenu(false);
                  setSelectedFolder(null);
                  setShowFolderModal(true);
                }}
              >
                <View style={[styles.menuIconCircle, { backgroundColor: '#F59E0B20' }]}>
                  <FolderIcon size={18} color="#F59E0B" />
                </View>
                <View>
                  <Text style={[styles.menuItemTitle, { color: colors.text }]}>New Folder</Text>
                  <Text style={[styles.menuItemDesc, { color: colors.textSecondary }]}>Nested subfolder</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Floating Action Button (FAB) */}
        {activeTab !== 'settings' && (
          <TouchableOpacity
            style={[styles.fab, { backgroundColor: colors.primary }]}
            onPress={() => setShowCreateMenu(!showCreateMenu)}
            activeOpacity={0.85}
          >
            <Plus
              size={24}
              color="#FFFFFF"
              strokeWidth={2.8}
              style={{ transform: [{ rotate: showCreateMenu ? '45deg' : '0deg' }] }}
            />
          </TouchableOpacity>
        )}

        {/* Bottom Tab Bar */}
        <BottomNavigation
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setShowSearch(false);
          }}
          badgeCounts={{
            notes: notes.filter((n) => !n.isDeleted).length,
            checklists: checklists.filter((c) => !c.isDeleted).length,
            media: media.filter((m) => !m.isDeleted).length,
            folders: folders.filter((f) => !f.isDeleted).length,
          }}
        />

        {/* Modals & Dialogs */}
        <NoteEditorModal
          visible={showNoteModal}
          noteToEdit={selectedNote}
          onClose={() => {
            setShowNoteModal(false);
            setSelectedNote(null);
          }}
        />

        <ChecklistEditorModal
          visible={showChecklistModal}
          checklistToEdit={selectedChecklist}
          onClose={() => {
            setShowChecklistModal(false);
            setSelectedChecklist(null);
          }}
        />

        <FolderModal
          visible={showFolderModal}
          folderToEdit={selectedFolder}
          onClose={() => {
            setShowFolderModal(false);
            setSelectedFolder(null);
          }}
        />

        <ImageViewerModal
          visible={showImageViewer}
          mediaItem={selectedMedia}
          onClose={() => {
            setShowImageViewer(false);
            setSelectedMedia(null);
          }}
        />

        <MediaImportSheet
          visible={showMediaImportSheet}
          onClose={() => setShowMediaImportSheet(false)}
        />

        <DocumentScannerModal
          visible={showScannerModal}
          onClose={() => setShowScannerModal(false)}
          onSavedAsNote={(id) => {
            const newN = useVaultStore.getState().notes.find((n) => n.id === id);
            if (newN) {
              setSelectedNote(newN);
              setShowNoteModal(true);
            }
          }}
        />

        <DocumentViewerModal
          visible={showDocumentViewer}
          document={selectedDocument}
          onClose={() => {
            setShowDocumentViewer(false);
            setSelectedDocument(null);
          }}
        />

        <QRTransferModal
          visible={showQRTransferModal}
          mode="receive"
          onClose={() => setShowQRTransferModal(false)}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentScroll: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  gridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridCol: {
    width: '48%',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 84 : 72,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    zIndex: 100,
  },
  createMenuBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 90,
    justifyContent: 'flex-end',
    paddingBottom: Platform.OS === 'ios' ? 148 : 136,
    paddingHorizontal: 20,
    alignItems: 'flex-end',
  },
  createMenuCard: {
    width: 250,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    gap: 12,
  },
  menuIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  menuItemDesc: {
    fontSize: 10.5,
    marginTop: 1,
  },
});
