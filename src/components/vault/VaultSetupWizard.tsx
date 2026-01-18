"use client";

import React, { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { cryptoService } from "@/lib/security/CryptoService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
// import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"; // If avaiable, else basic div

export const VaultSetupWizard = ({ onComplete }: { onComplete: () => void }) => {
  const [step, setStep] = useState<"INTRO" | "PASSWORD" | "RECOVERY" | "CONFIRM">("INTRO");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState<string>("");
  const [hasSavedRecovery, setHasSavedRecovery] = useState(false);
  const supabase = createClient();

  const handleCreateVault = async () => {
    if (password.length < 12) {
      alert("Password must be at least 12 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      // 1. Generate new Master Key (The specific key for this vault)
      const masterKey = await cryptoService.generateMasterKey();
      
      // 2. Export Master Key for Recovery Kit (Raw bytes -> Hex)
      const masterKeyRaw = await cryptoService.exportKey(masterKey);
      const masterKeyHex = cryptoService.uint8ArrayToHex(new Uint8Array(masterKeyRaw));
      setRecoveryKey(masterKeyHex);

      // 3. Derive User Key from Password
      const salt = cryptoService.generateSalt();
      const userKey = await cryptoService.deriveKey(password, salt);

      // 4. Wrap (Encrypt) Master Key with User Key
      const { wrappedKey, iv } = await cryptoService.wrapKey(masterKey, userKey);
      const wrappedKeyHex = cryptoService.uint8ArrayToHex(new Uint8Array(wrappedKey));
      const ivHex = cryptoService.uint8ArrayToHex(iv);

      // 5. Save to Supabase
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      const { error } = await supabase
        .from("users")
        .update({
          data: { vault_salt: salt }, // Store in metadata
          encrypted_vault_key: { data: wrappedKeyHex, iv: ivHex }
        } as any) // Cast as any because we might be using a custom column or metadata that isn't in types yet
        .eq("id", user.id);

      if (error) throw error;

      setStep("RECOVERY");
    } catch (error) {
      console.error("Setup failed:", error);
      alert("Failed to setup vault. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadRecoveryKit = () => {
    const text = `
ZERO_KNOWLEDGE VAULT RECOVERY KIT
---------------------------------
DO NOT SHARE THIS FILE. KEEP IT SAFE.

Your Vault Recovery Key:
${recoveryKey}

Instructions:
If you lose your password, you will need this key to access your files.
Without this key or your password, your data is PERMANENTLY LOST.
    `.trim();
    
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Vault-Recovery-Kit.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setHasSavedRecovery(true);
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      {step === "INTRO" && (
        <Card>
          <CardHeader>
            <CardTitle>Setup Your Secure Vault</CardTitle>
            <CardDescription>
              Create a Zero-Knowledge encrypted vault for your sensitive files.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Your vault is encrypted with a password that <strong>only you know</strong>. 
              We cannot reset it for you. You will receive a Recovery Kit in the next step.
            </p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => setStep("PASSWORD")} className="w-full">Get Started</Button>
          </CardFooter>
        </Card>
      )}

      {step === "PASSWORD" && (
        <Card>
          <CardHeader>
            <CardTitle>Create Vault Password</CardTitle>
            <CardDescription>
              Choose a strong password (min 12 chars). 
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                minLength={12}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm Password</Label>
              <Input 
                id="confirm" 
                type="password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={handleCreateVault} 
              disabled={isLoading || password.length < 12 || password !== confirmPassword} 
              className="w-full"
            >
              {isLoading ? "Creating Vault..." : "Create Vault"}
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === "RECOVERY" && (
        <Card className="border-red-500 border-2">
          <CardHeader>
            <CardTitle className="text-red-600">Emergency Recovery Kit</CardTitle>
            <CardDescription>
              Save this key immediately. It is the ONLY way to recover data if you forget your password.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-md break-all font-mono text-xs select-all">
              {recoveryKey}
            </div>
            <div className="flex items-center space-x-2">
              <input 
                type="checkbox" 
                id="saved" 
                checked={hasSavedRecovery} 
                onChange={(e) => setHasSavedRecovery(e.target.checked)}
                className="h-4 w-4"
              />
              <Label htmlFor="saved" className="text-sm">I have saved my Recovery Key</Label>
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button variant="outline" onClick={downloadRecoveryKit} className="w-full">
              Download Recovery Kit (.txt)
            </Button>
            <Button 
              onClick={onComplete} 
              disabled={!hasSavedRecovery} 
              className="w-full"
            >
              Enter Vault
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};
