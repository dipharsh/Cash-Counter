# ⚡ QuickCash (Cash Counter)

<div align="center">

![QuickCash Banner](https://img.shields.io/badge/QuickCash-v1.0.0-10b981?style=for-the-badge&logo=android&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20Web%20%7C%20PWA-0284c7?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)
![Offline-First](https://img.shields.io/badge/Offline--First-100%25%20Private-teal?style=for-the-badge)

<br/>

**Lightning-fast physical cash denomination splitter and currency tally counter.**  
*Inspired by the minimal, frictionless, offline-first philosophy of [**Quick-UPI**](https://github.com/BioHazard786/Quick-UPI) (by Mohd Zaid).*

<br/>

[📥 **Download Android APK (Direct)**](QuickCash.apk) • [✨ **Features**](#-features) • [💡 **The Concept**](#-what-is-this-concept-called) • [🚀 **Getting Started**](#-getting-started) • [🛠️ **Tech Stack**](#%EF%B8%8F-tech-stack)

</div>

---

## 💡 What is this Concept Called?

In banking, commerce, and computer science, this problem has specific terminology:

| Context | Terminology | Description |
| :--- | :--- | :--- |
| **Banking & Finance** | **Cash Denomination Breakdown** | Splitting a monetary sum into physical banknotes and coins (e.g. ₹500, ₹200, ₹100, ₹50, etc.). |
| **Retail & Accounting** | **Cash Tally / Jama Chitthi** | Balancing a cash drawer, counting registers, or preparing a bank deposit voucher. |
| **Everyday Commerce** | **Cash Dispenser / Change Maker** | Calculating the exact physical bills to pay or return as change. |
| **Computer Science** | **The Change-Making Problem** | An algorithmic optimization problem finding the minimal count of coins/bills using greedy and dynamic programming strategies. |

---

## ⚡ Quick-UPI Inspiration & Philosophy

Just like **Quick-UPI** revolutionized UPI payments by eliminating heavy banking apps with a single swipe down from the notification shade or a 1-second popup:

**QuickCash brings that exact frictionless speed to physical cash transactions:**
1. **Instant Centered Popup on Launch:** When opened, you see a clean, focused card with a direct amount input. No bloated menus or multiple clicks.
2. **Live Physical Breakdown:** As you type the numbers, QuickCash immediately displays the exact physical bills required.
3. **Android Quick Settings Tile Integration:** Swipe down your Android notification shade, tap **QuickCash**, enter the amount, and hand over the cash in under 3 seconds.
4. **100% Offline & Private:** Zero tracking, zero telemetry, zero server dependencies. Everything runs locally on your device.

---

## ✨ Features

### 1. 🧮 Instant Amount $\rightarrow$ Physical Notes Breakdown
- Type any amount (e.g. `₹3,870` or `$465.00`).
- Instantly displays the optimal physical bill breakdown:
  - `₹500 × 7 = ₹3,500`
  - `₹200 × 1 = ₹200`
  - `₹100 × 1 = ₹100`
  - `₹50 × 1 = ₹50`
  - `₹20 × 1 = ₹20`
  - **Total:** `11 physical bills needed`
- Quick preset increment buttons (`+100`, `+200`, `+500`, `+2,000`).
- Convert amount to words in real-time.

### 2. 🗄️ Smart Cash Drawer Availability Filter
- Missing certain notes in your till? (e.g. *No ₹500 bills in the cash register*).
- Tap the **`₹500`** badge to disable it. QuickCash **instantly recalculates** using only the remaining available notes (e.g. ₹200 and ₹100)!

### 3. 🌍 Multi-Currency Support
Out-of-the-box preconfigured denominations with realistic color styling and native numbering systems:
- 🇮🇳 **INR (₹) - Indian Rupee:** `500`, `200`, `100`, `50`, `20`, `10`, `5`, `2`, `1` *(Indian Crores/Lakhs numbering)*
- 🇺🇸 **USD ($) - US Dollar:** `100`, `50`, `20`, `10`, `5`, `2`, `1`, `25¢`, `10¢`, `5¢`, `1¢`
- 🇪🇺 **EUR (€) - Euro:** `200`, `100`, `50`, `20`, `10`, `5`, `2`, `1`, `cents`
- 🇬🇧 **GBP (£) - British Pound:** `50`, `20`, `10`, `5`, `2`, `1`, `pence`
- 🇦🇪 **AED (د.إ) - UAE Dirham:** `1000`, `500`, `200`, `100`, `50`, `20`, `10`, `5`, `1`
- 🇨🇦 **CAD ($) - Canadian Dollar:** `100`, `50`, `20`, `10`, `5`, `2`, `1`, `cents`
- 🇦🇺 **AUD ($) - Australian Dollar:** `100`, `50`, `20`, `10`, `5`, `2`, `1`
- 🇸🇦 **SAR (﷼) - Saudi Riyal:** `500`, `200`, `100`, `50`, `20`, `10`, `5`
- 🇯🇵 **JPY (¥) - Japanese Yen:** `10000`, `5000`, `2000`, `1000`, `500`, `100`, `50`, `10`, `5`, `1`

### 4. 🧾 Cash Register Tally Sheet & Deposit Slips
- Full merchant cash register counting mode with `+`, `-`, and `+10` stepper buttons.
- Real-time subtotal per denomination line and grand total calculation.
- Printable bank deposit voucher (`Ctrl + P`) formatted for thermal receipt printers and standard paper.

### 5. 📤 One-Tap Sharing & Export
- **WhatsApp Share:** Formatted receipt slip ready to send to clients, accountants, or shop owners in 1 tap.
- **Copy to Clipboard:** Formatted summary text.
- **Save to History:** Local storage record saving with date, time, and memo tags.

### 6. 🔊 Tactile Web Audio Feedback
- Subtle, satisfying haptic-like clicks and chimes synthesized via the browser Web Audio API (zero external audio file dependencies).

---

## 📱 Android Quick Settings Tile (`QuickCashTileService`)

Just like Quick-UPI, QuickCash includes an Android `TileService`:

```xml
<service
    android:name=".QuickCashTileService"
    android:label="QuickCash"
    android:icon="@mipmap/ic_launcher"
    android:permission="android.permission.BIND_QUICK_SETTINGS_TILE"
    android:exported="true">
    <intent-filter>
        <action android:name="android.service.quicksettings.action.QS_TILE" />
    </intent-filter>
</service>
```

Swipe down from the top of your Android phone $\rightarrow$ tap **QuickCash** $\rightarrow$ enter the amount $\rightarrow$ see the breakdown immediately.

---

## 🛠️ Tech Stack

- **UI Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS (Material You dark theme with emerald accents)
- **Native Android Wrapper:** Capacitor 7 (`@capacitor/android`)
- **Build System:** Gradle 8.14 + OpenJDK 21 + Android SDK Build-Tools 35
- **Icons:** Lucide React
- **Confetti & Visuals:** Canvas Confetti
- **Audio:** Browser Web Audio API (synthesized offline)

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (tested on Node v22)
- npm or pnpm
- *(Optional for Android APK building)*: OpenJDK 21 and Android SDK

### 1. Clone the Repository
```bash
git clone https://github.com/dipharsh/Cash-Counter.git
cd Cash-Counter
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Local Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build Web Production Bundle
```bash
npm run build
```

---

## 📦 Building the Android APK

The project includes the full native Android wrapper in the `android/` directory.

### Quick Build with Gradle:
```powershell
cd android
.\gradlew assembleDebug
```
The generated APK will be located at:
```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### Direct Pre-built APK:
A pre-compiled APK is included directly in this repository:
📁 **[`QuickCash.apk`](QuickCash.apk)**

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
Made with ❤️ for merchants, cashiers, bank tellers, and fast cash handlers worldwide.
</div>
