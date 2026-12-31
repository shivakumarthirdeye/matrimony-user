import VendorIcon from "./VendorIcon";
import { ArrowRight } from "lucide-react";
const VendorCategoryCard = ({ category, active = false, onSelect }) => {
  const highlighted = active || category.featured;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(category)}
      className={`font-rounded flex h-64 cursor-pointer flex-col rounded-xl border p-6 text-left transition ${
        highlighted
          ? "border-[#ed0040] bg-[#ed0040] text-white shadow-sm"
          : "border-gray-200 bg-white text-gray-950 hover:border-[#ed0040]/40 hover:shadow-sm"
      }`}
    >
      <span
        className={`inline-flex h-14 w-14 items-center justify-center rounded-full ring-4 ${
          highlighted ? "bg-white text-[#ed0040] ring-white/25" : "bg-[#ed0040] text-white ring-[#ed0040]/15"
        }`}
      >
        <VendorIcon
  name={category.icon}
  active={highlighted}
  className="h-6 w-6"
/>
      </span>

      <h3 className="mt-4 break-words text-lg font-semibold">{category.title}</h3>
      <p className={`mt-2 break-words text-sm font-medium leading-6 ${highlighted ? "text-white" : "text-gray-500"}`}>
        {category.description}
      </p>

      <span className={`mt-auto flex items-center justify-end gap-2 self-end text-sm font-semibold ${highlighted ? "text-white" : "text-[#ed0040]"}`}>
        Explore <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
      </span>
    </button>
  );
};

export default VendorCategoryCard;
