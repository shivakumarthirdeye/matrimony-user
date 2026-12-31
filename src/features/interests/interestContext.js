import { createContext, useContext } from "react";

export const InterestContext = createContext(null);

export const useInterests = () => {
  const context = useContext(InterestContext);
  if (!context) throw new Error("useInterests must be used inside InterestProvider.");
  return context;
};
