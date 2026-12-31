import BlurValue from "./BlurValue";

// `icon` is either an image (the contact PNGs) or a lucide icon component.
// Both sit in the same pink circle the mobile app uses for its rows.
const ProfileField = ({ label, value, icon: Icon }) => {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      {Icon ? (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          {typeof Icon === "string" ? (
            <img src={Icon} alt="" className="h-3.5 w-3.5" />
          ) : (
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </span>
      ) : null}
      <div className="min-w-0">
        <p className="mb-1 text-sm text-gray-500">{label}</p>
        <p className="break-words text-sm font-semibold text-gray-900">
          <BlurValue value={value} />
        </p>
      </div>
    </div>
  );
};

export default ProfileField;
