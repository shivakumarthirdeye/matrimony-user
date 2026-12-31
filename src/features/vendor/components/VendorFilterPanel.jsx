import { Search } from "lucide-react";
import { DISTRICTS_BY_STATE } from "../../../onboarding/districtsByState";
import SearchableSelect from "./SearchableSelect";

const STATES = Object.keys(DISTRICTS_BY_STATE);

const VendorFilterPanel = ({
  filters,
  experienceOptions,
  onChange,
  onReset,
}) => {
  return (
    <section className="rounded-lg border border-gray-200 bg-gray-50 p-6 shadow-sm">
      <label className="block">
        <span className="text-sm font-medium text-gray-800">Search</span>
        <div className="mt-2 flex h-12 items-center rounded-md border border-gray-200 bg-white px-4">
          <input
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Search by vendor Name"
            className="h-full min-w-0 flex-1 bg-transparent text-sm font-semibold text-gray-900 outline-none placeholder:text-gray-500"
          />
          <button
            type="button"
            aria-label="Search"
            className="text-gray-900"
          >
            <Search className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>
      </label>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto] lg:items-end">
        {/* A new state clears the district, since districts belong to one state. */}
        <SearchableSelect
          label="State"
          value={filters.state}
          options={STATES}
          onChange={(state) => onChange({ state, city: "" })}
          placeholder="All States"
          searchPlaceholder="Search state..."
        />

        <SearchableSelect
          label="City / District"
          value={filters.city}
          options={DISTRICTS_BY_STATE[filters.state] || []}
          onChange={(city) => onChange({ city })}
          placeholder={filters.state ? "All Cities / Districts" : "Select a state first"}
          searchPlaceholder="Search city / district..."
          disabled={!filters.state}
        />

        <label className="block">
          <span className="text-sm font-medium text-gray-800">Experience</span>
          <select
            value={filters.experience}
            onChange={(event) => onChange({ experience: event.target.value })}
            className="mt-2 h-12 w-full rounded-md border border-gray-300 bg-white px-4 text-sm font-bold text-gray-900 outline-none"
          >
            <option value="">Any Experience</option>
            {experienceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onReset}
          className="h-12 cursor-pointer justify-self-start rounded-md border border-gray-300 bg-white px-8 text-sm font-bold text-gray-900 transition hover:bg-gray-50 lg:justify-self-end"
        >
          Reset Filters
        </button>
      </div>
    </section>
  );
};

export default VendorFilterPanel;
