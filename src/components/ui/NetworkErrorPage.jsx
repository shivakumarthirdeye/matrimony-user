import { WifiOff } from "lucide-react";

const RED_LOGO_URL = "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/red_logo.webp";

// Shown in place of a blank/broken screen whenever a page fails to load its
// data because of a network problem (backend unreachable, no internet,
// timeout) -- not for normal API errors (wrong password, validation, etc.),
// which should keep showing their own inline messages as before.
const NetworkErrorPage = ({
  title = "Unable to Connect",
  message = "We couldn't reach the server. Please check your internet connection and try again.",
  onRetry,
}) => (
  <main className="flex min-h-screen items-center justify-center bg-white px-5">
    <div className="flex max-w-sm flex-col items-center gap-5 text-center">
      <div className="relative flex h-20 w-40 items-center justify-center rounded-full bg-rose-50 shadow-sm ring-1 ring-rose-100">
        <img
          src={RED_LOGO_URL}
          alt="Shubha Kalyana"
          className="h-auto w-32 object-contain"
        />
        <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#d9043d] shadow-sm ring-1 ring-rose-100">
          <WifiOff className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <div className="space-y-2">
        <h1 className="text-xl font-bold text-gray-950">{title}</h1>
        <p className="text-sm leading-6 text-gray-600">{message}</p>
      </div>

      <button
        type="button"
        onClick={onRetry || (() => window.location.reload())}
        className="cursor-pointer rounded-full bg-[#d9043d] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#bd0035]"
      >
        Try Again
      </button>
    </div>
  </main>
);

export default NetworkErrorPage;
