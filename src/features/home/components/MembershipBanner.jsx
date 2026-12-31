import bgPattern from "../../../assets/about/bg2.webp";

const MembershipBanner = ({ membership }) => {
  const remaining = Number(membership?.remaining || 0);
  const unlocksLabel =
    membership?.unlocksLabel ||
    (remaining > 0
      ? `${remaining} profile unlock${remaining === 1 ? "" : "s"} remaining`
      : " ");

  return (
    <section className="relative overflow-hidden rounded-lg bg-[#df003d] px-5 py-7 text-white sm:px-12">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 opacity-60 sm:h-56 sm:w-56"
        style={{
          backgroundImage: `url(${bgPattern})`,
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
        }}
      />

      <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xl font-semibold">Membership</p>
          <p className="mt-5 font-serif text-2xl font-bold">{membership?.plan || "Free Plan"}</p>
          <p className="mt-2 text-sm font-semibold text-white/80">
            {unlocksLabel}
          </p>
          {membership?.validUntilLabel ? (
            <p className="mt-1 text-xs font-semibold text-white/75">
              {membership.validUntilLabel}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => {
            window.location.href = "/membership";
          }}
          className="h-12 w-full cursor-pointer whitespace-nowrap rounded-xl bg-white px-4 text-lg font-bold text-[#d9043d] shadow-sm transition hover:bg-white/95 sm:w-auto sm:min-w-52 sm:px-18 sm:text-xl"
        >
          {membership?.cta || "Upgrade Now"}
        </button>
      </div>
    </section>
  );
};

export default MembershipBanner;
