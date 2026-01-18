"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useVaultContext } from "@/context/VaultContext";
import { cryptoService } from "@/lib/security/CryptoService";
import { VaultItem, VaultItemMetadata } from "@/types/vault";

export const useVault = () => {
  const { masterKey, isUnlocked, lock } = useVaultContext();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Uploads a file to the vault.
   * Encrypts the file and its metadata client-side before uploading.
   */
  const uploadFile = async (file: File, folderId: string | null = null) => {
    if (!isUnlocked || !masterKey) {
      throw new Error("Vault is locked");
    }

    setIsLoading(true);
    try {
      // 1. Encrypt File
      const { encryptedBlob, iv } = await cryptoService.encryptFile(file, masterKey);
      
      // 2. Upload to Storage
      // Generate a random path to obscure filenames in storage
      const storagePath = `${crypto.randomUUID()}.bin`;
      const { error: uploadError } = await supabase.storage
        .from("vault-secure")
        .upload(storagePath, encryptedBlob);

      if (uploadError) throw uploadError;

      // 3. Encrypt Metadata
      const metadata: VaultItemMetadata = {
        filename: file.name,
        mimeType: file.type,
        size: file.size,
        tags: [],
      };
      const metadataStr = JSON.stringify(metadata);
      // We need to encrypt metadata too. Recycling the encryptFile logic for string blob.
      const { encryptedBlob: encryptedMetaBlob, iv: metaIv } = await cryptoService.encryptFile(
        new Blob([metadataStr]), 
        masterKey
      );
      
      // Convert encrypted metadata blob to Base64 string for JSON storage
      // Note: encryptFile returns a Blob. We need to convert it.
      const metaBuffer = await encryptedMetaBlob.arrayBuffer();
      const metaBase64 = btoa(String.fromCharCode(...new Uint8Array(metaBuffer))); // Simple conversion for this context
      
      // IVs need to be stored as Hex strings
      const ivHex = cryptoService.uint8ArrayToHex(iv);
      const metaIvHex = cryptoService.uint8ArrayToHex(metaIv);

      // Store metadata+IV combined? Or just keys? 
      // The DB schema has `encrypted_metadata` as JSONB. 
      // We can store the base64 string and its IV in that JSONB object.
      const storedMetadata = {
        data: metaBase64,
        iv: metaIvHex
      };

      // 4. Insert Record
      const { data, error: dbError } = await supabase
        .from("vault_items")
        .insert({
          item_type: "document",
          encrypted_data: JSON.stringify({
             storage_path: storagePath,
             iv: ivHex,
             metadata: storedMetadata
          }),
          name: file.name,
          user_id: (await supabase.auth.getUser()).data.user?.id
        } as any)
        .select()
        .single();

      if (dbError) {
        // Cleanup storage if DB insert fails
        await supabase.storage.from("vault-secure").remove([storagePath]);
        throw dbError;
      }

      // Log Access
      await logVaultAccess("UPLOAD", `Uploaded file: ${file.name}`);

      return data;
    } catch (error) {
      console.error("Upload failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Downloads and decrypts a file from the vault.
   */
  const downloadFile = async (item: VaultItem) => {
    if (!isUnlocked || !masterKey) {
      throw new Error("Vault is locked");
    }

    setIsLoading(true);
    try {
      if (!item.storage_path) throw new Error("Item has no storage path");

      // 1. Download Encrypted File
      const { data: fileData, error: downloadError } = await supabase.storage
        .from("vault-secure")
        .download(item.storage_path);

      if (downloadError) throw downloadError;

      // 2. Decrypt Metadata first to get filename/mimeType
      // item.encrypted_metadata is JSONB, assumed to match shape { data: string, iv: string }
      const metaObj = item.encrypted_metadata as any;
      if (!metaObj.data || !metaObj.iv) throw new Error("Invalid metadata format");
      
      const metaIv = cryptoService.hexToUint8Array(metaObj.iv);
      const metaEncryptedBytes = Uint8Array.from(atob(metaObj.data), c => c.charCodeAt(0));
      const metaBlob = new Blob([metaEncryptedBytes]);
      
      const decryptedMetaBlob = await cryptoService.decryptFile(metaBlob, metaIv, masterKey);
      const metaStr = await decryptedMetaBlob.text();
      const metadata: VaultItemMetadata = JSON.parse(metaStr);

      // 3. Decrypt File
      const fileIv = cryptoService.hexToUint8Array(item.iv);
      const decryptedFileBlob = await cryptoService.decryptFile(
        fileData, 
        fileIv, 
        masterKey, 
        metadata.mimeType
      );

      // Log Access
      await logVaultAccess("DOWNLOAD", `Downloaded file: ${metadata.filename}`);

      return { blob: decryptedFileBlob, metadata };
    } catch (error) {
      console.error("Download failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Securely logs vault actions via Edge Function.
   */
  const logVaultAccess = async (action: string, description: string) => {
    try {
      await supabase.functions.invoke("log-vault-access", {
        body: { action, description },
      });
    } catch (error) {
      console.warn("Failed to log vault access:", error);
      // Fail open? Or silent fail. Logging shouldn't block user action ideally.
    }
  };

  /**
   * Checks if the user has a vault set up (has a salt).
   */
  const checkVaultSetup = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    const { data, error } = await supabase
      .from("users")
      .select("vault_password_hash")
      .eq("id", user.id)
      .single();
      
    if (error || !data) return false;
    return !!data.vault_password_hash;
  };

  return {
    uploadFile,
    downloadFile,
    checkVaultSetup,
    isLoading
  };
};
