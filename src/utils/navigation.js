// Back button for "View all" style pages: returns to wherever the user came
// from (e.g. Home), or to `fallback` when the page was opened directly (a
// fresh tab / pasted link has no in-app history to go back to).
export const goBackOr = (navigate, fallback) => {
  if (window.history.state?.idx > 0) navigate(-1);
  else navigate(fallback);
};
