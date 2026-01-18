export type VaultFolder = {
  id: string;
  user_id: string;
  parent_id: string | null;
  name: string;
  icon: string | null;
  created_at: string;
  updated_at: string;
};

export type VaultItemType = 'FILE' | 'CREDENTIAL' | 'NOTE';

export type VaultItem = {
  id: string;
  user_id: string;
  folder_id: string | null;
  type: VaultItemType;
  encrypted_metadata: string; // JSON string of VaultItemMetadata
  storage_path: string | null;
  iv: string;
  salt: string | null;
  created_at: string;
  updated_at: string;
};

export type VaultItemMetadata = {
  filename: string;
  mimeType: string;
  size: number;
  tags?: string[];
  notes?: string;
  originalName?: string;
};

export type VaultAuditLog = {
  id: string;
  user_id: string;
  action: 'UNLOCK' | 'UPLOAD' | 'VIEW' | 'DELETE';
  ip_address: string | null;
  device_info: string | null;
  created_at: string;
};
