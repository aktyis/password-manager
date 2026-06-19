# Tauri Password Vault

A minimalist, highly secure, offline-first password manager built with **Tauri**, **React**, and **TypeScript**. 
This application encrypts your passwords locally on your machine using military-grade AES-GCM and PBKDF2 encryption.

## 📸 Showcase

| Dashboard & Vault |
| :---: |
| ![Dashboard](screenshots/dashboard.png) |

| Vault Registration | Unlock Vault |
| :---: | :---: |
| ![Registration](screenshots/registration.png) | ![Login](screenshots/login.png) |

## 🌟 Features

*   **🔒 Complete Offline Security:** Your vault is encrypted entirely locally. No cloud servers, no syncing, no tracking.
*   **🔑 AES-GCM Encryption:** Uses the native Web Crypto API. Master passwords are put through 100,000 rounds of PBKDF2.
*   **💻 Native Desktop App:** Built with Tauri to read and write directly to your OS's secure application data folders.
*   **✨ Polished Minimalist UI:** Built with Tailwind CSS and Lucide React icons for a beautiful, distraction-free experience.
*   **📋 Secure Clipboard:** One-click copy for usernames and passwords that visually confirms success.
*   **🎲 Built-in Generator:** Instantly generate strong, random 16-character passwords for new services.

## 🚀 How to Run

### Development

Ensure you have [Node.js](https://nodejs.org/) and [Rust](https://www.rust-lang.org/tools/install) installed.

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Run the Tauri Desktop application:
   ```bash
   npx tauri dev
   ```

*(If you only want to test the UI in the browser with `localStorage`, you can run `npm start`)*

## 📄 License
MIT License
