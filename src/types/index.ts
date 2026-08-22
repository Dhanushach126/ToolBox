export type ItemType = 'note' | 'checklist' | 'media' | 'document' | 'folder';

export interface BaseItem {
  id: string;
  title: string;
  folderId: string | null; // null represents Root
  createdAt: number;
  updatedAt: number;
  isPinned?: boolean;
  isFavorite?: boolean;
  isArchived?: boolean;
  isDeleted?: boolean; // For trash/recovery
  deletedAt?: number | null;
  tags?: string[];
  color?: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null; // Supports unlimited subfolder nesting
  color: string;
  iconName?: string;
  createdAt: number;
  updatedAt: number;
  isPinned?: boolean;
  isFavorite?: boolean;
  isDeleted?: boolean;
  itemCount?: number;
}

export interface NoteVersion {
  id: string;
  timestamp: number;
  title: string;
  content: string;
  wordCount: number;
}

export interface Note extends BaseItem {
  type: 'note';
  content: string; // Markdown / Plaintext content (encrypted at rest)
  excerpt?: string;
  imageAttachments?: string[]; // IDs or URIs of attached images
  checklistId?: string; // Optional linked checklist
  versions?: NoteVersion[]; // Snapshots for undo/revision timeline
}

export interface ChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: number | null;
  notes?: string;
}

export interface Checklist extends BaseItem {
  type: 'checklist';
  items: ChecklistItem[];
  description?: string;
}

export interface MediaItem extends BaseItem {
  type: 'media';
  uri: string; // Local sandboxed file URI
  fileName: string;
  mimeType: string;
  fileSize?: number; // bytes
  width?: number;
  height?: number;
  caption?: string;
  linkedNoteId?: string; // Optional note this media belongs to
  isRedacted?: boolean;
}

export interface DocumentItem extends BaseItem {
  type: 'document';
  uri: string; // Local sandboxed file URI
  fileName: string;
  mimeType: string; // 'application/pdf' or text/document
  fileSize?: number;
  pageCount?: number;
  extractedText?: string;
}

export type VaultItem = Note | Checklist | MediaItem | DocumentItem;

export interface RedactionRect {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'blackout' | 'blur';
}

export interface QRTransferPayload {
  version: number;
  timestamp: number;
  type: 'note' | 'checklist' | 'credential';
  data: any;
  checksum: string;
}

export type ViewMode = 'grid' | 'list';
export type SortOption = 'updated_desc' | 'updated_asc' | 'title_asc' | 'title_desc' | 'created_desc';
export type TabType = 'all' | 'folders' | 'notes' | 'checklists' | 'media' | 'documents' | 'settings';

export interface SecurityConfig {
  isPinSet: boolean;
  pinHash: string | null; // Salted SHA-256 hash
  pinSalt: string | null;
  isBiometricsEnabled: boolean;
  autoLockMinutes: number; // 0 = Immediately on background, 1, 5, 15, -1 = never
  isPrivacyShieldEnabled: boolean;
  lastActiveTimestamp: number;
}

export interface VaultBackupPayload {
  version: number;
  exportedAt: number;
  appName: string;
  data: {
    folders: Folder[];
    notes: Note[];
    checklists: Checklist[];
    mediaMetadata: Omit<MediaItem, 'uri'>[];
    documentsMetadata?: Omit<DocumentItem, 'uri'>[];
  };
}

export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  accent: string;
  background: string;
  cardBg: string;
  cardBorder: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
  surface: string;
  surfaceSubtle: string;
  inputBg: string;
  badgeBg: string;
  tabBarBg: string;
  overlayBg: string;
  gradientStart: string;
  gradientEnd: string;
}

export type ThemePreset = 'obsidian' | 'midnight' | 'emerald' | 'crimson' | 'light';
