const SectionHeader = ({
  highlight,
  title,
  subtitle,
  actionHref = "#",
  actionLabel = "View all",
}) => {
  return (
<div className="mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold tracking-normal text-gray-900 sm:text-4xl">
          <span className="font-serif font-bold text-[#d9043d]">{highlight}</span>{" "}
          <span className="font-normal">{title}</span>
        </h2>
        <p className="mt-2 text-sm font-medium text-gray-400 sm:text-lg">{subtitle}</p>
      </div>

<a
  href={actionHref}
  className="shrink-0 self-end text-sm font-semibold text-[#d9043d] sm:self-auto sm:text-base"
>
  {actionLabel}
</a>
    </div>
  );
};

export default SectionHeader;
