export interface VaultEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  notes?: string;
  createdAt: number;
}

export interface VaultData {
  username: string;
  entries: VaultEntry[];
}

// Stored on disk
export interface EncryptedPayload {
  salt: string; // Base64
  iv: string;   // Base64
  data: string; // Base64 ciphertext
}
