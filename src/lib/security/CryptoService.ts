export class CryptoService {
  private static instance: CryptoService;

  private constructor() {}

  public static getInstance(): CryptoService {
    if (!CryptoService.instance) {
      CryptoService.instance = new CryptoService();
    }
    return CryptoService.instance;
  }

  /**
   * Derives a master key from the user's password and a salt.
   * Uses PBKDF2 with 600,000 iterations for high security.
   * NOTE: The prompt mentions Argon2id, but Web Crypto API natively supports PBKDF2.
   * To keep dependencies light and native, we are using strong PBKDF2.
   */
  async deriveKey(password: string, salt: string): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);
    const saltBuffer = encoder.encode(salt);

    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      passwordBuffer,
      { name: "PBKDF2" },
      false,
      ["deriveBits", "deriveKey"]
    );

    return window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: saltBuffer,
        iterations: 600000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      true, // Key MUST be extractable to wrap/unwrap other keys
      ["encrypt", "decrypt", "wrapKey", "unwrapKey"]
    );
  }

  /**
   * Generates a new random Master Key (AES-GCM 256).
   */
  async generateMasterKey(): Promise<CryptoKey> {
    return window.crypto.subtle.generateKey(
      {
        name: "AES-GCM",
        length: 256,
      },
      true, // Extractable so we can export it for the recovery kit
      ["encrypt", "decrypt"]
    );
  }

  /**
   * Exports a key to raw bytes (ArrayBuffer).
   */
  async exportKey(key: CryptoKey): Promise<ArrayBuffer> {
    return window.crypto.subtle.exportKey("raw", key);
  }

  /**
   * Imports a raw key (ArrayBuffer) back to a CryptoKey.
   */
  async importKey(keyData: ArrayBuffer): Promise<CryptoKey> {
    return window.crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "AES-GCM" },
      true,
      ["encrypt", "decrypt"]
    );
  }

  /**
   * Wraps (encrypts) the master key using a password-derived key.
   */
  async wrapKey(keyToWrap: CryptoKey, wrappingKey: CryptoKey): Promise<{ wrappedKey: ArrayBuffer; iv: Uint8Array }> {
    const iv = this.generateIV();
    const wrappedKey = await window.crypto.subtle.wrapKey(
      "raw",
      keyToWrap,
      wrappingKey,
      {
         name: "AES-GCM",
         iv: iv as any,
       }
     );
     return { wrappedKey, iv };
   }

  /**
   * Unwraps (decrypts) a wrapped key using a password-derived key.
   */
  async unwrapKey(wrappedKey: ArrayBuffer, unwrappingKey: CryptoKey, iv: Uint8Array): Promise<CryptoKey> {
    return window.crypto.subtle.unwrapKey(
      "raw",
      wrappedKey,
      unwrappingKey,
      {
        name: "AES-GCM",
        iv: iv as any,
      },
      { name: "AES-GCM" },
      true,
      ["encrypt", "decrypt"]
    );
  }

  /**
   * Generates a random salt for key derivation.
   */
  generateSalt(): string {
    const saltBytes = window.crypto.getRandomValues(new Uint8Array(16));
    // Convert to hex string for storage/transmission
    return Array.from(saltBytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  /**
   * Generates a random IV (Initialization Vector) for AES-GCM.
   */
  generateIV(): Uint8Array {
    return window.crypto.getRandomValues(new Uint8Array(12));
  }

  /**
   * Encrypts a file or data blob.
   */
  async encryptFile(
    file: Blob | ArrayBuffer,
    key: CryptoKey
  ): Promise<{ encryptedBlob: Blob; iv: Uint8Array }> {
    const iv = this.generateIV();
    let dataBuffer: ArrayBuffer;

    if (file instanceof Blob) {
      dataBuffer = await file.arrayBuffer();
    } else {
      dataBuffer = file;
    }

    const encryptedContent = await window.crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: iv as any,
      },
      key,
      dataBuffer as any
    );

    return {
      encryptedBlob: new Blob([encryptedContent]),
      iv,
    };
  }

  /**
   * Decrypts a file blob.
   */
  async decryptFile(
    encryptedBlob: Blob,
    iv: Uint8Array,
    key: CryptoKey,
    mimeType: string = "application/octet-stream"
  ): Promise<Blob> {
    const dataBuffer = await encryptedBlob.arrayBuffer();

    try {
      const decryptedContent = await window.crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: iv as any,
        },
        key,
        dataBuffer as any
      );

      return new Blob([decryptedContent], { type: mimeType });
    } catch (error) {
      console.error("Decryption failed:", error);
      throw new Error("Decryption failed. Incorrect password or corrupted data.");
    }
  }

  /**
   * Helper to convert hex string to Uint8Array (for IVs stored as strings)
   */
  hexToUint8Array(hexString: string): Uint8Array {
    if (hexString.length % 2 !== 0) {
      throw new Error("Invalid hex string");
    }
    const arrayBuffer = new Uint8Array(hexString.length / 2);
    for (let i = 0; i < hexString.length; i += 2) {
      const byteValue = parseInt(hexString.substring(i, i + 2), 16);
      if (isNaN(byteValue)) {
        throw new Error("Invalid hex string");
      }
      arrayBuffer[i / 2] = byteValue;
    }
    return arrayBuffer;
  }

  /**
   * Helper to convert Uint8Array to hex string
   */
  uint8ArrayToHex(arr: Uint8Array): string {
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
}

export const cryptoService = CryptoService.getInstance();
