import { create } from 'zustand';
import {
  Folder,
  Note,
  NoteVersion,
  Checklist,
  ChecklistItem,
  MediaItem,
  DocumentItem,
  VaultItem,
  ViewMode,
  SortOption,
  ItemType,
  VaultBackupPayload,
} from '../types';
import { CryptoService } from '../services/cryptoService';
import { SecureStorageService } from '../services/secureStorage';
import { FileService } from '../services/fileService';

const STORAGE_VAULT_DATA_KEY = 'vault_secure_db_payload';

interface VaultState {
  isLoaded: boolean;
  folders: Folder[];
  notes: Note[];
  checklists: Checklist[];
  media: MediaItem[];
  documents: DocumentItem[];

  // Navigation & Filtering
  activeFolderId: string | null;
  searchQuery: string;
  activeFilterType: ItemType | 'all';
  activeTag: string | null;
  viewMode: ViewMode;
  sortOption: SortOption;

  // Actions
  loadVault: (encryptionKey: string) => Promise<void>;
  saveVault: (encryptionKey: string) => Promise<void>;

  // Navigation
  setActiveFolderId: (folderId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setActiveFilterType: (type: ItemType | 'all') => void;
  setActiveTag: (tag: string | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setSortOption: (sort: SortOption) => void;

  // Folder Actions
  createFolder: (name: string, color: string, parentId?: string | null, iconName?: string) => string;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string, permanent?: boolean) => void;

  // Note Actions & Version History
  createNote: (
    title: string,
    content: string,
    folderId?: string | null,
    tags?: string[],
    color?: string,
    imageAttachments?: string[]
  ) => string;
  updateNote: (id: string, updates: Partial<Note>, saveVersionSnapshot?: boolean) => void;
  deleteNote: (id: string, permanent?: boolean) => void;
  togglePinNote: (id: string) => void;
  restoreNoteVersion: (noteId: string, versionId: string) => boolean;

  // Checklist Actions
  createChecklist: (
    title: string,
    items: Omit<ChecklistItem, 'id'>[],
    folderId?: string | null,
    description?: string,
    tags?: string[],
    color?: string
  ) => string;
  updateChecklist: (id: string, updates: Partial<Checklist>) => void;
  deleteChecklist: (id: string, permanent?: boolean) => void;
  toggleChecklistItem: (checklistId: string, itemId: string) => void;
  addChecklistItem: (checklistId: string, text: string, priority?: 'low' | 'medium' | 'high') => void;
  removeChecklistItem: (checklistId: string, itemId: string) => void;

  // Media Actions
  addMediaItem: (
    title: string,
    uri: string,
    fileName: string,
    mimeType: string,
    fileSize?: number,
    folderId?: string | null,
    caption?: string,
    linkedNoteId?: string
  ) => string;
  updateMediaItem: (id: string, updates: Partial<MediaItem>) => void;
  deleteMediaItem: (id: string, permanent?: boolean) => Promise<void>;

  // Document Actions
  addDocumentItem: (
    title: string,
    uri: string,
    fileName: string,
    mimeType: string,
    fileSize?: number,
    folderId?: string | null,
    extractedText?: string
  ) => string;
  updateDocumentItem: (id: string, updates: Partial<DocumentItem>) => void;
  deleteDocumentItem: (id: string, permanent?: boolean) => Promise<void>;

  // Generic Item Operations
  togglePinItem: (id: string, type: ItemType) => void;
  toggleFavoriteItem: (id: string, type: ItemType) => void;
  moveItemToFolder: (id: string, type: ItemType, targetFolderId: string | null) => void;

  // Backup & Restore
  exportVaultData: (encryptionKey: string) => string;
  importVaultData: (backupString: string, encryptionKey: string) => Promise<boolean>;
  getBreadcrumbs: (folderId: string | null) => Folder[];
  getItemCountsForFolder: (folderId: string | null) => {
    notes: number;
    checklists: number;
    media: number;
    documents: number;
    folders: number;
    total: number;
  };
}

// Initial Sample Data
const INITIAL_FOLDERS: Folder[] = [
  {
    id: 'folder_personal',
    name: 'Personal & Passwords',
    color: '#6366F1',
    parentId: null,
    createdAt: Date.now() - 3600000 * 24 * 3,
    updatedAt: Date.now() - 3600000 * 24 * 3,
    isPinned: true,
  },
  {
    id: 'folder_work',
    name: 'Work & Projects',
    color: '#38BDF8',
    parentId: null,
    createdAt: Date.now() - 3600000 * 24 * 2,
    updatedAt: Date.now() - 3600000 * 24 * 2,
  },
  {
    id: 'folder_financial',
    name: 'Financial & Documents',
    color: '#10B981',
    parentId: null,
    createdAt: Date.now() - 3600000 * 24,
    updatedAt: Date.now() - 3600000 * 24,
  },
];

const INITIAL_NOTES: Note[] = [
  {
    id: 'note_welcome',
    type: 'note',
    title: '🔒 Welcome to your Secure Vault',
    content: `# Welcome to your Encrypted Vault!
This app keeps your most sensitive information safe using **AES-256 Client-Side Encryption** and hardware biometric protection.

### Features & Capabilities:
- 📁 **Organize with Folders**: Create nested subfolders with custom colors.
- 📝 **Markdown Notes & Revision History**: Automatic snapshot history with 1-click restore.
- ✅ **Interactive Checklists**: Track tasks with completion meters and priority tags.
- 📸 **Private Media & Redaction**: Censor sensitive details (credit cards, faces) before sharing.
- 📄 **Document Scanner & OCR**: Scan physical documents with offline text extraction.
- 📑 **In-App PDF Viewer**: Store and preview confidential PDF contracts.
- 📲 **Encrypted QR P2P Transfer**: Transfer notes directly between phones with 0 servers.
- 📤 **Share Instantly**: Share any image, note, or full backup file securely!`,
    folderId: null,
    createdAt: Date.now() - 3600000 * 2,
    updatedAt: Date.now() - 3600000 * 2,
    isPinned: true,
    tags: ['Security', 'Guide', 'Welcome'],
    color: '#6366F1',
    versions: [
      {
        id: 'ver_init_1',
        timestamp: Date.now() - 3600000 * 2,
        title: '🔒 Welcome to your Secure Vault (Original)',
        content: `# Welcome to your Encrypted Vault!\nInitial created snapshot.`,
        wordCount: 8,
      },
    ],
  },
];

const INITIAL_CHECKLISTS: Checklist[] = [
  {
    id: 'chk_security_audit',
    type: 'checklist',
    title: '🛡️ Vault Setup & Security Checklist',
    description: 'Essential steps to ensure maximum privacy and data safety',
    folderId: 'folder_personal',
    createdAt: Date.now() - 3600000 * 12,
    updatedAt: Date.now() - 3600000 * 12,
    isPinned: true,
    tags: ['Security', 'Setup'],
    color: '#10B981',
    items: [
      { id: 'itm_1', text: 'Set a memorable 4-6 digit master PIN', isCompleted: true, priority: 'high' },
      { id: 'itm_2', text: 'Enable Biometric Unlock (FaceID / Fingerprint)', isCompleted: true, priority: 'high' },
      { id: 'itm_3', text: 'Try scanning a document with OCR', isCompleted: false, priority: 'medium' },
      { id: 'itm_4', text: 'Export an encrypted offline backup file', isCompleted: false, priority: 'medium' },
      { id: 'itm_5', text: 'Try redacting sensitive areas in a photo', isCompleted: false, priority: 'low' },
    ],
  },
];

export const useVaultStore = create<VaultState>((set, get) => ({
  isLoaded: false,
  folders: INITIAL_FOLDERS,
  notes: INITIAL_NOTES,
  checklists: INITIAL_CHECKLISTS,
  media: [],
  documents: [],

  activeFolderId: null,
  searchQuery: '',
  activeFilterType: 'all',
  activeTag: null,
  viewMode: 'grid',
  sortOption: 'updated_desc',

  loadVault: async (encryptionKey: string) => {
    try {
      const encryptedData = await SecureStorageService.getItem(STORAGE_VAULT_DATA_KEY);
      if (encryptedData) {
        const decrypted = CryptoService.decryptObject<{
          folders: Folder[];
          notes: Note[];
          checklists: Checklist[];
          media: MediaItem[];
          documents?: DocumentItem[];
        }>(encryptedData, encryptionKey, {
          folders: INITIAL_FOLDERS,
          notes: INITIAL_NOTES,
          checklists: INITIAL_CHECKLISTS,
          media: [],
          documents: [],
        });

        set({
          folders: decrypted.folders || INITIAL_FOLDERS,
          notes: decrypted.notes || INITIAL_NOTES,
          checklists: decrypted.checklists || INITIAL_CHECKLISTS,
          media: decrypted.media || [],
          documents: decrypted.documents || [],
          isLoaded: true,
        });
      } else {
        set({ isLoaded: true });
      }
    } catch (err) {
      console.error('Error loading vault data:', err);
      set({ isLoaded: true });
    }
  },

  saveVault: async (encryptionKey: string) => {
    try {
      const { folders, notes, checklists, media, documents } = get();
      const payload = { folders, notes, checklists, media, documents };
      const encrypted = CryptoService.encryptObject(payload, encryptionKey);
      await SecureStorageService.setItem(STORAGE_VAULT_DATA_KEY, encrypted);
    } catch (err) {
      console.error('Error saving vault data:', err);
    }
  },

  setActiveFolderId: (folderId) => set({ activeFolderId: folderId }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setActiveFilterType: (type) => set({ activeFilterType: type }),
  setActiveTag: (tag) => set({ activeTag: tag }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setSortOption: (sort) => set({ sortOption: sort }),

  // Folder Actions
  createFolder: (name, color, parentId = null, iconName = 'folder') => {
    const newFolder: Folder = {
      id: `folder_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name,
      color,
      parentId: parentId || null,
      iconName,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => ({ folders: [newFolder, ...state.folders] }));
    return newFolder.id;
  },

  updateFolder: (id, updates) => {
    set((state) => ({
      folders: state.folders.map((f) => (f.id === id ? { ...f, ...updates, updatedAt: Date.now() } : f)),
    }));
  },

  deleteFolder: (id, permanent = false) => {
    set((state) => {
      if (permanent) {
        return {
          folders: state.folders.filter((f) => f.id !== id && f.parentId !== id),
          notes: state.notes.filter((n) => n.folderId !== id),
          checklists: state.checklists.filter((c) => c.folderId !== id),
          media: state.media.filter((m) => m.folderId !== id),
          documents: state.documents.filter((d) => d.folderId !== id),
        };
      }
      return {
        folders: state.folders.map((f) => (f.id === id ? { ...f, isDeleted: true, updatedAt: Date.now() } : f)),
        notes: state.notes.map((n) => (n.folderId === id ? { ...n, isDeleted: true, updatedAt: Date.now() } : n)),
        checklists: state.checklists.map((c) => (c.folderId === id ? { ...c, isDeleted: true, updatedAt: Date.now() } : c)),
        media: state.media.map((m) => (m.folderId === id ? { ...m, isDeleted: true, updatedAt: Date.now() } : m)),
        documents: state.documents.map((d) => (d.folderId === id ? { ...d, isDeleted: true, updatedAt: Date.now() } : d)),
      };
    });
  },

  // Note Actions & Version Snapshots
  createNote: (title, content, folderId = null, tags = [], color = '#6366F1', imageAttachments = []) => {
    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
    const initialVersion: NoteVersion = {
      id: `ver_${Date.now()}`,
      timestamp: Date.now(),
      title: title.trim() || 'Untitled Note',
      content,
      wordCount,
    };

    const newNote: Note = {
      id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'note',
      title: title.trim() || 'Untitled Note',
      content,
      folderId: folderId || null,
      tags,
      color,
      imageAttachments,
      versions: [initialVersion],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => ({ notes: [newNote, ...state.notes] }));
    return newNote.id;
  },

  updateNote: (id, updates, saveVersionSnapshot = false) => {
    set((state) => ({
      notes: state.notes.map((n) => {
        if (n.id !== id) return n;

        let updatedVersions = n.versions || [];
        if (saveVersionSnapshot && (updates.content !== undefined || updates.title !== undefined)) {
          const snapshotContent = updates.content !== undefined ? updates.content : n.content;
          const snapshotTitle = updates.title !== undefined ? updates.title : n.title;
          const wordCount = snapshotContent.trim() ? snapshotContent.trim().split(/\s+/).length : 0;

          const newVersion: NoteVersion = {
            id: `ver_${Date.now()}`,
            timestamp: Date.now(),
            title: snapshotTitle,
            content: snapshotContent,
            wordCount,
          };
          // Keep up to 20 recent versions
          updatedVersions = [newVersion, ...updatedVersions.slice(0, 19)];
        }

        return {
          ...n,
          ...updates,
          versions: updatedVersions,
          updatedAt: Date.now(),
        };
      }),
    }));
  },

  restoreNoteVersion: (noteId, versionId) => {
    const note = get().notes.find((n) => n.id === noteId);
    if (!note || !note.versions) return false;

    const targetVersion = note.versions.find((v) => v.id === versionId);
    if (!targetVersion) return false;

    get().updateNote(
      noteId,
      {
        title: targetVersion.title,
        content: targetVersion.content,
      },
      true
    );
    return true;
  },

  deleteNote: (id, permanent = false) => {
    set((state) => ({
      notes: permanent
        ? state.notes.filter((n) => n.id !== id)
        : state.notes.map((n) => (n.id === id ? { ...n, isDeleted: true, updatedAt: Date.now() } : n)),
    }));
  },

  togglePinNote: (id) => {
    set((state) => ({
      notes: state.notes.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n)),
    }));
  },

  // Checklist Actions
  createChecklist: (title, itemsData, folderId = null, description = '', tags = [], color = '#10B981') => {
    const items: ChecklistItem[] = itemsData.map((item, idx) => ({
      id: `item_${Date.now()}_${idx}`,
      text: item.text,
      isCompleted: item.isCompleted || false,
      priority: item.priority || 'medium',
      dueDate: item.dueDate || null,
      notes: item.notes || '',
    }));

    const newChecklist: Checklist = {
      id: `chk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'checklist',
      title: title.trim() || 'Untitled Checklist',
      description,
      folderId: folderId || null,
      items,
      tags,
      color,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => ({ checklists: [newChecklist, ...state.checklists] }));
    return newChecklist.id;
  },

  updateChecklist: (id, updates) => {
    set((state) => ({
      checklists: state.checklists.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c)),
    }));
  },

  deleteChecklist: (id, permanent = false) => {
    set((state) => ({
      checklists: permanent
        ? state.checklists.filter((c) => c.id !== id)
        : state.checklists.map((c) => (c.id === id ? { ...c, isDeleted: true, updatedAt: Date.now() } : c)),
    }));
  },

  toggleChecklistItem: (checklistId, itemId) => {
    set((state) => ({
      checklists: state.checklists.map((c) => {
        if (c.id !== checklistId) return c;
        const updatedItems = c.items.map((it) => (it.id === itemId ? { ...it, isCompleted: !it.isCompleted } : it));
        return { ...c, items: updatedItems, updatedAt: Date.now() };
      }),
    }));
  },

  addChecklistItem: (checklistId, text, priority = 'medium') => {
    if (!text.trim()) return;
    const newItem: ChecklistItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      text: text.trim(),
      isCompleted: false,
      priority,
    };
    set((state) => ({
      checklists: state.checklists.map((c) => {
        if (c.id !== checklistId) return c;
        return { ...c, items: [...c.items, newItem], updatedAt: Date.now() };
      }),
    }));
  },

  removeChecklistItem: (checklistId, itemId) => {
    set((state) => ({
      checklists: state.checklists.map((c) => {
        if (c.id !== checklistId) return c;
        return { ...c, items: c.items.filter((it) => it.id !== itemId), updatedAt: Date.now() };
      }),
    }));
  },

  // Media Actions
  addMediaItem: (title, uri, fileName, mimeType, fileSize, folderId = null, caption = '', linkedNoteId) => {
    const newMedia: MediaItem = {
      id: `media_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'media',
      title: title.trim() || fileName,
      uri,
      fileName,
      mimeType,
      fileSize,
      folderId: folderId || null,
      caption,
      linkedNoteId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => ({ media: [newMedia, ...state.media] }));
    return newMedia.id;
  },

  updateMediaItem: (id, updates) => {
    set((state) => ({
      media: state.media.map((m) => (m.id === id ? { ...m, ...updates, updatedAt: Date.now() } : m)),
    }));
  },

  deleteMediaItem: async (id, permanent = false) => {
    const item = get().media.find((m) => m.id === id);
    if (permanent && item) {
      await FileService.deleteMediaFile(item.uri);
      set((state) => ({ media: state.media.filter((m) => m.id !== id) }));
    } else {
      set((state) => ({
        media: state.media.map((m) => (m.id === id ? { ...m, isDeleted: true, updatedAt: Date.now() } : m)),
      }));
    }
  },

  // Document Actions
  addDocumentItem: (title, uri, fileName, mimeType, fileSize, folderId = null, extractedText = '') => {
    const newDoc: DocumentItem = {
      id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'document',
      title: title.trim() || fileName,
      uri,
      fileName,
      mimeType,
      fileSize,
      folderId: folderId || null,
      extractedText,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => ({ documents: [newDoc, ...state.documents] }));
    return newDoc.id;
  },

  updateDocumentItem: (id, updates) => {
    set((state) => ({
      documents: state.documents.map((d) => (d.id === id ? { ...d, ...updates, updatedAt: Date.now() } : d)),
    }));
  },

  deleteDocumentItem: async (id, permanent = false) => {
    const item = get().documents.find((d) => d.id === id);
    if (permanent && item) {
      await FileService.deleteMediaFile(item.uri);
      set((state) => ({ documents: state.documents.filter((d) => d.id !== id) }));
    } else {
      set((state) => ({
        documents: state.documents.map((d) => (d.id === id ? { ...d, isDeleted: true, updatedAt: Date.now() } : d)),
      }));
    }
  },

  // Generic Item Operations
  togglePinItem: (id, type) => {
    if (type === 'note') {
      get().togglePinNote(id);
    } else if (type === 'checklist') {
      set((state) => ({
        checklists: state.checklists.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c)),
      }));
    } else if (type === 'media') {
      set((state) => ({
        media: state.media.map((m) => (m.id === id ? { ...m, isPinned: !m.isPinned } : m)),
      }));
    } else if (type === 'document') {
      set((state) => ({
        documents: state.documents.map((d) => (d.id === id ? { ...d, isPinned: !d.isPinned } : d)),
      }));
    } else if (type === 'folder') {
      set((state) => ({
        folders: state.folders.map((f) => (f.id === id ? { ...f, isPinned: !f.isPinned } : f)),
      }));
    }
  },

  toggleFavoriteItem: (id, type) => {
    if (type === 'note') {
      set((state) => ({
        notes: state.notes.map((n) => (n.id === id ? { ...n, isFavorite: !n.isFavorite } : n)),
      }));
    } else if (type === 'checklist') {
      set((state) => ({
        checklists: state.checklists.map((c) => (c.id === id ? { ...c, isFavorite: !c.isFavorite } : c)),
      }));
    } else if (type === 'media') {
      set((state) => ({
        media: state.media.map((m) => (m.id === id ? { ...m, isFavorite: !m.isFavorite } : m)),
      }));
    } else if (type === 'document') {
      set((state) => ({
        documents: state.documents.map((d) => (d.id === id ? { ...d, isFavorite: !d.isFavorite } : d)),
      }));
    } else if (type === 'folder') {
      set((state) => ({
        folders: state.folders.map((f) => (f.id === id ? { ...f, isFavorite: !f.isFavorite } : f)),
      }));
    }
  },

  moveItemToFolder: (id, type, targetFolderId) => {
    if (type === 'note') {
      get().updateNote(id, { folderId: targetFolderId });
    } else if (type === 'checklist') {
      get().updateChecklist(id, { folderId: targetFolderId });
    } else if (type === 'media') {
      get().updateMediaItem(id, { folderId: targetFolderId });
    } else if (type === 'document') {
      get().updateDocumentItem(id, { folderId: targetFolderId });
    } else if (type === 'folder') {
      get().updateFolder(id, { parentId: targetFolderId });
    }
  },

  // Export / Import
  exportVaultData: (encryptionKey: string) => {
    const { folders, notes, checklists, media, documents } = get();
    const payload: VaultBackupPayload = {
      version: 2,
      exportedAt: Date.now(),
      appName: 'SecureVault',
      data: {
        folders: folders.filter((f) => !f.isDeleted),
        notes: notes.filter((n) => !n.isDeleted),
        checklists: checklists.filter((c) => !c.isDeleted),
        mediaMetadata: media.filter((m) => !m.isDeleted).map(({ uri, ...meta }) => meta),
        documentsMetadata: documents.filter((d) => !d.isDeleted).map(({ uri, ...meta }) => meta),
      },
    };
    return CryptoService.encryptObject(payload, encryptionKey);
  },

  importVaultData: async (backupString: string, encryptionKey: string) => {
    try {
      const payload = CryptoService.decryptObject<VaultBackupPayload | null>(backupString, encryptionKey, null);
      if (!payload || !payload.data) {
        return false;
      }

      set((state) => ({
        folders: [...payload.data.folders, ...state.folders.filter((f) => !payload.data.folders.some((nf) => nf.id === f.id))],
        notes: [...payload.data.notes, ...state.notes.filter((n) => !payload.data.notes.some((nn) => nn.id === n.id))],
        checklists: [...payload.data.checklists, ...state.checklists.filter((c) => !payload.data.checklists.some((nc) => nc.id === c.id))],
      }));
      return true;
    } catch (e) {
      console.error('Import failed:', e);
      return false;
    }
  },

  getBreadcrumbs: (folderId: string | null) => {
    const { folders } = get();
    const trail: Folder[] = [];
    let currentId = folderId;

    while (currentId) {
      const found = folders.find((f) => f.id === currentId && !f.isDeleted);
      if (found) {
        trail.unshift(found);
        currentId = found.parentId;
      } else {
        break;
      }
    }
    return trail;
  },

  getItemCountsForFolder: (folderId: string | null) => {
    const { notes, checklists, media, documents, folders } = get();
    const n = notes.filter((item) => item.folderId === folderId && !item.isDeleted).length;
    const c = checklists.filter((item) => item.folderId === folderId && !item.isDeleted).length;
    const m = media.filter((item) => item.folderId === folderId && !item.isDeleted).length;
    const d = documents.filter((item) => item.folderId === folderId && !item.isDeleted).length;
    const f = folders.filter((item) => item.parentId === folderId && !item.isDeleted).length;
    return {
      notes: n,
      checklists: c,
      media: m,
      documents: d,
      folders: f,
      total: n + c + m + d + f,
    };
  },
}));
