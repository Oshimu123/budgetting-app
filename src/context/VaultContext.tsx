"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { cryptoService } from "@/lib/security/CryptoService";

interface VaultContextType {
  isUnlocked: boolean;
  unlock: (password: string, salt: string, encryptedKey?: { data: string; iv: string }) => Promise<boolean>;
  lock: () => void;
  masterKey: CryptoKey | null;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export const VaultProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const lockTimerRef = useRef<NodeJS.Timeout | null>(null);
  const AUTO_LOCK_TIME_MS = 15 * 60 * 1000; // 15 minutes

  const lock = useCallback(() => {
    setMasterKey(null);
    setIsUnlocked(false);
    if (lockTimerRef.current) {
      clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
    console.log("Vault locked.");
  }, []);

  const resetLockTimer = useCallback(() => {
    if (lockTimerRef.current) {
      clearTimeout(lockTimerRef.current);
    }
    if (isUnlocked) {
      lockTimerRef.current = setTimeout(() => {
        lock();
      }, AUTO_LOCK_TIME_MS);
    }
  }, [isUnlocked, lock, AUTO_LOCK_TIME_MS]);

  const unlock = useCallback(async (password: string, salt: string, encryptedKey?: { data: string; iv: string }): Promise<boolean> => {
    try {
      // 1. Derive User Key (KEK)
      const userKey = await cryptoService.deriveKey(password, salt);
      
      let finalKey: CryptoKey;

      if (encryptedKey) {
        // 2. Unwrap Master Key using User Key
        const wrappedKeyBuffer = cryptoService.hexToUint8Array(encryptedKey.data);
        const ivBuffer = cryptoService.hexToUint8Array(encryptedKey.iv);
        
        // This throws if unwrap fails (wrong password/integrity check)
        finalKey = await cryptoService.unwrapKey(
             wrappedKeyBuffer.buffer as ArrayBuffer, // keyData
             userKey,                 // unwrappingKey
             ivBuffer                 // iv
        );
      } else {
        // Fallback or legacy mode (Direct derivation) - Not used in wrapped arch but kept for safety if needed
        // warning: strictly speaking we shouldn't allow this if we want strict wrapping.
        // For this implementation, let's assume if no encryptedKey is provided, we fail.
        throw new Error("Missing encrypted key bundle");
      }

      setMasterKey(finalKey);
      setIsUnlocked(true);
      resetLockTimer();
      return true;
    } catch (error) {
      console.error("Failed to unlock vault:", error);
      return false;
    }
  }, [resetLockTimer]);

  // Handle visibility change (auto-lock when tab is hidden)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        lock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [lock]);

  // Reset timer on user activity
  useEffect(() => {
    const handleActivity = () => resetLockTimer();
    
    // Listen for common user interactions
    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("keydown", handleActivity);
    window.addEventListener("click", handleActivity);
    window.addEventListener("touchstart", handleActivity);

    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("click", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      if (lockTimerRef.current) {
        clearTimeout(lockTimerRef.current);
      }
    };
  }, [resetLockTimer]);

  return (
    <VaultContext.Provider value={{ isUnlocked, unlock, lock, masterKey }}>
      {children}
    </VaultContext.Provider>
  );
};

export const useVaultContext = () => {
  const context = useContext(VaultContext);
  if (context === undefined) {
    throw new Error("useVaultContext must be used within a VaultProvider");
  }
  return context;
};
