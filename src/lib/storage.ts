import { fs, path } from '@tauri-apps/api';

const VAULT_FILENAME = 'vault.enc';

async function getVaultPath(): Promise<string> {
  const appDir = await path.appDataDir();
  // Ensure the directory exists
  try {
    await fs.createDir(appDir, { recursive: true });
  } catch (e) {
    // Dir might already exist
  }
  return await path.join(appDir, VAULT_FILENAME);
}

export async function hasVault(): Promise<boolean> {
  if (window.__TAURI__) {
    try {
      const p = await getVaultPath();
      return await fs.exists(p);
    } catch {
      return false;
    }
  } else {
    return !!localStorage.getItem(VAULT_FILENAME);
  }
}

export async function saveVaultPayload(payloadString: string): Promise<void> {
  if (window.__TAURI__) {
    const p = await getVaultPath();
    await fs.writeTextFile(p, payloadString);
  } else {
    localStorage.setItem(VAULT_FILENAME, payloadString);
  }
}

export async function loadVaultPayload(): Promise<string | null> {
  if (window.__TAURI__) {
    try {
      const p = await getVaultPath();
      if (await fs.exists(p)) {
        return await fs.readTextFile(p);
      }
      return null;
    } catch {
      return null;
    }
  } else {
    return localStorage.getItem(VAULT_FILENAME);
  }
}
