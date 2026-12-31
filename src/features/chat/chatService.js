import { apiRequest } from "../../lib/axiosInstance";
import { friendlyChatErrorMessage } from "./chatError";

const withFriendlyChatError = async (request) => {
  try {
    return await request();
  } catch (error) {
    error.message = friendlyChatErrorMessage(error.message);
    throw error;
  }
};

export const getChats = (params = {}) =>
  apiRequest({ url: "/chat/list", params });

export const getChatMessages = (chatId, params = {}) =>
  apiRequest({
    url: `/chat/${encodeURIComponent(chatId)}/messages`,
    params,
  });

export const startChat = (receiverId) =>
  withFriendlyChatError(() =>
    apiRequest({
      url: "/chat/start",
      method: "POST",
      data: { receiverId },
    })
  );

export const sendChatMessage = (chatId, payload) =>
  withFriendlyChatError(() =>
    apiRequest({
      url: `/chat/${encodeURIComponent(chatId)}/message`,
      method: "POST",
      data: payload,
    })
  );

export const markChatRead = (chatId) =>
  apiRequest({
    url: `/chat/${encodeURIComponent(chatId)}/read`,
    method: "PATCH",
  });

export const deleteChatMessage = (messageId) =>
  apiRequest({
    url: `/chat/message/${encodeURIComponent(messageId)}`,
    method: "DELETE",
  });

export const reportChatUser = (chatId, payload) =>
  apiRequest({
    url: `/complaints/chat/${encodeURIComponent(chatId)}/report`,
    method: "POST",
    data: payload,
  });

export const reportProfileUser = (userId, payload) =>
  apiRequest({
    url: `/complaints/user/${encodeURIComponent(userId)}/report`,
    method: "POST",
    data: payload,
  });

export const blockChatUser = (chatId) =>
  apiRequest({
    url: `/chat/${encodeURIComponent(chatId)}/block-user`,
    method: "PATCH",
  });

export const unblockChatUser = (chatId) =>
  apiRequest({
    url: `/chat/${encodeURIComponent(chatId)}/unblock-user`,
    method: "PATCH",
  });
