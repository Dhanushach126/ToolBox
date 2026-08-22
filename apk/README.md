# Android APK Storage Directory & Size Optimization

This folder (`/apk`) is designated for storing your generated Android `.apk` installable packages for **ToolBox Vault**.

---

## ⚡ How to Build a Compressed / Slim APK (35MB - 50MB)

### Why was the original APK ~103MB?
By default, standard builds bundle 4 different CPU architecture binaries into one "fat" universal package (`arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`). 
- 99.9% of real physical Android smartphones (Samsung, Xiaomi, Pixel, OnePlus, Vivo, Oppo, Realme, Motorola) use **64-bit ARM (`arm64-v8a`)**.
- The `x86` and `x86_64` binaries are only for PC desktop emulators.

---

### 🚀 Build Commands:

#### Option A: Ultra-Slim 64-bit APK (~35MB - 45MB - Recommended for all modern phones)
```bash
npm run build:apk:slim
```
*(Or `npx eas-cli build -p android --profile preview-slim`)*

#### Option B: Universal ARM APK (~45MB - 55MB - Compatible with 100% of Android phones)
```bash
npm run build:apk
```

---

## 📲 How to Install the APK on Your Phone
1. Download the generated `.apk` and place it in this `/apk` folder.
2. Transfer the `.apk` file to your Android phone via USB cable, Google Drive, WhatsApp, or Bluetooth.
3. Tap the `.apk` file on your phone and choose **Install** (Enable "Install from Unknown Sources" if prompted).
4. Open **ToolBox Vault** and enjoy your secure, lightweight vault app!
