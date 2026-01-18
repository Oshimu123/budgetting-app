"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useVault } from "@/hooks/useVault";
import { useVaultContext } from "@/context/VaultContext";
import { cryptoService } from "@/lib/security/CryptoService"; // Direct access for decryption helper if needed or expose via hook
import { VaultFolder, VaultItem, VaultItemMetadata } from "@/types/vault";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Folder, File, Lock, Upload, Download, ArrowLeft } from "lucide-react";

export const VaultFileBrowser = ({ onUnlockRequest }: { onUnlockRequest?: () => void }) => {
  const { isUnlocked, lock, masterKey } = useVaultContext();
  const { uploadFile, downloadFile, isLoading: isVaultLoading } = useVault();
  const supabase = createClient();

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [folders, setFolders] = useState<VaultFolder[]>([]);
  const [items, setItems] = useState<(VaultItem & { decryptedMetadata?: VaultItemMetadata })[]>([]);
  const [breadcrumbs, setBreadcrumbs] = useState<{id: string, name: string}[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingData, setLoadingData] = useState(false);

  // Fetch Data
  useEffect(() => {
    if (isUnlocked && masterKey) {
      fetchVaultContent();
    }
  }, [isUnlocked, currentFolderId, masterKey]);

  const fetchVaultContent = async () => {
    setLoadingData(true);
    try {
      // 1. Fetch Folders
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let folderQuery = supabase.from("vault_folders" as any).select("*").order("name");
      if (currentFolderId) {
        folderQuery = folderQuery.eq("parent_id", currentFolderId);
      } else {
        folderQuery = folderQuery.is("parent_id", null);
      }
      const { data: folderData } = await folderQuery;
      setFolders((folderData as any) || []);

      // 2. Fetch Items
      let itemQuery = supabase.from("vault_items").select("*").order("created_at", { ascending: false });
      if (currentFolderId) {
        itemQuery = itemQuery.eq("folder_id", currentFolderId);
      } else {
        itemQuery = itemQuery.is("folder_id", null);
      }
      const { data: itemData } = await itemQuery;
      
      // 3. Decrypt Metadata for fetched items
      if (itemData && masterKey) {
        const decryptedItems = await Promise.all(itemData.map(async (item) => {
          try {
             // item.encrypted_metadata is JSONB { data: base64, iv: hex }
             // eslint-disable-next-line @typescript-eslint/no-explicit-any
             const metaObj = (item as any).encrypted_metadata;
             if (!metaObj?.data || !metaObj?.iv) return item;

             const iv = cryptoService.hexToUint8Array(metaObj.iv);
             const encryptedBytes = Uint8Array.from(atob(metaObj.data), c => c.charCodeAt(0));
             const blob = new Blob([encryptedBytes]);
             const decryptedBlob = await cryptoService.decryptFile(blob, iv, masterKey);
             const jsonStr = await decryptedBlob.text();
             const metadata = JSON.parse(jsonStr) as VaultItemMetadata;
             return { ...item, decryptedMetadata: metadata };
          } catch (e) {
             console.error("Failed to decrypt item metadata", item.id, e);
             return item; // Keep encrypted if fails
          }
        }));
        setItems(decryptedItems as any);
      } else {
        setItems((itemData as any) || []);
      }

    } catch (error) {
      console.error("Error fetching vault content:", error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        await uploadFile(e.target.files[0], currentFolderId);
        fetchVaultContent(); // Refresh
      } catch (error) {
        alert("Upload failed");
      }
    }
  };

  const handleDownload = async (item: VaultItem) => {
    try {
      const { blob, metadata } = await downloadFile(item);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = metadata.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert("Download failed");
    }
  };

  const handleFolderClick = (folder: VaultFolder) => {
    setBreadcrumbs([...breadcrumbs, { id: folder.id, name: folder.name }]);
    setCurrentFolderId(folder.id);
  };

  const handleNavigateUp = () => {
    if (breadcrumbs.length === 0) return;
    const newBreadcrumbs = breadcrumbs.slice(0, -1);
    setBreadcrumbs(newBreadcrumbs);
    setCurrentFolderId(newBreadcrumbs.length > 0 ? newBreadcrumbs[newBreadcrumbs.length - 1].id : null);
  };

  if (!isUnlocked) {
    return (
      <div className="flex flex-col items-center justify-center p-10 space-y-4">
        <Lock className="w-16 h-16 text-gray-400" />
        <h2 className="text-xl font-semibold">Vault is Locked</h2>
        <Button onClick={() => onUnlockRequest?.()}>Unlock Vault</Button>
      </div>
    );
  }

  // Filter items based on search query
  const filteredItems = items.filter(item => {
    const name = item.decryptedMetadata?.filename || "Encrypted File";
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full space-y-4 p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {breadcrumbs.length > 0 && (
             <Button variant="ghost" size="icon" onClick={handleNavigateUp}>
               <ArrowLeft className="w-4 h-4" />
             </Button>
          )}
          <h2 className="text-xl font-bold">
            {breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1].name : "My Vault"}
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          <Input 
            placeholder="Search files..." 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            className="w-64"
          />
          <div className="relative">
             <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleUpload}/>
             <Button>
               <Upload className="w-4 h-4 mr-2" /> Upload
             </Button>
          </div>
          <Button variant="outline" onClick={lock}>
            <Lock className="w-4 h-4 mr-2" /> Lock
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto">
        {loadingData ? (
          <div className="p-10 text-center">Loading...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {folders.map(folder => (
              <Card key={folder.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleFolderClick(folder)}>
                <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-2">
                  <Folder className="w-12 h-12 text-blue-500" />
                  <span className="font-medium truncate w-full">{folder.name}</span>
                </CardContent>
              </Card>
            ))}
            
            {filteredItems.map(item => (
              <Card key={item.id} className="group relative">
                <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-2">
                  <File className="w-12 h-12 text-gray-400" />
                  <span className="font-medium truncate w-full max-w-[120px]" title={item.decryptedMetadata?.filename}>
                    {item.decryptedMetadata?.filename || "Encrypted File"}
                  </span>
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                    <Button size="sm" variant="secondary" onClick={() => handleDownload(item)}>
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
