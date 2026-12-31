import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import {
  blockChatUser,
  getChatMessages,
  getChats,
  markChatRead,
  reportChatUser,
  sendChatMessage,
  startChat,
  unblockChatUser,
} from "./chatService";
import { friendlyChatErrorMessage } from "./chatError";
import { emitChatCommand, getChatSocket } from "./chatSocket";
import {
  applyConversationMessage,
  entityId,
  markOwnMessagesRead,
  unreadTotal,
  updateMessageDelivery,
  upsertMessages,
} from "./chatState";
import { ChatContext } from "./chatContext";

const EMPTY_PAGINATION = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
  hasMore: false,
  nextCursor: null,
};

const emptyMessageState = () => ({
  items: [],
  pagination: EMPTY_PAGINATION,
  loading: false,
  loadingMore: false,
  error: "",
  initialized: false,
});

const makeClientMessageId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `chat-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const ChatProvider = () => {
  const routeData = useOutletContext();
  const currentUser = routeData?.currentUser || null;
  const currentUserId = entityId(currentUser);
  const [conversations, setConversations] = useState([]);
  const [conversationPagination, setConversationPagination] = useState(EMPTY_PAGINATION);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [conversationsLoadingMore, setConversationsLoadingMore] = useState(false);
  const [conversationsError, setConversationsError] = useState("");
  const [messagesByChat, setMessagesByChat] = useState({});
  const [selectedChatId, setSelectedChatId] = useState("");
  const [typingByChat, setTypingByChat] = useState({});
  const [onlineUserIds, setOnlineUserIds] = useState(() => new Set());
  const [socketStatus, setSocketStatus] = useState("connecting");
  const [realtimeError, setRealtimeError] = useState("");
  const socketRef = useRef(null);
  const selectedChatIdRef = useRef("");
  const readInFlightRef = useRef(new Set());
  const typingTimersRef = useRef(new Map());
  const typingActiveRef = useRef(new Set());
  const conversationRequestRef = useRef(0);

  useEffect(() => {
    selectedChatIdRef.current = selectedChatId;
  }, [selectedChatId]);

  const loadConversations = useCallback(async ({ page = 1, append = false, silent = false, search = "" } = {}) => {
    const requestId = ++conversationRequestRef.current;
    try {
      if (!silent) {
        if (append) setConversationsLoadingMore(true);
        else setConversationsLoading(true);
      }
      setConversationsError("");

      const result = await getChats({ page, limit: 50, ...(search.trim() ? { search: search.trim() } : {}) });
      if (requestId !== conversationRequestRef.current) return result;
      const nextChats = result.chats || [];
      if (currentUserId && nextChats.some((chat) => entityId(chat.oppositeUser) === currentUserId)) {
        throw new Error("Invalid conversation participant returned by the server.");
      }
      setConversations((current) => {
        if (!append) return nextChats;
        const known = new Set(current.map(entityId));
        return [...current, ...nextChats.filter((item) => !known.has(entityId(item)))];
      });
      setConversationPagination(result.pagination || EMPTY_PAGINATION);
      return result;
    } catch (error) {
      if (requestId !== conversationRequestRef.current) return null;
      setConversationsError(error.message || "Unable to load conversations.");
      throw error;
    } finally {
      if (requestId === conversationRequestRef.current) {
        setConversationsLoading(false);
        setConversationsLoadingMore(false);
      }
    }
  }, [currentUserId]);

  const loadMessages = useCallback(async (chatId, { page = 1, before = "" } = {}) => {
    if (!chatId) return null;

    setMessagesByChat((current) => ({
      ...current,
      [chatId]: {
        ...(current[chatId] || emptyMessageState()),
        loading: page === 1 && !before,
        loadingMore: page > 1 || Boolean(before),
        error: "",
      },
    }));

    try {
      const result = await getChatMessages(chatId, {
        page,
        limit: 30,
        ...(before ? { before } : {}),
      });
      if (result.chat) {
        setConversations((current) =>
          current.map((conversation) =>
            entityId(conversation) === String(chatId)
              ? { ...conversation, ...result.chat }
              : conversation,
          ),
        );
      }
      setMessagesByChat((current) => {
        const previous = current[chatId] || emptyMessageState();
        return {
          ...current,
          [chatId]: {
            ...previous,
            items: upsertMessages(previous.items, result.messages || []),
            pagination: result.pagination || EMPTY_PAGINATION,
            loading: false,
            loadingMore: false,
            error: "",
            initialized: true,
          },
        };
      });
      return result;
    } catch (error) {
      setMessagesByChat((current) => ({
        ...current,
        [chatId]: {
          ...(current[chatId] || emptyMessageState()),
          loading: false,
          loadingMore: false,
          error: error.message || "Unable to load messages.",
          initialized: true,
        },
      }));
      throw error;
    }
  }, []);

  const markReadForChat = useCallback(async (chatId) => {
    if (!chatId || readInFlightRef.current.has(chatId)) return;
    readInFlightRef.current.add(chatId);

    try {
      const socket = socketRef.current;
      if (socket?.connected) {
        await emitChatCommand(socket, "mark_read", { chatId });
      } else {
        await markChatRead(chatId);
      }

      setConversations((current) =>
        current.map((conversation) =>
          entityId(conversation) === String(chatId)
            ? { ...conversation, unreadCount: 0 }
            : conversation,
        ),
      );
    } catch (error) {
      setRealtimeError(friendlyChatErrorMessage(error.message || "Unable to update read status."));
    } finally {
      readInFlightRef.current.delete(chatId);
    }
  }, []);

  useEffect(() => {
    conversationRequestRef.current += 1;
    selectedChatIdRef.current = "";
    setConversations([]);
    setConversationPagination(EMPTY_PAGINATION);
    setMessagesByChat({});
    setSelectedChatId("");
    setTypingByChat({});
    setOnlineUserIds(new Set());
    setRealtimeError("");

    if (currentUserId) loadConversations().catch(() => {});
  }, [currentUserId, loadConversations]);

  useEffect(() => {
    if (!currentUserId) return undefined;

    const socket = getChatSocket();
    socketRef.current = socket;

    const onConnect = () => {
      setSocketStatus("connected");
      setRealtimeError("");
      emitChatCommand(socket, "join_user", {})
        .then((data) => setOnlineUserIds(new Set((data?.onlineUserIds || []).map(String))))
        .catch(() => {});
      if (selectedChatIdRef.current) {
        emitChatCommand(socket, "join_chat", {
          chatId: selectedChatIdRef.current,
        }).catch(() => {});
      }
      loadConversations({ silent: true }).catch(() => {});
    };

    const onDisconnect = () => {
      setSocketStatus("disconnected");
      setTypingByChat({});
      setOnlineUserIds(new Set());
    };

    const onConnectError = (error) => {
      setSocketStatus("error");
      setRealtimeError(friendlyChatErrorMessage(error?.message || "Unable to connect to chat."));
    };

    const onNewMessage = ({ chatId, message } = {}) => {
      const id = String(chatId || message?.chatId || "");
      if (!id || !message) return;
      const isSelected = selectedChatIdRef.current === id;

      setMessagesByChat((current) => {
        const previous = current[id] || emptyMessageState();
        return {
          ...current,
          [id]: {
            ...previous,
            items: upsertMessages(previous.items, [message]),
          },
        };
      });
      setConversations((current) =>
        applyConversationMessage(current, id, message, {
          incrementUnread: !isSelected,
        }),
      );

      if (isSelected && document.visibilityState === "visible") {
        markReadForChat(id);
      }
      loadConversations({ silent: true }).catch(() => {});
    };

    const onMessageSent = ({ chatId, message } = {}) => {
      const id = String(chatId || message?.chatId || "");
      if (!id || !message) return;

      setMessagesByChat((current) => {
        const previous = current[id] || emptyMessageState();
        return {
          ...current,
          [id]: {
            ...previous,
            items: upsertMessages(previous.items, [message]),
          },
        };
      });
      setConversations((current) =>
        applyConversationMessage(current, id, message),
      );
    };

    const onMessageDelivered = ({ chatId, messageId, deliveredAt } = {}) => {
      const id = String(chatId || "");
      if (!id || !messageId) return;
      setMessagesByChat((current) => {
        const previous = current[id] || emptyMessageState();
        return {
          ...current,
          [id]: {
            ...previous,
            items: updateMessageDelivery(previous.items, messageId, deliveredAt),
          },
        };
      });
    };

    const onMessageRead = ({ chatId, readAt } = {}) => {
      const id = String(chatId || "");
      if (!id) return;
      setMessagesByChat((current) => {
        const previous = current[id] || emptyMessageState();
        return {
          ...current,
          [id]: {
            ...previous,
            items: markOwnMessagesRead(previous.items, currentUserId, readAt),
          },
        };
      });
    };

    const onUserTyping = ({ chatId, userId } = {}) => {
      if (!chatId || String(userId) === currentUserId) return;
      setTypingByChat((current) => ({ ...current, [String(chatId)]: String(userId) }));
    };

    const onUserStopTyping = ({ chatId } = {}) => {
      if (!chatId) return;
      setTypingByChat((current) => {
        const next = { ...current };
        delete next[String(chatId)];
        return next;
      });
    };

    const onUserOnline = ({ userId } = {}) => {
      if (!userId) return;
      setOnlineUserIds((current) => new Set([...current, String(userId)]));
    };

    const onUserOffline = ({ userId } = {}) => {
      if (!userId) return;
      setOnlineUserIds((current) => {
        const next = new Set(current);
        next.delete(String(userId));
        return next;
      });
    };

    const onChatError = ({ message } = {}) => {
      setRealtimeError(friendlyChatErrorMessage(message || "A chat action could not be completed."));
    };

    const onRestrictionChanged = ({ chatId } = {}) => {
      if (!chatId) return;
      loadConversations({ silent: true }).catch(() => {});
      if (selectedChatIdRef.current === String(chatId)) {
        loadMessages(String(chatId)).catch(() => {});
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("new_message", onNewMessage);
    socket.on("message_sent", onMessageSent);
    socket.on("message_delivered", onMessageDelivered);
    socket.on("message_read", onMessageRead);
    socket.on("user_typing", onUserTyping);
    socket.on("user_stop_typing", onUserStopTyping);
    socket.on("user_online", onUserOnline);
    socket.on("user_offline", onUserOffline);
    socket.on("chat_error", onChatError);
    socket.on("chat_restriction_changed", onRestrictionChanged);

    setSocketStatus("connecting");
    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("new_message", onNewMessage);
      socket.off("message_sent", onMessageSent);
      socket.off("message_delivered", onMessageDelivered);
      socket.off("message_read", onMessageRead);
      socket.off("user_typing", onUserTyping);
      socket.off("user_stop_typing", onUserStopTyping);
      socket.off("user_online", onUserOnline);
      socket.off("user_offline", onUserOffline);
      socket.off("chat_error", onChatError);
      socket.off("chat_restriction_changed", onRestrictionChanged);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [currentUserId, loadConversations, loadMessages, markReadForChat]);

  useEffect(() => {
    if (!selectedChatId) return undefined;
    loadMessages(selectedChatId).catch(() => {});
    markReadForChat(selectedChatId);

    const socket = socketRef.current;
    if (socket?.connected) {
      emitChatCommand(socket, "join_chat", { chatId: selectedChatId }).catch((error) => {
        setRealtimeError(friendlyChatErrorMessage(error.message || "Unable to join conversation."));
      });
    }

    return undefined;
  }, [loadMessages, markReadForChat, selectedChatId]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && selectedChatIdRef.current) {
        markReadForChat(selectedChatIdRef.current);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [markReadForChat]);

  useEffect(() => () => {
    typingTimersRef.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const selectChat = useCallback((chatId) => {
    setSelectedChatId(String(chatId || ""));
    setRealtimeError("");
  }, []);

  const openConversation = useCallback(async (receiverId) => {
    const result = await startChat(receiverId);
    const chatId = entityId(result.chat);
    await loadConversations({ silent: true });
    setSelectedChatId(chatId);
    return { ...result, chatId };
  }, [loadConversations]);

  const sendMessage = useCallback(async (chatId, text) => {
    const payload = {
      chatId,
      text: String(text || "").trim(),
      messageType: "TEXT",
      clientMessageId: makeClientMessageId(),
    };
    if (!payload.text) throw new Error("Enter a message before sending.");

    const socket = socketRef.current;
    const result = socket?.connected
      ? await emitChatCommand(socket, "send_message", payload)
      : await sendChatMessage(chatId, payload);

    if (result?.message) {
      setMessagesByChat((current) => {
        const previous = current[chatId] || emptyMessageState();
        return {
          ...current,
          [chatId]: {
            ...previous,
            items: upsertMessages(previous.items, [result.message]),
          },
        };
      });
      setConversations((current) =>
        applyConversationMessage(current, chatId, result.message),
      );
    }

    return result;
  }, []);

  const reportUser = useCallback(async (chatId, payload) => {
    const result = await reportChatUser(chatId, {
      ...payload,
      idempotencyKey: payload.idempotencyKey || makeClientMessageId(),
    });
    if (result.blocked) {
      setConversations((current) =>
        current.map((conversation) =>
          entityId(conversation) === String(chatId)
            ? {
                ...conversation,
                isRestricted: true,
                blockedByMe: true,
              }
            : conversation,
        ),
      );
    }
    return result;
  }, []);

  const blockUser = useCallback(async (chatId) => {
    const result = await blockChatUser(chatId);
    setConversations((current) =>
      current.map((conversation) =>
        entityId(conversation) === String(chatId)
          ? { ...conversation, ...result }
          : conversation,
      ),
    );
    return result;
  }, []);

  const unblockUser = useCallback(async (chatId) => {
    const result = await unblockChatUser(chatId);
    await loadConversations({ silent: true });
    return result;
  }, [loadConversations]);

  const notifyTyping = useCallback((chatId) => {
    const socket = socketRef.current;
    if (!chatId || !socket?.connected) return;

    if (!typingActiveRef.current.has(chatId)) {
      socket.emit("typing", { chatId });
      typingActiveRef.current.add(chatId);
    }

    const existingTimer = typingTimersRef.current.get(chatId);
    if (existingTimer) window.clearTimeout(existingTimer);
    const timer = window.setTimeout(() => {
      socket.emit("stop_typing", { chatId });
      typingActiveRef.current.delete(chatId);
      typingTimersRef.current.delete(chatId);
    }, 1400);
    typingTimersRef.current.set(chatId, timer);
  }, []);

  const stopTyping = useCallback((chatId) => {
    const timer = typingTimersRef.current.get(chatId);
    if (timer) window.clearTimeout(timer);
    typingTimersRef.current.delete(chatId);

    if (typingActiveRef.current.has(chatId)) {
      socketRef.current?.emit("stop_typing", { chatId });
      typingActiveRef.current.delete(chatId);
    }
  }, []);

  const loadOlderMessages = useCallback((chatId) => {
    const state = messagesByChat[chatId] || emptyMessageState();
    if (state.loadingMore || state.pagination.hasMore === false) return Promise.resolve();
    if (state.pagination.nextCursor) {
      return loadMessages(chatId, { before: state.pagination.nextCursor });
    }
    const nextPage = (state.pagination.page || 1) + 1;
    if (nextPage > state.pagination.totalPages) return Promise.resolve();
    return loadMessages(chatId, { page: nextPage });
  }, [loadMessages, messagesByChat]);

  const loadMoreConversations = useCallback(() => {
    const nextPage = (conversationPagination.page || 1) + 1;
    if (conversationsLoadingMore || nextPage > conversationPagination.totalPages) {
      return Promise.resolve();
    }
    return loadConversations({ page: nextPage, append: true });
  }, [conversationPagination, conversationsLoadingMore, loadConversations]);

  const selectedConversation = useMemo(
    () => conversations.find((item) => entityId(item) === selectedChatId) || null,
    [conversations, selectedChatId],
  );
  const selectedMessages = messagesByChat[selectedChatId] || emptyMessageState();

  const value = useMemo(() => ({
    currentUser,
    currentUserId,
    conversations,
    conversationPagination,
    conversationsLoading,
    conversationsLoadingMore,
    conversationsError,
    selectedChatId,
    selectedConversation,
    selectedMessages,
    typingUserId: typingByChat[selectedChatId] || "",
    socketStatus,
    realtimeError,
    unreadCount: unreadTotal(conversations),
    isUserOnline: (userId) => onlineUserIds.has(String(userId)),
    loadConversations,
    loadMoreConversations,
    loadOlderMessages,
    selectChat,
    openConversation,
    sendMessage,
    reportUser,
    blockUser,
    unblockUser,
    markReadForChat,
    notifyTyping,
    stopTyping,
    clearRealtimeError: () => setRealtimeError(""),
  }), [
    conversationPagination,
    conversations,
    conversationsError,
    conversationsLoading,
    conversationsLoadingMore,
    currentUser,
    currentUserId,
    loadConversations,
    loadMoreConversations,
    loadOlderMessages,
    markReadForChat,
    notifyTyping,
    onlineUserIds,
    openConversation,
    realtimeError,
    reportUser,
    blockUser,
    unblockUser,
    selectChat,
    selectedChatId,
    selectedConversation,
    selectedMessages,
    sendMessage,
    socketStatus,
    stopTyping,
    typingByChat,
  ]);

  return (
    <ChatContext.Provider value={value}>
      <Outlet context={routeData} />
    </ChatContext.Provider>
  );
};

export default ChatProvider;
