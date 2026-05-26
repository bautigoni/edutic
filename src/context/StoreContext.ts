import { createContext, useContext } from "react";
import type { EduTicStore } from "../hooks/useEduTicStore";

export const StoreContext = createContext<EduTicStore | null>(null);

export function useStore(): EduTicStore {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore debe usarse dentro de StoreContext.Provider");
  return ctx;
}
