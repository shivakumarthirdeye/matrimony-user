import { useState } from "react";
import ChatWindow from "../components/ChatWindow";
import ConversationList from "../components/ConversationList";

const now = new Date().toISOString();
const conversations = [
  {
    _id: "preview-chat",
    oppositeUser: {
      _id: "preview-user",
      firstName: "Aditya",
      lastName: "Sharma",
      profileCode: "U1",
      profilePhoto: "http://127.0.0.1:5173/home/profile-1.png",
      age: 27,
      profession: "Software Engineer",
      verified: true,
    },
    lastMessageText: "Thank you for connecting!",
    lastMessageAt: now,
    unreadCount: 1,
    isRestricted: false,
  },
  {
    _id: "preview-chat-2",
    oppositeUser: {
      _id: "preview-user-2",
      firstName: "Rahul",
      lastName: "Kapoor",
      profilePhoto: "http://127.0.0.1:5173/home/profile-2.png",
      verified: true,
    },
    lastMessageText: "Thank you for connecting!",
    lastMessageAt: now,
    unreadCount: 1,
  },
  {
    _id: "preview-chat-3",
    oppositeUser: {
      _id: "preview-user-3",
      firstName: "Yash",
      lastName: "Patil",
      profilePhoto: "http://127.0.0.1:5173/home/profile-3.png",
      verified: true,
    },
    lastMessageText: "Thank you for connecting!",
    lastMessageAt: now,
    unreadCount: 1,
  },
];

const messageState = {
  items: [
    { _id: "m1", senderId: "preview-user", text: "Hi! Nice to connect with you.", status: "READ", createdAt: new Date(Date.now() - 180000).toISOString() },
    { _id: "m2", senderId: "me", text: "Hello! Thank you for accepting my interest.", status: "READ", createdAt: new Date(Date.now() - 120000).toISOString() },
    { _id: "m3", senderId: "preview-user", text: "Thank you for connecting! Looking forward to getting to know you.", status: "READ", createdAt: new Date(Date.now() - 60000).toISOString() },
  ],
  pagination: { page: 1, totalPages: 1 },
  loading: false,
  loadingMore: false,
  error: "",
};

const ChatDesignPreview = () => {
  const [items, setItems] = useState(conversations);
  const selected = items[0];

  return (
    <main className="grid h-dvh min-h-[640px] min-w-0 overflow-hidden bg-white md:grid-cols-[527px_minmax(0,1fr)]">
      <div className="hidden min-h-0 md:block">
        <ConversationList conversations={items} selectedChatId="preview-chat" loading={false} loadingMore={false} error="" hasMore={false} onSelect={() => {}} onRetry={() => {}} onLoadMore={() => {}} onSearch={() => {}} />
      </div>
      <div className="min-h-0 min-w-0">
        <ChatWindow
        chatId="preview-chat"
        conversation={selected}
        messageState={messageState}
        currentUserId="me"
        typing={false}
        online
        socketStatus="connected"
        realtimeError=""
        onDismissRealtimeError={() => {}}
        onBack={() => {}}
        onLoadOlder={async () => {}}
        onSend={async () => {}}
        onTyping={() => {}}
        onStopTyping={() => {}}
        onReport={async (_chatId, payload) => {
          if (payload.blockUser) {
            setItems((current) => current.map((item) => item._id === "preview-chat" ? { ...item, isRestricted: true, blockedByMe: true } : item));
          }
        }}
        onUnblock={async () => setItems((current) => current.map((item) => item._id === "preview-chat" ? { ...item, isRestricted: false, blockedByMe: false } : item))}
        />
      </div>
    </main>
  );
};

export default ChatDesignPreview;
