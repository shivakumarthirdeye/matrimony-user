import { io } from "socket.io-client";
import { API_ORIGIN } from "../../lib/axiosInstance";

let chatSocket = null;

export const getChatSocket = ({ token } = {}) => {
  if (!chatSocket) {
    chatSocket = io(API_ORIGIN, {
      autoConnect: false,
      withCredentials: true,
      auth: token ? { token } : {},
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 750,
      reconnectionDelayMax: 5000,
    });
  } else {
    chatSocket.auth = token ? { token } : {};
  }

  return chatSocket;
};

export const emitChatCommand = (socket, event, payload = {}, timeout = 10000) =>
  new Promise((resolve, reject) => {
    if (!socket?.connected) {
      reject(new Error("Realtime connection is unavailable"));
      return;
    }

    socket.timeout(timeout).emit(event, payload, (error, response) => {
      if (error) {
        reject(new Error("The realtime request timed out"));
        return;
      }

      if (!response?.success) {
        reject(new Error(response?.message || "Realtime request failed"));
        return;
      }

      resolve(response.data);
    });
  });
