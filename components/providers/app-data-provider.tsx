"use client";

import { createContext, useContext } from "react";
import { useAppData } from "@/hooks/use-app-data";

const AppDataContext = createContext<ReturnType<typeof useAppData> | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const store = useAppData();
  return <AppDataContext.Provider value={store}>{children}</AppDataContext.Provider>;
}

export function useAppDataContext() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error("useAppDataContext must be used within AppDataProvider");
  }

  return context;
}
