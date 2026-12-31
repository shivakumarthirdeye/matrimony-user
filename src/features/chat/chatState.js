const STATUS_PRIORITY = {
  SENT: 1,
  DELIVERED: 2,
  READ: 3,
};

export const entityId = (value) => String(value?._id || value || "");

const mergeMessage = (current, incoming) => {
  if (!current) return incoming;
  if (!incoming) return current;

  const currentStatus = STATUS_PRIORITY[current.status] || 0;
  const incomingStatus = STATUS_PRIORITY[incoming.status] || 0;

  return {
    ...current,
    ...incoming,
    status: currentStatus > incomingStatus ? current.status : incoming.status,
    deliveredAt: incoming.deliveredAt || current.deliveredAt,
    readAt: incoming.readAt || current.readAt,
  };
};

export const upsertMessages = (messages = [], incoming = []) => {
  const messageMap = new Map();

  [...messages, ...incoming].forEach((message) => {
    const id = entityId(message);
    if (!id) return;
    messageMap.set(id, mergeMessage(messageMap.get(id), message));
  });

  return Array.from(messageMap.values()).sort((left, right) => {
    const leftTime = new Date(left.createdAt || 0).getTime();
    const rightTime = new Date(right.createdAt || 0).getTime();
    if (leftTime !== rightTime) return leftTime - rightTime;
    return entityId(left).localeCompare(entityId(right));
  });
};

export const updateMessageDelivery = (messages, messageId, deliveredAt) =>
  messages.map((message) =>
    entityId(message) === String(messageId)
      ? mergeMessage(message, {
          status: "DELIVERED",
          deliveredAt,
        })
      : message,
  );

export const markOwnMessagesRead = (messages, currentUserId, readAt) =>
  messages.map((message) =>
    entityId(message.senderId) === String(currentUserId) &&
    (!message.createdAt || !readAt || new Date(message.createdAt) <= new Date(readAt))
      ? mergeMessage(message, { status: "READ", readAt })
      : message,
  );

export const unreadTotal = (conversations = []) =>
  conversations.reduce(
    (total, conversation) => total + Math.max(Number(conversation.unreadCount) || 0, 0),
    0,
  );

export const applyConversationMessage = (
  conversations,
  chatId,
  message,
  { incrementUnread = false } = {},
) => {
  const index = conversations.findIndex((item) => entityId(item) === String(chatId));
  if (index < 0) return conversations;

  const current = conversations[index];
  const updated = {
    ...current,
    lastMessage: message,
    lastMessageText: message?.isDeletedForEveryone
      ? "This message was deleted"
      : message?.text || "",
    lastMessageAt: message?.createdAt || new Date().toISOString(),
    unreadCount: incrementUnread
      ? (Number(current.unreadCount) || 0) + 1
      : current.unreadCount,
  };

  return [updated, ...conversations.filter((_, itemIndex) => itemIndex !== index)];
};
