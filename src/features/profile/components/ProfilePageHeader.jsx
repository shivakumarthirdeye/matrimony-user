import { ArrowLeft } from "lucide-react";

const ProfilePageHeader = ({ title, subtitle }) => {
  return (
    <div className="mb-8 flex items-start gap-5">
      <button
        type="button"
        onClick={() => window.history.back()}
        className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-200 text-black transition hover:bg-gray-300 cursor-pointer"
        aria-label="Go back"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>

      <div className="min-w-0">
        <h1 className="break-words text-3xl font-bold tracking-normal text-gray-950 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 break-words text-sm font-medium text-gray-700 sm:text-base">
          {subtitle}
        </p>
      </div>
    </div>
  );
};

export default ProfilePageHeader;
