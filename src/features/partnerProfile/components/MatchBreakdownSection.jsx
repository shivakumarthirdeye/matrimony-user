import { ArrowLeftRight, Check, X } from "lucide-react";
import { API_ORIGIN } from "../../../lib/axiosInstance";

const mediaUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_ORIGIN}/${url.replace(/\\/g, "/")}`;
};

// Mirrors the mobile app's "You & {name}" card -- same red-gradient header
// with the two avatars + swap icon, then a per-field matched/unmatched
// breakdown, just reimplemented for web.
const MatchBreakdownSection = ({ myPhoto, theirPhoto, theirName, fields, matchedCount, totalCount }) => {
  const hasAnyPreference = (fields || []).some((field) => field.hasPreference);
  if (!hasAnyPreference) return null;

  return (
    <section className="mt-10 overflow-hidden rounded-2xl border border-gray-100 shadow-sm">
      <div
        className="flex flex-col items-center gap-4 px-6 py-7"
        style={{ background: "linear-gradient(135deg, #FF0004, #E7000B, #E60076)" }}
      >
        <h2 className="text-lg font-bold text-white">You &amp; {theirName || "Them"}</h2>
        <div className="flex items-center gap-3.5">
          <span className="h-16 w-16 overflow-hidden rounded-full border-[2.5px] border-white bg-white/30">
            {myPhoto ? (
              <img src={mediaUrl(myPhoto)} alt="You" className="h-full w-full object-cover" />
            ) : null}
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-rose-600">
            <ArrowLeftRight className="h-4.5 w-4.5" />
          </span>
          <span className="h-16 w-16 overflow-hidden rounded-full border-[2.5px] border-white bg-white/30">
            {theirPhoto ? (
              <img src={mediaUrl(theirPhoto)} alt={theirName} className="h-full w-full object-cover" />
            ) : null}
          </span>
        </div>
      </div>

      <div className="bg-white px-5 py-5 sm:px-6">
        <p className="mb-3.5 text-base font-bold text-gray-900">
          You Match {matchedCount}/{totalCount}
        </p>

        {/* Client decision: list all 10 points, a green tick for the ones that
            match and a red cross for the rest, so the user can see which
            points don't line up. A point with no value/preference to compare
            counts as not matching, same as in the total above. */}
        <div className="divide-y divide-gray-100">
          {fields.map((field) => {
            const matched = field.matched === true;
            return (
              <div key={field.key} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500">{field.label}</p>
                  <p className="mt-0.5 break-words text-sm font-semibold text-gray-900">{field.value}</p>
                </div>
                <span
                  className={`flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full ${
                    matched ? "bg-green-50" : "bg-red-50"
                  }`}
                  aria-label={matched ? "Matches" : "Doesn't match"}
                >
                  {matched ? (
                    <Check className="h-4 w-4 text-green-700" strokeWidth={3} />
                  ) : (
                    <X className="h-4 w-4 text-red-600" strokeWidth={3} />
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MatchBreakdownSection;
