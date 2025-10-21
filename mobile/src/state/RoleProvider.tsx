import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { UserRole } from '@/src/types';

interface RoleContextValue {
  role: UserRole | null;
  name: string;
  setRoleAndName: (role: UserRole, name: string) => void;
}

const RoleContext = createContext<RoleContextValue | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole | null>(null);
  const [name, setName] = useState<string>('');

  const setRoleAndName = (nextRole: UserRole, nextName: string) => {
    setRole(nextRole);
    setName(nextName);
  };

  return (
    <RoleContext.Provider value={{ role, name, setRoleAndName }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be used within RoleProvider');
  return ctx;
}
