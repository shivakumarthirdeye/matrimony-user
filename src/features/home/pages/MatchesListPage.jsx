import { useEffect, useState } from "react";

import Container from "../../../components/layout/Container";
import Pagination from "../../../components/ui/Pagination";
import { ProfileGridSkeleton } from "../../../components/ui/Skeleton";
import ProfileCard from "../components/ProfileCard";
import AccessRequiredModal from "../../connections/AccessRequiredModal";
import { searchProfiles } from "../homeService";
import BackButton from "../../../components/ui/BackButton";

const PAGE_SIZE = 12;

// "View all" pages for Home's Premium Matches / New Matches sections (same
// lists as the mobile app). Both use the strict preference match; premiumOnly
// splits it into profiles with an active plan (premium) and without (new).
const VARIANTS = {
  premium: {
    highlight: "Premium",
    title: "Matches",
    subtitle: "Members with an active plan who match your preferences",
    premiumOnly: true,
  },
  new: {
    highlight: "New",
    title: "Matches",
    subtitle: "Newly joined members who match your preferences",
    premiumOnly: false,
  },
};

const MatchesListPage = ({ variant }) => {
  const config = VARIANTS[variant] || VARIANTS.new;

  const [profiles, setProfiles] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accessRequired, setAccessRequired] = useState(null);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await searchProfiles({
          page,
          limit: PAGE_SIZE,
          strictMatch: true,
          premiumOnly: config.premiumOnly,
        });
        if (ignore) return;
        setProfiles(result?.profiles || []);
        setTotalPages(Number(result?.pagination?.totalPages) || 0);
        setTotal(Number(result?.pagination?.total) || 0);
      } catch (err) {
        if (ignore) return;
        setProfiles([]);
        setError(err?.message || "Unable to load matches.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [page, config.premiumOnly]);

  const changePage = (nextPage) => {
    setPage(Math.max(Number(nextPage) || 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="bg-white">
      <Container className="py-4 sm:py-10">
        <div className="flex items-start gap-3 sm:gap-4">
          <BackButton className="mt-1" />

          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-normal text-gray-900 sm:text-4xl">
              <span className="font-serif font-bold text-[#d9043d]">{config.highlight}</span>{" "}
              <span className="font-normal">{config.title}</span>
            </h1>
            <p className="mt-1 text-sm font-medium text-gray-400 sm:mt-2 sm:text-lg">
              {config.subtitle}
            </p>
            {!loading && !error ? (
              <p className="mt-1 text-xs font-semibold text-gray-500 sm:text-sm">
                {total} profile{total === 1 ? "" : "s"} found
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-6 sm:mt-8">
          {error ? (
            <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {error}
            </div>
          ) : loading ? (
            <ProfileGridSkeleton count={8} />
          ) : profiles.length ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-3 lg:grid-cols-3 xl:grid-cols-4">
                {profiles.map((profile) => (
                  <ProfileCard
                    key={profile.id || profile.profileId || profile.userId}
                    profile={profile}
                    onAccessRequired={setAccessRequired}
                  />
                ))}
              </div>

              <div className="mt-6 sm:mt-8">
                <Pagination page={page} totalPages={totalPages} onPageChange={changePage} />
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-gray-100 bg-gray-50 py-12 text-center text-sm font-semibold text-gray-500 sm:py-16">
              No matches found right now.
            </div>
          )}
        </div>
      </Container>

      <AccessRequiredModal state={accessRequired} onClose={() => setAccessRequired(null)} />
    </div>
  );
};

export default MatchesListPage;
