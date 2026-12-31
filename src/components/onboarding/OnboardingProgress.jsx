const OnboardingProgress = ({ value = 0 }) => {
  const progress = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pt-5 sm:pt-7">
      <div className="h-1.5 overflow-hidden rounded-full border border-gray-200 bg-gray-50">
        <div
          className="h-full rounded-full bg-[#dc003d] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div
        className="mt-1.5 text-xs font-semibold text-gray-900 sm:text-sm"
        style={{ marginLeft: `min(calc(${progress}% - 18px), calc(100% - 42px))` }}
      >
        {progress}%
      </div>
    </div>
  );
};

export default OnboardingProgress;
