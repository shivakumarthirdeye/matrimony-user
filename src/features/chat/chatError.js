export const friendlyChatErrorMessage = (message = "") => {
  if (/active connection or chat-enabled membership is required/i.test(message)) {
    return "Chat is available after you connect with this member or upgrade to a chat-enabled plan.";
  }

  if (/unlock this profile to send messages/i.test(message)) {
    return "Unlock this profile to send messages.";
  }

  if (/purchase membership|unlock this profile/i.test(message)) {
    return "Please upgrade your plan or unlock this profile to continue.";
  }

  return message || "Unable to complete chat action.";
};
