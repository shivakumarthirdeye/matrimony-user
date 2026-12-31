const getExternalHref = (value) => {
  const url = String(value ?? "").trim();
  if (!url || url === "-") return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

const DetailBlock = ({ label, value, link = false, linkText, icon: Icon = null }) => {
  const href = link ? getExternalHref(value) : "";
  const hasValue =
    value !== null && value !== undefined && String(value).trim() !== "";
  const displayValue = link ? linkText || value : hasValue ? value : "-";

  return (
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-sm font-medium text-gray-600">
        {Icon ? (
          <Icon className="h-4 w-4 shrink-0 text-[#d9043d]" aria-hidden="true" />
        ) : null}
        <span>{label}</span>
      </p>
      {link ? (
        href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="mt-2 block break-words text-base font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          >
            {displayValue}
          </a>
        ) : (
          <p className="mt-2 break-words text-base font-semibold text-gray-400">{displayValue}</p>
        )
      ) : (
        <p className="mt-2 break-words text-base font-semibold text-gray-950">{displayValue}</p>
      )}
    </div>
  );
};

export default DetailBlock;
