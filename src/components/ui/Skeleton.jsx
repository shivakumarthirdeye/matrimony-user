const shimmer = "relative overflow-hidden bg-gray-100 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/75 before:to-transparent";
const RED_LOGO_URL = "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/red_logo.webp";

export const SkeletonBlock = ({ className = "" }) => (
  <div className={`${shimmer} rounded-md ${className}`} aria-hidden="true" />
);

export const LogoLoading = () => (
  <main className="flex min-h-screen items-center justify-center bg-white px-5">
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex h-20 w-40 items-center justify-center rounded-full bg-rose-50 shadow-sm ring-1 ring-rose-100">
        <img
          src={RED_LOGO_URL}
          alt="Shubha Kalyana"
          className="h-auto w-32 object-contain"
        />
        <span className="absolute inset-0 animate-ping rounded-full bg-rose-200/40" />
      </div>
      <div className="w-56 space-y-3">
        <SkeletonBlock className="mx-auto h-3 w-40 rounded-full" />
        <SkeletonBlock className="mx-auto h-2.5 w-28 rounded-full" />
      </div>
    </div>
  </main>
);

export const ProfileGridSkeleton = ({ count = 6 }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: count }).map((_, index) => (
      <article key={index} className="mx-auto w-full max-w-[16rem] rounded-lg border border-gray-100 bg-white p-3 shadow-sm">
        <SkeletonBlock className="aspect-[5/6] w-full" />
        <div className="mt-4 space-y-3">
          <SkeletonBlock className="h-4 w-2/3" />
          <SkeletonBlock className="h-3 w-full" />
          <SkeletonBlock className="h-3 w-4/5" />
        </div>
        <div className="mt-5 flex gap-3">
          <SkeletonBlock className="h-10 flex-1" />
          <SkeletonBlock className="h-10 w-24" />
        </div>
      </article>
    ))}
  </div>
);

export const ListSkeleton = ({ count = 4 }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, index) => (
      <article key={index} className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-4">
        <SkeletonBlock className="h-16 w-16 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-3">
          <SkeletonBlock className="h-4 w-1/2" />
          <SkeletonBlock className="h-3 w-3/4" />
        </div>
        <SkeletonBlock className="hidden h-10 w-28 sm:block" />
      </article>
    ))}
  </div>
);

export const CardGridSkeleton = ({ count = 4, className = "md:grid-cols-2" }) => (
  <div className={`grid gap-6 ${className}`}>
    {Array.from({ length: count }).map((_, index) => (
      <article key={index} className="rounded-lg border border-gray-100 bg-white p-5 shadow-sm">
        <SkeletonBlock className="h-5 w-1/2" />
        <SkeletonBlock className="mt-4 h-3 w-full" />
        <SkeletonBlock className="mt-2 h-3 w-4/5" />
        <SkeletonBlock className="mt-6 h-11 w-full" />
      </article>
    ))}
  </div>
);

export const BillingSkeleton = () => (
  <div className="space-y-6">
    <SkeletonBlock className="h-6 w-52" />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <SkeletonBlock key={index} className="h-24" />
      ))}
    </div>
    <ListSkeleton count={3} />
  </div>
);
