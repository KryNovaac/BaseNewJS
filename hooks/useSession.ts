// hooks/useSession.ts
'use client';

import { useSession as useNextAuthSession } from "next-auth/react";

export function useSession() {
  const { data: session, status, update } = useNextAuthSession();

  // Sekarang TypeScript sudah tahu ada role → no casting needed!
  return {
    session,     // ← tipe sudah benar otomatis
    status,
    update,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
  };
}