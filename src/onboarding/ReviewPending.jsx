import OnboardingShell from "../components/onboarding/OnboardingShell";
import { useOnboardingText } from "../i18n/onboardingText";

const ReviewPending = ({ email, onBackHome }) => {
  const t = useOnboardingText();

  return (
    <OnboardingShell
      title={t("review.title")}
      highlight={t("review.highlight")}
      progress={100}
      showBack={false}
      hideActions
    >
      <div className="text-center">
        <p className="text-base font-bold text-black">
          {t("review.subtitle")}
        </p>

        <p className="mt-4 text-lg text-gray-800">
          You will receive a notification on your contact number and email address.
        </p>

        <img
          src="/review-profile.webp"
          alt="Profile under review"
          className="mx-auto mt-10 h-auto w-full max-w-72 object-contain"
        />

        <button
          type="button"
          onClick={onBackHome}
          className="mt-16 h-14 w-full max-w-xl cursor-pointer rounded-full bg-[#dc003d] text-lg font-semibold text-white transition hover:bg-[#bd0034]"
        >
          {t("review.goHome")}
        </button>
      </div>
    </OnboardingShell>
  );
};

export default ReviewPending;
