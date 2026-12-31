// Opens the vendor list for this card's category, not the whole directory.
const VendorCard = ({ vendor }) => {
  return (
    <a
      href={`/vendor-service?type=${encodeURIComponent(vendor.title || "")}`}
      className="group block overflow-hidden rounded-md border border-gray-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#ed0040]/40 hover:shadow-md"
    >
      <div className="aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={vendor.image}
          alt={vendor.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="p-5">
        <h3 className="break-words text-base font-semibold text-gray-950">{vendor.title}</h3>
        <p className="mt-2 min-h-12 break-words text-sm font-medium leading-6 text-gray-500">
          {vendor.description || "Verified wedding vendor service"}
        </p>
        <span className="mt-5 inline-flex text-sm font-semibold text-[#ed0040]">
          Explore <span className="ml-2">-&gt;</span>
        </span>
      </div>
    </a>
  );
};

export default VendorCard;
