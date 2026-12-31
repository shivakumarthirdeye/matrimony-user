import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Container from "../../../components/layout/Container";
import VendorCategoryCard from "../components/VendorCategoryCard";
import VendorFilterPanel from "../components/VendorFilterPanel";
import VendorServiceCard from "../components/VendorServiceCard";
import {
  buildVendorCategories,
  fallbackVendorCategories,
  getPublicVendors,
} from "../vendorService";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { CardGridSkeleton } from "../../../components/ui/Skeleton";

const experienceOptions = [
  { label: "1+ Years", value: "1" },
  { label: "3+ Years", value: "3" },
  { label: "5+ Years", value: "5" },
  { label: "8+ Years", value: "8" },
];

const VendorServices = () => {
  const [vendors, setVendors] = useState([]);
  const [categories, setCategories] = useState(fallbackVendorCategories);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
const activeCategory = searchParams.get("type") || "";
  const [filters, setFilters] = useState({
    search: "",
    state: "",
    city: "",
    experience: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    const timer = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError("");
        const result = await getPublicVendors({
          search: filters.search,
          state: filters.state,
          city: filters.city,
          serviceCategory: activeCategory,
        });

        if (!ignore) {
          setVendors(result);
          setCategories(buildVendorCategories(result));
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Unable to load vendor services.");
          setVendors([]);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 250);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [activeCategory, filters.city, filters.search, filters.state]);

  const filteredVendors = useMemo(() => {
    const minimumExperience = Number(filters.experience || 0);
    if (!minimumExperience) return vendors;
    return vendors.filter((vendor) => vendor.experience >= minimumExperience);
  }, [filters.experience, vendors]);

  // No category chosen ("View all" from Home): every vendor is listed, so
  // the title says so and no category card is highlighted.
  const pageTitle =
    categories.find((category) => category.title === activeCategory)?.title ||
    activeCategory ||
    "All Vendors";

  const updateFilters = (nextFilters) => {
    setFilters((prev) => ({ ...prev, ...nextFilters }));
  };

  // Clears search / state / city / experience but stays in the chosen
  // category, so the list goes back to all vendors of that category.
  const resetFilters = () => {
    setFilters({ search: "", state: "", city: "", experience: "" });
  };

  return (
    <div className="bg-white">
      <Container className="py-8 sm:py-12">
        <header>
         <button
  type="button"
  onClick={() => navigate(-1)}
  aria-label="Go back"
  className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition hover:bg-gray-200 cursor-pointer"
>
  <ArrowLeft className="h-5 w-5" />
</button>
          <div className="mt-4 sm:ml-14 sm:-mt-8">
            <h1 className="text-3xl font-bold tracking-normal text-gray-950">
              Vendor Services
            </h1>
            <p className="mt-3 text-base font-medium text-gray-600">
              Explore verified <strong className="font-bold text-gray-950">photographers</strong>,{" "}
              <strong className="font-bold text-gray-950">caterers</strong>,{" "}
              <strong className="font-bold text-gray-950">beauticians</strong>, and{" "}
              <strong className="font-bold text-gray-950">wedding</strong> services recommended for matrimonial users
            </p>
          </div>
        </header>

        <section className="mx-auto mt-14 grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {categories.slice(0, 6).map((category) => (
            <VendorCategoryCard
              key={category.id}
              category={{ ...category, featured: false }}
              active={activeCategory === category.title}
onSelect={(selected) => {
setSearchParams(
  (prev) => {
    const params = new URLSearchParams(prev);
    params.set("type", selected.title);
    return params;
  },
  {
    replace: false,
  }
);
}}
/>
          ))}
        </section>
      </Container>

      <section className="border-t border-gray-50 bg-white py-10 sm:py-12">
        <Container>
          <h2 className="font-serif text-4xl font-bold tracking-normal text-[#d9043d] sm:text-5xl">
            {pageTitle}
          </h2>

          <div className="mt-8">
            <VendorFilterPanel
              filters={filters}
              experienceOptions={experienceOptions}
              onChange={updateFilters}
              onReset={resetFilters}
            />
          </div>

          {error && (
            <p className="mt-8 rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}

          {loading ? (
            <div className="mx-auto mt-12 max-w-5xl">
              <CardGridSkeleton count={4} />
            </div>
          ) : filteredVendors.length ? (
            <div className="mx-auto mt-12 grid max-w-5xl gap-9 md:grid-cols-2">
              {filteredVendors.map((vendor) => (
                <VendorServiceCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center text-sm font-semibold text-gray-500">
              No vendors found for these filters.
            </div>
          )}
        </Container>
      </section>
    </div>
  );
};

export default VendorServices;
