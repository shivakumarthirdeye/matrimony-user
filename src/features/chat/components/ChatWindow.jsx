import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  LoaderCircle,
  MessageCircle,
  MoreVertical,
  Send,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  chatImageUrl,
  chatUserName,
  formatMessageDay,
} from "../chatFormat";
import { entityId } from "../chatState";
import MessageBubble from "./MessageBubble";
import ReportSuccessModal from "./ReportSuccessModal";
import ReportUserModal from "./ReportUserModal";
import { SkeletonBlock } from "../../../components/ui/Skeleton";

const EMPTY_MESSAGES = [];

const MessageSkeleton = () => (
  <div className="mx-auto max-w-4xl space-y-4">
    {Array.from({ length: 6 }).map((_, index) => (
      <div
        key={index}
        className={`flex ${index % 2 ? "justify-end" : "justify-start"}`}
      >
        <SkeletonBlock className={`${index % 2 ? "w-56" : "w-72"} h-14 max-w-[78%] rounded-lg`} />
      </div>
    ))}
  </div>
);

const ChatWindow = ({
  chatId,
  conversation,
  messageState,
  currentUserId,
  typing,
  online,
  socketStatus,
  realtimeError,
  onDismissRealtimeError,
  onBack,
  onLoadOlder,
  onSend,
  onTyping,
  onStopTyping,
  onReport,
  onUnblock,
}) => {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSuccessOpen, setReportSuccessOpen] = useState(false);
  const [unblocking, setUnblocking] = useState(false);
  const timelineRef = useRef(null);
  const textareaRef = useRef(null);
  const menuRef = useRef(null);
  const previousLastMessageRef = useRef("");
  const preserveScrollRef = useRef(null);
  const user = conversation?.oppositeUser;
  const messages = messageState.items || EMPTY_MESSAGES;
  const canSendMessage = conversation?.canSendMessage !== false;
  const unlockProfileId = conversation?.oppositeProfileId || user?.profileId;
  const hasOlder = typeof messageState.pagination.hasMore === "boolean"
    ? messageState.pagination.hasMore
    : messageState.pagination.page < messageState.pagination.totalPages;
  const lastMessageId = entityId(messages[messages.length - 1]);
  const showUpgradePrompt = /upgrade|chat-enabled plan|unlock/i.test(sendError);

  const messageRows = useMemo(() => {
    return messages.flatMap((message, index) => {
      const day = new Date(message.createdAt).toDateString();
      const rows = [];
      const previousDay = index > 0
        ? new Date(messages[index - 1].createdAt).toDateString()
        : "";
      if (day !== previousDay) {
        rows.push({ type: "day", key: `day-${day}`, label: formatMessageDay(message.createdAt) });
      }
      rows.push({ type: "message", key: entityId(message), message });
      return rows;
    });
  }, [messages]);

  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline || !lastMessageId) return;

    if (preserveScrollRef.current) {
      const previous = preserveScrollRef.current;
      timeline.scrollTop = timeline.scrollHeight - previous.scrollHeight + previous.scrollTop;
      preserveScrollRef.current = null;
      return;
    }

    if (previousLastMessageRef.current !== lastMessageId) {
      timeline.scrollTop = timeline.scrollHeight;
      previousLastMessageRef.current = lastMessageId;
    }
  }, [lastMessageId, messages.length]);

  useEffect(() => () => onStopTyping(chatId), [chatId, onStopTyping]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeMenu = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeMenu);
    return () => document.removeEventListener("pointerdown", closeMenu);
  }, [menuOpen]);

  const resizeTextarea = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 112)}px`;
  };

  const updateDraft = (event) => {
    const value = event.target.value;
    setDraft(value);
    resizeTextarea();
    if (value.trim()) onTyping(chatId);
    else onStopTyping(chatId);
  };

  const submit = async (event) => {
    event?.preventDefault();
    const text = draft.trim();
    if (
      !text ||
      sending ||
      !canSendMessage ||
      conversation?.isRestricted ||
      conversation?.isBlocked
    ) return;

    try {
      setSending(true);
      setSendError("");
      onStopTyping(chatId);
      await onSend(chatId, text);
      setDraft("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
      textareaRef.current?.focus();
    } catch (error) {
      setSendError(error.message || "Unable to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  const loadOlder = async () => {
    const timeline = timelineRef.current;
    if (timeline) {
      preserveScrollRef.current = {
        scrollHeight: timeline.scrollHeight,
        scrollTop: timeline.scrollTop,
      };
    }
    try {
      await onLoadOlder(chatId);
    } catch (error) {
      setSendError(error.message || "Unable to load earlier messages.");
    }
  };

  const submitReport = async (payload) => {
    await onReport(chatId, payload);
    setReportOpen(false);
    setReportSuccessOpen(true);
  };

  const unblock = async () => {
    try {
      setUnblocking(true);
      setSendError("");
      await onUnblock(chatId);
      setMenuOpen(false);
    } catch (error) {
      setSendError(error.message || "Unable to unblock this user.");
    } finally {
      setUnblocking(false);
    }
  };

  if (!chatId) {
    return (
      <section className="hidden h-full min-h-0 items-center justify-center bg-gray-50 md:flex">
        <div className="max-w-sm px-6 text-center">
          <MessageCircle className="mx-auto h-12 w-12 text-rose-200" aria-hidden="true" />
          <h2 className="mt-5 text-xl font-semibold text-gray-900">Select a conversation</h2>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            Choose a member from your messages to continue the conversation.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-[#f8f8f8]">
      <header className="flex h-[82px] shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-3 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 md:hidden"
          aria-label="Back to conversations"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <img
          src={chatImageUrl(user?.profilePhoto)}
          alt=""
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          {user?._id ? (
            <Link
              to={`/user/${user._id}`}
              className="flex items-center gap-2 truncate text-lg font-semibold text-gray-950 hover:text-[#d9043d]"
            >
              <span className="truncate">{chatUserName(user)}</span>
              {user?.verified ? <BadgeCheck className="h-4 w-4 shrink-0 fill-[#a90032] text-white" aria-label="Verified profile" /> : null}
            </Link>
          ) : (
            <p className="truncate text-sm font-semibold text-gray-950">Conversation</p>
          )}
          <p className="mt-0.5 truncate text-sm text-slate-500">
            {typing
              ? "Typing..."
              : [user?.age ? `${user.age} yrs` : "", user?.profession, online ? "Online" : ""]
                  .filter(Boolean)
                  .join(" • ") || (socketStatus === "connected" ? "Private conversation" : "Reconnecting...")}
          </p>
        </div>
        <div ref={menuRef} className="relative">
          <button type="button" onClick={() => setMenuOpen((current) => !current)} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-gray-100" aria-label="Conversation actions" aria-expanded={menuOpen}>
            <MoreVertical className="h-5 w-5" aria-hidden="true" />
          </button>
          {menuOpen ? (
            <div className="absolute right-0 top-11 z-30 w-52 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-xl">
              <button type="button" onClick={() => { setMenuOpen(false); setReportOpen(true); }} className="w-full cursor-pointer px-4 py-3 text-left text-sm font-medium text-gray-800 hover:bg-gray-50">Block &amp; Report User</button>
              {conversation?.blockedByMe ? <button type="button" onClick={unblock} disabled={unblocking} className="w-full cursor-pointer border-t border-gray-100 px-4 py-3 text-left text-sm font-medium text-[#d9043d] hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60">{unblocking ? "Unblocking..." : "Unblock User"}</button> : null}
            </div>
          ) : null}
        </div>
      </header>

      <div className="shrink-0 border-b border-blue-100 bg-[#eef5ff] px-5 py-3 text-center text-sm font-medium text-[#17409e]">
        Please keep conversations respectful and genuine
      </div>

      {realtimeError ? (
        <div className="flex items-center gap-2 border-b border-red-100 bg-red-50 px-4 py-2 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="min-w-0 flex-1">{realtimeError}</p>
          <button
            type="button"
            onClick={onDismissRealtimeError}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <div ref={timelineRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        {messageState.loading && !messages.length ? (
          <MessageSkeleton />
        ) : messageState.error && !messages.length ? (
          <div className="flex h-full items-center justify-center px-5 text-center text-sm font-medium text-red-600">
            {messageState.error}
          </div>
        ) : !messages.length ? (
          <div className="flex h-full items-center justify-center px-5 text-center">
            <div>
              <MessageCircle className="mx-auto h-10 w-10 text-gray-300" aria-hidden="true" />
              <p className="mt-4 text-sm font-semibold text-gray-700">Start the conversation</p>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-2.5">
            {hasOlder ? (
              <div className="pb-2 text-center">
                <button
                  type="button"
                  disabled={messageState.loadingMore}
                  onClick={loadOlder}
                  className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#d9043d] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {messageState.loadingMore ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null}
                  {messageState.loadingMore ? "Loading..." : "Load earlier messages"}
                </button>
              </div>
            ) : null}
            {messageRows.map((row) =>
              row.type === "day" ? (
                <div key={row.key} className="py-2 text-center">
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-gray-500 shadow-sm">
                    {row.label}
                  </span>
                </div>
              ) : (
                <MessageBubble
                  key={row.key}
                  message={row.message}
                  own={entityId(row.message.senderId) === currentUserId}
                />
              ),
            )}
            {typing ? (
              <div className="flex justify-start">
                <div className="flex h-9 items-center gap-1 rounded-lg rounded-bl-sm border border-gray-200 bg-white px-3" aria-label="User is typing">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:240ms]" />
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-gray-200 bg-white px-3 py-3 sm:px-5">
        {conversation?.isRestricted || conversation?.isBlocked ? (
          <p className="rounded-md bg-gray-100 px-4 py-3 text-center text-sm font-medium text-gray-600">
            {conversation?.blockedByMe
              ? "You blocked this user. Unblock them from the conversation menu to continue."
              : "This conversation has been blocked."}
          </p>
        ) : !canSendMessage ? (
          <div className="mx-auto flex max-w-4xl flex-col gap-3 rounded-md bg-rose-50 px-4 py-3 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium">
              {conversation?.sendRestrictionReason || "View this profile's contact to unlock chat."}
            </p>
            {unlockProfileId ? (
              <Link
                to={`/user/${unlockProfileId}`}
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-[#d9043d] px-4 text-sm font-bold text-white hover:bg-[#bd0335]"
              >
                View Contact
              </Link>
            ) : null}
          </div>
        ) : (
          <form onSubmit={submit} className="mx-auto flex max-w-4xl items-end gap-2">
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={updateDraft}
              onKeyDown={handleKeyDown}
              onBlur={() => onStopTyping(chatId)}
              maxLength={2000}
              rows={1}
              placeholder="Type your message..."
              aria-label="Message"
              className="min-h-11 max-h-28 min-w-0 flex-1 resize-none rounded-md border border-gray-300 px-3.5 py-2.5 text-sm leading-5 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md bg-[#d9043d] text-white transition hover:bg-[#bd0335] disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              {sending ? (
                <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </form>
        )}
        {sendError ? (
          <p className={`mx-auto mt-2 max-w-4xl text-xs font-medium ${showUpgradePrompt ? "text-blue-700" : "text-red-600"}`}>
            {sendError}
            {showUpgradePrompt ? (
              <Link to="/membership" className="ml-1 font-semibold text-[#d9043d] hover:underline">
                View plans
              </Link>
            ) : null}
          </p>
        ) : null}
      </div>
      <ReportUserModal open={reportOpen} user={user} onClose={() => setReportOpen(false)} onSubmit={submitReport} />
      <ReportSuccessModal open={reportSuccessOpen} onClose={() => setReportSuccessOpen(false)} />
    </section>
  );
};

export default ChatWindow;
