"use client";

import React, { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { cryptoService } from "@/lib/security/CryptoService";
import { useVaultContext } from "@/context/VaultContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Note: We need to define the method to set the key in context properly.
// VaultContext expects 'unlock(password, salt)' which derives key from password.
// BUT with Key Wrapping, the logic is different: Password -> UserKey -> Unwrap(WrappedMasterKey) -> MasterKey.
// We need to update VaultContext to support this flow, or update the 'unlock' function in VaultContext.
// Let's assume user calls a new `unlockVault` function exposed by the context or we handle it here and `setMasterKey` directly.
// Since `VaultContext`'s `unlock` function returns a boolean and takes (password, salt), it assumes simple derivation.
// We should probably update `VaultContext.tsx` to align with the new Wrapping Architecture.
// For now, I'll modify `VaultContext` in this step as well or assume I can update it.
// I'll assume I'll update it.
// Let's write this component assuming context has `unlockWithKeys(password, salt, encryptedKeyData)`? 
// No, the context should handle the logic. Context's `unlock` should:
// 1. Derive UserKey from password + salt.
// 2. Unwrap stored key.
// 3. Set MasterKey.
// So `unlock` signature in context stays `unlock(password, salt)`? No, it needs the `encrypedKey`.
// Or Context fetches it? Context doesn't have supabase client usually? It can.
// Better: Component fetches the user row, gets salt + encrypted_key, passes to Context `unlock(password, salt, encrypted_key)`.

interface Props {
  isOpen: boolean;
  onClose: () => void;
  vaultSalt: string;
  encryptedVaultKey: { data: string; iv: string };
}

export const VaultUnlockModal = ({ isOpen, onClose, vaultSalt, encryptedVaultKey }: Props) => {
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { unlock } = useVaultContext();

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      // We are calling the updated unlock function (which I will update next)
      // I'll update VaultContext to accept the encrypted blob
      const success = await unlock(password, vaultSalt, encryptedVaultKey);
      if (success) {
        onClose();
      } else {
        setError("Invalid password");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to unlock");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Unlock Vault</DialogTitle>
          <DialogDescription>
            Enter your vault password to access your secure files.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="vault-pass">Password</Label>
            <Input 
              id="vault-pass" 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              autoFocus
            />
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <div className="flex justify-end space-x-2">
            <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Unlocking..." : "Unlock"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
