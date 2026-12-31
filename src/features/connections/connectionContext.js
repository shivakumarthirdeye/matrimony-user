import { createContext, useContext } from "react";
export const ConnectionContext = createContext(null);
export const useConnections = () => {
  const context = useContext(ConnectionContext);
  if (!context) throw new Error("useConnections must be used inside ConnectionProvider.");
  return context;
};
