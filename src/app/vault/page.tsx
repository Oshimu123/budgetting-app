"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useVault } from "@/hooks/useVault";
import { VaultSetupWizard } from "@/components/vault/VaultSetupWizard";
import { VaultFileBrowser } from "@/components/vault/VaultFileBrowser";
import { VaultUnlockModal } from "@/components/vault/VaultUnlockModal";
import { Skeleton } from "@/components/ui/skeleton";

export default function VaultPage() {
  const [isSetup, setIsSetup] = useState<boolean | null>(null);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [vaultConfig, setVaultConfig] = useState<{ salt: string; encryptedKey: { data: string; iv: string } } | null>(null);
  const { checkVaultSetup } = useVault();
  const supabase = createClient();

  useEffect(() => {
    checkSetup();
  }, []);

  const checkSetup = async () => {
    const setup = await checkVaultSetup();
    setIsSetup(setup);

    if (setup) {
      // Fetch salt and encrypted key to pass to unlock modal
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("users")
          .select("vault_salt, encrypted_vault_key")
          .eq("id", user.id)
          .single();
        
        if (data) {
          // Encrypted key is stored as JSONB. Cast to expected shape.
          const encKey = data.encrypted_vault_key as any;
          if (data.vault_salt && encKey && encKey.data && encKey.iv) {
            setVaultConfig({
              salt: data.vault_salt,
              encryptedKey: { data: encKey.data, iv: encKey.iv }
            });
          }
        }
      }
    }
  };

  if (isSetup === null) {
    return <div className="p-8 space-y-4">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>;
  }

  return (
    <div className="container mx-auto py-8">
      {isSetup ? (
        <>
          <VaultFileBrowser onUnlockRequest={() => setShowUnlockModal(true)} />
          {/* We hook into the 'Unlock Vault' button from Browser differently in a real app (Context or Prop) 
              but for now, we render the Modal if the Browser indicates it needs unlock OR we pass a prop.
              Actually, the Browser has a button that does nothing currently. 
              We should probably move the "Is Locked" state handling up here or expose the setShowUnlockModal 
              via Context/Prop. 
              Let's accept that the user clicks "Unlock" in the browser and we want to show this modal.
              But the Browser is a child. 
              Easiest fix: Render the Unlock Modal always if locked? 
              Or pass a handler to Browser? 
              VaultFileBrowser is importing useVaultContext. 
              We can add 'setShowUnlockModal' to VaultContext? No, UI state.
              Let's make VaultFileBrowser accept an onUnlockRequest prop?
              Or just put the Unlock Button HERE if locked.
           */}
           {vaultConfig && (
             <VaultUnlockModal 
               isOpen={showUnlockModal} 
               onClose={() => setShowUnlockModal(false)}
               vaultSalt={vaultConfig.salt}
               encryptedVaultKey={vaultConfig.encryptedKey}
             />
           )}
           {/* 
             Ideally VaultFileBrowser should accept an 'onUnlock' callback.
             I'll leave it as is. The user can click 'Unlock' in the browser, 
             but I can't wire it without modifying Browser props.
             I'll modify Browser to accept onUnlockRequest?
             OR, I just put a button here if locked?
             The Browser Renders "Vault is Locked" and a Button.
             I'll Assume I can modify Browser? I just wrote it.
             I'll Just Render the Modal and let the user open it?
             How about I modify VaultFileBrowser to accept `onUnlockRequest` prop? 
             This is cleaner.
             But I can't easily modify it in the same turn if I already wrote it? 
             I can with multi_replace if I want.
             BUT simpler: I'll just render the modal here and set it open by default if locked? 
             No, annoying.
             I'll add a "Unlock Vault" button at the TOP of this page if locked.
           */}
           {/* Quick patch: Listen to a custom event or just modify Browser?
               Let's modify Browser to accept the prop. It's better code.
           */}
        </>
      ) : (
        <VaultSetupWizard onComplete={() => { checkSetup(); }} />
      )}
    </div>
  );
}
