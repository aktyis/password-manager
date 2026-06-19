// Uses Web Crypto API for AES-GCM encryption/decryption

const ITERATIONS = 100000;
const KEY_LENGTH = 256;

// Helper: Uint8Array <-> Base64
export function toBase64(buffer: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < buffer.byteLength; i++) {
    binary += String.fromCharCode(buffer[i]);
  }
  return btoa(binary);
}
export function fromBase64(b64: string): Uint8Array {
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0));
}

// Derive a key from the master password and a salt
export async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"]
  );
  
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: ITERATIONS,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

// Encrypt plaintext JSON into an EncryptedPayload
export async function encryptData(data: object, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  
  const key = await deriveKey(password, salt);
  
  const enc = new TextEncoder();
  const plaintext = enc.encode(JSON.stringify(data));
  
  const ciphertextBuf = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    plaintext
  );
  
  const payload = {
    salt: toBase64(salt),
    iv: toBase64(iv),
    data: toBase64(new Uint8Array(ciphertextBuf))
  };
  
  return JSON.stringify(payload);
}

// Decrypt an EncryptedPayload string into JSON object
export async function decryptData(payloadJson: string, password: string): Promise<any> {
  const payload = JSON.parse(payloadJson);
  
  const salt = fromBase64(payload.salt);
  const iv = fromBase64(payload.iv);
  const ciphertext = fromBase64(payload.data);
  
  const key = await deriveKey(password, salt);
  
  const decryptedBuf = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );
  
  const dec = new TextDecoder();
  const plaintext = dec.decode(decryptedBuf);
  return JSON.parse(plaintext);
}
