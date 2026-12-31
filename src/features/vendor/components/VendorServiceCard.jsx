import { BadgeCheck, Phone } from "lucide-react";
import catIcon from "../../../assets/images/cat.png";
import locIcon from "../../../assets/images/loc.png";
import expIcon from "../../../assets/images/exp.png";
import webIcon from "../../../assets/images/web.png";

const InfoIcon = ({ icon, alt }) => (
  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center">
    <img src={icon} alt={alt} className="h-5 w-5 object-contain" />
  </span>
);

const VendorServiceCard = ({ vendor }) => {
  return (
    <article className="overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm">
      <div className="relative h-48 bg-gray-100">
        <img
          src={vendor.image}
          alt={vendor.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        {vendor.verified && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-gray-700 shadow-sm">
            <BadgeCheck className="h-4 w-4 text-[#ed0040]" fill="#ed0040" stroke="white" strokeWidth={2} />
            Verified Vendor
          </span>
        )}
      </div>

      <div className="p-6">
        <h3 className="break-words text-base font-bold text-gray-950">{vendor.name}</h3>

        <div className="mt-3 space-y-2 text-sm font-medium text-gray-500">
          <p className="flex min-w-0 items-center gap-3">
            <InfoIcon icon={catIcon} alt="Category" />
            <span className="min-w-0 break-words">{vendor.category}</span>
          </p>
          <p className="flex min-w-0 items-center gap-3">
            <InfoIcon icon={locIcon} alt="Location" />
            <span className="min-w-0 break-words">{vendor.location}</span>
          </p>
          <p className="flex min-w-0 items-center gap-3">
            <InfoIcon icon={expIcon} alt="Experience" />
            <span className="min-w-0 break-words">{vendor.experience}+ Years Experience</span>
          </p>
        </div>

        <p className="mt-4 min-h-12 break-words text-sm font-medium leading-6 text-gray-500">
          {vendor.about}
        </p>

        <div className="mt-5 flex items-center gap-4">
          <a
            href={vendor.contactNumber ? `tel:${vendor.contactNumber}` : "#"}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-[#dc003d] text-base font-bold text-white transition hover:bg-[#bd0034]"
          >
            <Phone className="h-4 w-4" fill="white" strokeWidth={0} />
            Contact Us
          </a>
          <a
            href={vendor.portfolioLink || "#"}
            target={vendor.portfolioLink ? "_blank" : undefined}
            rel={vendor.portfolioLink ? "noreferrer" : undefined}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-blue-100"
            aria-label={`${vendor.name} portfolio`}
          >
            <img src={webIcon} alt="Website" className="h-5 w-5 object-contain" />
          </a>
        </div>
      </div>
    </article>
  );
};

export default VendorServiceCard;
