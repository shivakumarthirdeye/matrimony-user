import assert from "node:assert/strict";
import test from "node:test";
import {
  applyConversationMessage,
  markOwnMessagesRead,
  unreadTotal,
  upsertMessages,
} from "../src/features/chat/chatState.js";
import { friendlyChatErrorMessage } from "../src/features/chat/chatError.js";

test("upsertMessages keeps one copy and preserves the most advanced status", () => {
  const sent = {
    _id: "message-1",
    senderId: "user-1",
    text: "Hello",
    status: "SENT",
    createdAt: "2026-07-01T10:00:00.000Z",
  };
  const delivered = {
    ...sent,
    status: "DELIVERED",
    deliveredAt: "2026-07-01T10:00:01.000Z",
  };

  const result = upsertMessages([delivered], [sent]);

  assert.equal(result.length, 1);
  assert.equal(result[0].status, "DELIVERED");
  assert.equal(result[0].deliveredAt, delivered.deliveredAt);
});

test("upsertMessages orders paginated and realtime messages chronologically", () => {
  const result = upsertMessages(
    [{ _id: "new", createdAt: "2026-07-01T10:02:00.000Z" }],
    [
      { _id: "old", createdAt: "2026-07-01T10:00:00.000Z" },
      { _id: "middle", createdAt: "2026-07-01T10:01:00.000Z" },
    ],
  );

  assert.deepEqual(result.map((item) => item._id), ["old", "middle", "new"]);
});

test("conversation events move the chat first and increment unread once", () => {
  const conversations = [
    { _id: "chat-1", unreadCount: 0 },
    { _id: "chat-2", unreadCount: 2 },
  ];
  const message = {
    _id: "message-1",
    text: "New message",
    createdAt: "2026-07-01T10:00:00.000Z",
  };

  const result = applyConversationMessage(conversations, "chat-2", message, {
    incrementUnread: true,
  });

  assert.equal(result[0]._id, "chat-2");
  assert.equal(result[0].unreadCount, 3);
  assert.equal(result[0].lastMessageText, "New message");
  assert.equal(unreadTotal(result), 3);
});

test("read receipt updates only messages sent by the current user", () => {
  const messages = [
    { _id: "own", senderId: "user-1", status: "DELIVERED" },
    { _id: "other", senderId: "user-2", status: "DELIVERED" },
  ];

  const result = markOwnMessagesRead(messages, "user-1", "2026-07-01T10:03:00.000Z");

  assert.equal(result[0].status, "READ");
  assert.equal(result[1].status, "DELIVERED");
});

test("read receipt does not mark a newer outgoing message as read", () => {
  const messages = [{
    _id: "newer",
    senderId: "user-1",
    status: "DELIVERED",
    createdAt: "2026-07-01T10:04:00.000Z",
  }];

  const result = markOwnMessagesRead(
    messages,
    "user-1",
    "2026-07-01T10:03:00.000Z",
  );

  assert.equal(result[0].status, "DELIVERED");
});

test("chat access errors are shown as upgrade guidance", () => {
  assert.equal(
    friendlyChatErrorMessage("Active connection or chat-enabled membership is required"),
    "Chat is available after you connect with this member or upgrade to a chat-enabled plan."
  );
});
