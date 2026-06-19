import React, { createContext, useContext, useState, ReactNode } from 'react';
import { VaultData } from '../types';

interface AuthContextType {
  isLocked: boolean;
  masterKey: string | null;
  vaultData: VaultData | null;
  unlockVault: (key: string, data: VaultData) => void;
  lockVault: () => void;
  updateVaultData: (data: VaultData) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLocked, setIsLocked] = useState(true);
  const [masterKey, setMasterKey] = useState<string | null>(null);
  const [vaultData, setVaultData] = useState<VaultData | null>(null);

  const unlockVault = (key: string, data: VaultData) => {
    setMasterKey(key);
    setVaultData(data);
    setIsLocked(false);
  };

  const lockVault = () => {
    setMasterKey(null);
    setVaultData(null);
    setIsLocked(true);
  };

  const updateVaultData = (data: VaultData) => {
    setVaultData(data);
  };

  return (
    <AuthContext.Provider value={{ isLocked, masterKey, vaultData, unlockVault, lockVault, updateVaultData }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
