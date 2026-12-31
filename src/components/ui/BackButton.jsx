import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { goBackOr } from "../../utils/navigation";

// Grey round back arrow for page headers (Search, Interest, Chat,
// Connection, View all pages) -- same look as the mobile app's back button.
const BackButton = ({ fallback = "/", className = "" }) => {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => goBackOr(navigate, fallback)}
      aria-label="Back"
      className={`grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-gray-100 text-gray-700 transition hover:bg-gray-200 sm:h-10 sm:w-10 ${className}`}
    >
      <ArrowLeft size={18} />
    </button>
  );
};

export default BackButton;
