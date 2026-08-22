# 🔒 ToolBox Vault — Secure Mobile Personal Workspace

<div align="center">

![React Native](https://img.shields.io/badge/React_Native-0.86-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_57-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Security](https://img.shields.io/badge/AES--256-Encrypted-10B981?logo=lock&logoColor=white)
![Platform](https://img.shields.io/badge/Platforms-Android%20%7C%20iOS%20%7C%20Web-4F46E5)

**A secure, responsive, and private mobile vault to store notes, markdown texts, interactive checklists, confidential documents, and private photos with zero cloud dependencies.**

</div>

---

## 🌟 Key Features

### 🛡️ End-to-End Security & Privacy
- **Master PIN & Salted SHA-256**: Protect your vault with a 4-digit passcode.
- **Biometric Unlock**: Seamless Face ID, Touch ID, and Fingerprint unlock via `expo-local-authentication`.
- **Client-Side AES-256 Encryption**: Notes, texts, and checklists are encrypted at rest.
- **Hardware-Backed KeyStore/Keychain**: Managed through `expo-secure-store`.
- **Background Privacy Shield**: Obscures app preview in multitasking recent apps view.
- **Configurable Auto-Lock**: Automatically locks upon backgrounding or after an inactivity timer.

### 📁 Nested Folders & Organization
- **Unlimited Subfolder Nesting**: Organize your notes, lists, and photos with interactive breadcrumb navigation.
- **Color Accent Badges**: Custom color coding and live item counter indicators for each folder.

### 📝 Rich Notes & Markdown Editor
- **Formatting Toolbar**: Bold, Italic, Headings, Code Blocks, Task boxes, Quotes, and Lists.
- **Note Version History**: Automatic revision snapshots with side-by-side diff previews and 1-click restore.
- **Encrypted Sharing**: Share notes via native share sheet or high-density offline QR code.

### ✅ Interactive Checklists & To-Dos
- **Real-Time Progress Tracker**: Live completion bars and percentages.
- **Priority Badges**: Low, Medium, and ⚡ High priority tags.

### 📸 Private Media Vault & Photo Redaction
- **Sandboxed Storage**: Private images are saved in an app-isolated directory (hidden from system photo gallery).
- **In-App Redaction & Blur Tool**: Place blackout censor boxes or blur zones over credit cards, passwords, or faces before sharing.
- **Native Image Sharing**: 1-tap sharing to WhatsApp, Drive, Mail, or AirDrop via `expo-sharing`.

### 📄 Document Scanner & OCR
- **Offline Text Extraction**: Capture document photos and extract text client-side with zero external API calls.
- **1-Tap Save as Encrypted Note**: Automatically attach the original scan to the resulting note.

### 📲 Offline P2P Encrypted QR Transfer
- **Direct Device-to-Device Transfer**: Transfer notes and checklists between phones by scanning an encrypted QR code without using any servers.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the App
- **Web Preview**:
  ```bash
  npm run web
  ```
- **Android (Emulator / Expo Go)**:
  ```bash
  npm run android
  ```
- **iOS (Simulator / Expo Go)**:
  ```bash
  npm run ios
  ```

---

## 📦 Building Standalone Android APK

### Ultra-Slim 64-bit APK (~35MB - 45MB - Recommended)
```bash
npm run build:apk:slim
```

### Universal ARM APK (~45MB - 55MB)
```bash
npm run build:apk
```

---

## 🛠️ Tech Stack
- **Framework**: [React Native](https://reactnative.dev/) & [Expo (SDK 57)](https://expo.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Cryptography**: `crypto-es` (AES-256, SHA-256)
- **Icons**: `lucide-react-native`
- **OCR Engine**: `tesseract.js`
- **QR Code**: `react-native-qrcode-svg`

---

## 📄 License
MIT License
