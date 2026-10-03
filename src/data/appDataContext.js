import { createContext, useContext } from "react";

export const AppDataContext = createContext(null);

// Shared orders and pricing, plus the actions that change them
export const useAppData = () => {
  const value = useContext(AppDataContext);

  if (!value) {
    throw new Error("useAppData must be used inside <AppDataProvider>");
  }

  return value;
};
