import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ConversationList from "../components/ConversationList";
import ChatWindow from "../components/ChatWindow";
import { useChat } from "../chatContext";

const ChatPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [startError, setStartError] = useState("");
  const startingReceiverRef = useRef("");
  const chatIdFromUrl = searchParams.get("chatId") || "";
  const receiverIdFromUrl = searchParams.get("profileId") || "";
  const {
    currentUserId,
    conversations,
    conversationPagination,
    conversationsLoading,
    conversationsLoadingMore,
    conversationsError,
    selectedChatId,
    selectedConversation,
    selectedMessages,
    typingUserId,
    socketStatus,
    realtimeError,
    isUserOnline,
    loadConversations,
    loadMoreConversations,
    loadOlderMessages,
    selectChat,
    openConversation,
    sendMessage,
    reportUser,
    unblockUser,
    notifyTyping,
    stopTyping,
    clearRealtimeError,
  } = useChat();

  useEffect(() => {
    if (!chatIdFromUrl) {
      if (!receiverIdFromUrl) selectChat("");
      return;
    }
    selectChat(chatIdFromUrl);
  }, [chatIdFromUrl, receiverIdFromUrl, selectChat]);

  useEffect(() => {
    if (!receiverIdFromUrl || chatIdFromUrl) return;
    if (startingReceiverRef.current === receiverIdFromUrl) return;
    startingReceiverRef.current = receiverIdFromUrl;
    setStartError("");

    openConversation(receiverIdFromUrl)
      .then(({ chatId }) => {
        setSearchParams({ chatId }, { replace: true });
      })
      .catch((error) => {
        setStartError(error.message || "Unable to start this conversation.");
        startingReceiverRef.current = "";
      });
  }, [chatIdFromUrl, openConversation, receiverIdFromUrl, setSearchParams]);

  const chooseConversation = (chatId) => {
    selectChat(chatId);
    setSearchParams({ chatId });
  };

  const closeConversation = () => {
    stopTyping(selectedChatId);
    selectChat("");
    setSearchParams({});
  };

  const searchConversations = useCallback((search) => {
    loadConversations({ search }).catch(() => {});
  }, [loadConversations]);

  const hasMoreConversations =
    conversationPagination.page < conversationPagination.totalPages;
  const oppositeUserId = selectedConversation?.oppositeUser?._id;
  const showUpgradePrompt = /upgrade|chat-enabled plan/i.test(startError);

  return (
    <div className="flex h-[calc(100dvh-82px)] min-h-0 min-w-0 flex-col overflow-hidden bg-white sm:min-h-[520px]">
      {startError ? (
        <div className={`${showUpgradePrompt ? "border-blue-100 bg-blue-50 text-blue-800" : "border-red-100 bg-red-50 text-red-600"} border-b px-4 py-3 text-center text-sm font-medium`}>
          {startError}
          {showUpgradePrompt ? (
            <Link to="/membership" className="ml-2 inline-flex font-semibold text-[#d9043d] hover:underline">
              View plans
            </Link>
          ) : null}
        </div>
      ) : null}
      <div className="grid min-h-0 flex-1 md:grid-cols-[400px_minmax(0,1fr)] xl:grid-cols-[527px_minmax(0,1fr)]">
        <div className={`${selectedChatId ? "hidden md:block" : "block"} min-h-0 min-w-0`}>
          <ConversationList
            conversations={conversations}
            selectedChatId={selectedChatId}
            loading={conversationsLoading}
            loadingMore={conversationsLoadingMore}
            error={conversationsError}
            hasMore={hasMoreConversations}
            onSelect={chooseConversation}
            onRetry={() => loadConversations().catch(() => {})}
            onLoadMore={() => loadMoreConversations().catch(() => {})}
            onSearch={searchConversations}
          />
        </div>
        <div className={`${selectedChatId ? "block" : "hidden md:block"} min-h-0 min-w-0`}>
          <ChatWindow
            key={selectedChatId || "empty-chat"}
            chatId={selectedChatId}
            conversation={selectedConversation}
            messageState={selectedMessages}
            currentUserId={currentUserId}
            typing={Boolean(typingUserId)}
            online={isUserOnline(oppositeUserId)}
            socketStatus={socketStatus}
            realtimeError={realtimeError}
            onDismissRealtimeError={clearRealtimeError}
            onBack={closeConversation}
            onLoadOlder={loadOlderMessages}
            onSend={sendMessage}
            onTyping={notifyTyping}
            onStopTyping={stopTyping}
            onReport={reportUser}
            onUnblock={unblockUser}
          />
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
