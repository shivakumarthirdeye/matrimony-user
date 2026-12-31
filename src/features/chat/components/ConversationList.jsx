import { BadgeCheck, LoaderCircle, MessageCircle, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  chatImageUrl,
  chatUserName,
  formatConversationTime,
} from "../chatFormat";
import { entityId } from "../chatState";
import { SkeletonBlock } from "../../../components/ui/Skeleton";
import BackButton from "../../../components/ui/BackButton";

const ConversationSkeleton = () => (
  <div className="space-y-1 px-4 py-3 sm:px-5">
    {Array.from({ length: 5 }).map((_, index) => (
      <div key={index} className="flex items-center gap-3 rounded-lg py-2">
        <SkeletonBlock className="h-12 w-12 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-2/3" />
          <SkeletonBlock className="h-3 w-full" />
        </div>
      </div>
    ))}
  </div>
);

const ConversationList = ({
  conversations,
  selectedChatId,
  loading,
  loadingMore,
  error,
  hasMore,
  onSelect,
  onRetry,
  onLoadMore,
  onSearch,
}) => {
  const [search, setSearch] = useState("");
  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return conversations;
    return conversations.filter((conversation) => {
      const user = conversation.oppositeUser;
      return [chatUserName(user), user?.profileCode, conversation.lastMessageText]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [conversations, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => onSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [onSearch, search]);

  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-gray-200 bg-white">
      <div className="border-b border-gray-200 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <BackButton />
          <h1 className="text-2xl font-semibold text-gray-950">Messages</h1>
        </div>

        <label className="mt-4 flex h-10 items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 focus-within:border-rose-300 focus-within:bg-white">
          <Search className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
          <span className="sr-only">Search conversations</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name"
            className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {error && !conversations.length ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 cursor-pointer text-sm font-semibold text-[#d9043d]"
            >
              Try again
            </button>
          </div>
        ) : loading && !conversations.length ? (
          <ConversationSkeleton />
        ) : !filteredConversations.length ? (
          <div className="px-6 py-16 text-center">
            <MessageCircle className="mx-auto h-9 w-9 text-gray-300" aria-hidden="true" />
            <p className="mt-4 text-sm font-semibold text-gray-700">
              {search ? "No conversations match your search" : "No conversations yet"}
            </p>
            {!search ? (
              <p className="mt-2 text-xs leading-5 text-gray-500">
                Start a chat from a connected member&apos;s profile.
              </p>
            ) : null}
          </div>
        ) : (
          <div>
            {filteredConversations.map((conversation) => {
              const chatId = entityId(conversation);
              const user = conversation.oppositeUser;
              const active = selectedChatId === chatId;
              return (
                <button
                  type="button"
                  key={chatId}
                  onClick={() => onSelect(chatId)}
                  className={`flex w-full cursor-pointer items-center gap-3 border-b border-gray-100 px-4 py-4 text-left transition sm:px-5 ${
                    active ? "bg-rose-50" : "hover:bg-gray-50"
                  }`}
                >
                  <img
                    src={chatImageUrl(user?.profilePhoto)}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="flex min-w-0 items-center gap-2 truncate text-base font-semibold text-gray-950">
                        <span className="truncate">{chatUserName(user)}</span>
                        {user?.verified ? <BadgeCheck className="h-4 w-4 shrink-0 fill-[#a90032] text-white" aria-label="Verified profile" /> : null}
                      </p>
                      <time className="shrink-0 text-[11px] text-gray-400">
                        {formatConversationTime(conversation.lastMessageAt)}
                      </time>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-3">
                      <p className="truncate text-xs text-gray-500">
                        {conversation.lastMessageText || "Conversation started"}
                      </p>
                      {conversation.unreadCount > 0 ? (
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" aria-label={`${conversation.unreadCount} unread messages`}>
                        </span>
                      ) : null}
                    </div>
                  </div>
                </button>
              );
            })}

            {hasMore && !search ? (
              <button
                type="button"
                disabled={loadingMore}
                onClick={onLoadMore}
                className="flex w-full cursor-pointer items-center justify-center gap-2 px-4 py-4 text-xs font-semibold text-[#d9043d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingMore ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </aside>
  );
};

export default ConversationList;
