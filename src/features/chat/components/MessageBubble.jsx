import { Check, CheckCheck } from "lucide-react";
import { formatMessageTime } from "../chatFormat";

const MessageStatus = ({ status }) => {
  if (status === "READ") {
    return <CheckCheck className="h-3.5 w-3.5 text-sky-500" aria-label="Read" />;
  }
  if (status === "DELIVERED") {
    return <CheckCheck className="h-3.5 w-3.5 text-gray-400" aria-label="Delivered" />;
  }
  return <Check className="h-3.5 w-3.5 text-gray-400" aria-label="Sent" />;
};

const MessageBubble = ({ message, own }) => (
  <div className={`flex ${own ? "justify-end" : "justify-start"}`}>
    <div className={`flex max-w-[82%] flex-col sm:max-w-[70%] ${own ? "items-end" : "items-start"}`}>
      <div className={`rounded-2xl px-5 py-3 ${own ? "rounded-br-sm bg-red-600 text-white" : "rounded-bl-sm bg-gray-100 text-gray-900"}`}>
        <p className="whitespace-pre-wrap break-words text-sm leading-5">
          {message.isDeletedForEveryone ? "This message was deleted" : message.text}
        </p>
      </div>
      <div className="mt-1 flex items-center justify-end gap-1 text-gray-400">
        <time className="text-[10px]">{formatMessageTime(message.createdAt)}</time>
        {own ? <MessageStatus status={message.status} /> : null}
      </div>
    </div>
  </div>
);

export default MessageBubble;
