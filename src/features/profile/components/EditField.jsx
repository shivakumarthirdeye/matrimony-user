const EditField = ({ label, value, onChange, locked = false, type = "text" }) => {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-gray-700">
        {label} {locked && <span className="text-gray-400">(locked)</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={locked}
        className={`h-11 w-full rounded-lg border px-4 text-sm font-medium outline-none transition focus:border-[#d9043d] focus:ring-2 focus:ring-[#d9043d]/10 ${
          locked
            ? "border-gray-100 bg-gray-100 text-gray-400"
            : "border-gray-200 bg-white text-gray-900"
        }`}
      />
    </label>
  );
};

export default EditField;
