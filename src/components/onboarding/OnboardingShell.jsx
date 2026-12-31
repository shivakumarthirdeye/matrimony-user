import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button";
import { useOnboardingText } from "../../i18n/onboardingText";
import ShubhakalyanaBG from "../../assets/images/ShubhakalyanaBG.webp";

const DESIGN_IMAGE = ShubhakalyanaBG;
// Longer tail and a heavier stroke than lucide's ArrowLeft, to match the Figma.
const BackArrow = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M21.5 12H3" />
    <path d="M10 5 3 12l7 7" />
  </svg>
);

const OnboardingShell = ({
  title,
  highlight,
  progress,
  children,
  onBack,
  onNext,
  onClose,
  nextText,
  backText,
  secondaryText,
  onSecondary,
  loading = false,
  hideActions = false,
  hideSecondary = false,
  showBack = true,
  contentClassName = "max-w-2xl",
  errors = {},
}) => {
  const t = useOnboardingText();

  // Same defaults as before, just translated. `undefined` means "not passed",
  // while an explicit empty value still falls through to the back label.
  const nextLabel = nextText === undefined ? t("common.next") : nextText;
  const backLabel = backText === undefined ? t("common.back") : backText;
  const secondaryLabel =
    secondaryText === undefined ? t("common.skip") : secondaryText;

  const [confirmClose, setConfirmClose] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    const firstErrorKey = Object.keys(errors).find((key) => errors[key]);
    if (!firstErrorKey || !contentRef.current) return;

    const target = contentRef.current.querySelector(`[name="${firstErrorKey}"]`);

    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.focus?.({ preventScroll: true });
    } else {
      contentRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [errors]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
      <div className="pointer-events-none fixed left-[-60px] top-1/2 z-0 hidden h-[440px] w-[300px] -translate-y-1/2 opacity-10 md:block">
        <img src={DESIGN_IMAGE} alt="" className="h-full w-full object-contain" draggable={false} />
      </div>
      <div className="pointer-events-none fixed right-[-60px] top-1/2 z-0 hidden h-[440px] w-[300px] -translate-y-1/2 scale-x-[-1] opacity-10 md:block">
        <img src={DESIGN_IMAGE} alt="" className="h-full w-full object-contain" draggable={false} />
      </div>

      <div className="relative flex h-[90vh] max-h-[820px] min-h-[620px] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white text-gray-950 shadow-2xl">
        {/* Progress bar */}
        <div className="shrink-0 px-6 pt-8 md:px-10">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#f3d9de]">
            <div
              className="h-full rounded-full bg-[#dc003d] transition-all duration-300 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
          <div className="relative mt-1 h-4 w-full">
            <span
              className="absolute -translate-x-1/2 text-xs font-medium text-gray-500 transition-all duration-300 ease-out"
              style={{ left: `${Math.min(97, Math.max(3, progress))}%` }}
            >
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* Header */}
        <div className="relative shrink-0 px-8 pb-6 pt-10 md:px-16 md:pb-10">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              className="absolute left-5 top-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-800 transition hover:bg-gray-200 md:left-7"
              aria-label="Go back"
            >
              <BackArrow className="h-[22px] w-[22px]" />
            </button>
          )}

          <button
            type="button"
            onClick={() => (onClose ? setConfirmClose(true) : null)}
            className="absolute right-5 top-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 md:right-7"
            aria-label="Close"
          >
            <span aria-hidden="true" className="text-xl leading-none">&times;</span>
          </button>

          {/* On phones the back/close buttons sit at the same height as the
              title, so the title drops below them instead of running underneath.
              From md up the header padding already clears the buttons. */}
          <h1 className="mt-12 text-center text-2xl font-light leading-tight md:mt-0 md:text-[30px]">
            {title}{" "}
            {highlight && (
              <span className="font-serif font-semibold text-[#dc003d]">
                {highlight}
              </span>
            )}
          </h1>
        </div>

        {/* Scrollable content */}
        <div
          ref={contentRef}
          className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-5 md:px-16 md:py-8"
        >
          <div className={`mx-auto w-full ${contentClassName}`}>{children}</div>
        </div>

        {/* Footer */}
        {!hideActions && (
          <div className="shrink-0 border-t border-gray-100 bg-white px-5 py-8 md:px-16">
            <div className={`mx-auto grid w-full max-w-xl gap-3 ${hideSecondary ? "grid-cols-1" : "grid-cols-1 min-[360px]:grid-cols-2 min-[360px]:gap-4 sm:gap-10"}`}>
              {!hideSecondary && (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={onSecondary || onBack}
                  disabled={loading}
                  className="rounded-full border-[#dc003d] text-base font-semibold text-gray-900"
                >
                  {secondaryLabel || backLabel}
                </Button>
              )}

              <Button
                size="lg"
                onClick={onNext}
                loading={loading}
                className="rounded-full bg-[#dc003d] text-base font-semibold hover:bg-[#bd0034]"
              >
                {nextLabel}
              </Button>
            </div>
          </div>
        )}
      </div>

      {confirmClose && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
            <h3 className="text-lg font-semibold text-black">Close for now?</h3>
            <p className="mt-2 text-sm text-gray-600">
              You can continue completing your profile later.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmClose(false)}
                className="h-11 flex-1 cursor-pointer rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                No, continue
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmClose(false);
                  onClose?.();
                }}
                className="h-11 flex-1 cursor-pointer rounded-lg bg-[#dc003d] text-sm font-semibold text-white transition hover:bg-[#bd0034]"
              >
                Yes, close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingShell;