import { useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../lib/axiosInstance";

/* =========================================================
   LOGO
========================================================= */

const WHITE_LOGO_URL =
  "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/white_logo.webp";

/* =========================================================
   APP STORE LINKS
========================================================= */

const APP_STORE_URL =
  "https://www.apple.com/in/app-store/";

const GOOGLE_PLAY_URL =
  "https://play.google.com/store/games?hl=en_IN";

/* =========================================================
   QUICK LINKS
========================================================= */

const quickLinks = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Search Matches",
    href: "/search",
  },
  {
    label: "Membership Plans",
    href: "/membership",
  },
  {
    label: "About Us",
    href: "/about",
  },
  {
    label: "Contact Us",
    href: "/contact",
  },
];

/* =========================================================
   SUPPORT & LEGAL LINKS
========================================================= */

const supportLinks = [
  {
    label: "Privacy Policy",
    href: "/privacy",
  },
  {
    label: "Terms & Conditions",
    href: "/terms",
  },
  {
    label: "Refund Policy",
    href: "/refund",
  },
  {
    label: "Report User",
    href: "/report",
  },
];

/* =========================================================
   SOCIAL LINKS
========================================================= */

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61594512581744",
    Icon: FacebookLogo,
    // Each icon keeps its own brand colour instead of the red hover fill.
    className: "text-[#1877F2]",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/shubhakalyana_matrimony",
    Icon: InstagramLogo,
    // Instagram's mark is a white glyph on its gradient, so this one carries
    // the gradient on the circle instead of colouring the glyph.
    className: "text-white",
    wrapClassName:
      "bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285aeb_90%)]",
  },
  {
    label: "X",
    href: "https://x.com/shubhakalyana",
    Icon: XLogo,
    className: "text-black",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCFs2a43fIYqwFGdW93Kq1Qw",
    Icon: YouTubeLogo,
    className: "text-[#FF0000]",
  },
];

/* =========================================================
   CASTE LINKS
   Logged-in users don't have the public caste landing pages,
   so these route into Search with a matching filter pre-applied
   instead. The real caste taxonomy stores specific sub-castes
   (e.g. "Brahmin - Iyer", "Vokkaliga / Okkaliga") rather than
   these umbrella names, so each umbrella term is resolved to
   every active caste whose name contains that word (Search's
   caste filter already supports multiple selected castes at
   once via repeated ?caste= params). If an umbrella term has no
   matching caste record, the link just falls back to a plain
   Search link (see casteLinks below) rather than breaking.
========================================================= */

const CASTE_LINK_TARGETS = [
  { label: "Lingayatha Matrimony", casteMatch: "Lingayat" },
  { label: "Vokkaliga Matrimony", casteMatch: "Vokkaliga" },
  { label: "Kuruba Matrimony", casteMatch: "Kuruba" },
  { label: "Brahmin Matrimony", casteMatch: "Brahmin" },
  { label: "Bunts Matrimony", casteMatch: "Bunt" },
  { label: "Vishwakarma Matrimony", casteMatch: "Vishwakarma" },
  { label: "Bestha Matrimony", casteMatch: "Bestha" },
  { label: "Ediga Matrimony", casteMatch: "Ediga" },
  { label: "Marata Matrimony", casteMatch: "Marata" },
  { label: "Golla (Yadava) Matrimony", casteMatch: "Golla" },
  { label: "Uppara Matrimony", casteMatch: "Uppara" },
  { label: "SC Matrimony", casteMatch: "SC" },
  { label: "ST Matrimony", casteMatch: "ST" },
];

/* =========================================================
   FOOTER SECTION
========================================================= */

export default function FooterSection() {
  const [castes, setCastes] = useState([]);

  useEffect(() => {
    let ignore = false;

    apiRequest({ url: "/caste/options" })
      .then((data) => {
        if (!ignore) setCastes(Array.isArray(data?.castes) ? data.castes : []);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  const casteLinks = CASTE_LINK_TARGETS.map(({ label, casteMatch, religion }) => {
    if (religion) {
      return { label, href: `/search?religion=${encodeURIComponent(religion)}` };
    }

    const wordRegex = new RegExp(`(^|[\\s/])${casteMatch}`, "i");
    const matchingIds = castes
      .filter((caste) => wordRegex.test(String(caste?.casteName || caste?.name || "")))
      .map((caste) => caste?._id || caste?.id)
      .filter(Boolean);

    if (!matchingIds.length) {
      return { label, href: "/search" };
    }

    return {
      label,
      href: `/search?${matchingIds.map((id) => `caste=${id}`).join("&")}`,
    };
  });

  return (
    <footer className="w-full bg-[#101827] px-6 py-10 text-white lg:px-12 lg:py-12">
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-2 items-start gap-x-6 gap-y-8 lg:grid-cols-[1.3fr_0.9fr_0.9fr_0.9fr_1fr] lg:gap-12">

        {/* =================================================
            LOGO & CONTACT
        ================================================= */}

        <div className="min-w-0 lg:min-w-[220px] lg:flex-1">
          
          {/* LOGO */}
          <div className="-mt-2 mb-2 flex items-center gap-2">
            <img
              src={WHITE_LOGO_URL}
              alt="Shubha Kalyana logo"
              className="h-auto w-[170px] object-contain"
            />
          </div>

          {/* DESCRIPTION */}
          <p className="mb-4 max-w-[220px] text-sm leading-7 text-[#b8bfcc]">
            Helping individuals and families find meaningful and verified
            matrimonial connections.
          </p>

          {/* CONTACT TITLE */}
          <h3 className="mb-2 text-base font-semibold">
            Contact Us at
          </h3>

          {/* PHONE */}
          <div className="mb-2 flex items-center gap-2 text-sm text-[#c3c9d4]">
            <Phone className="h-4 w-4 shrink-0" />
            <span>+91 96866 83147</span>
          </div>

          {/* EMAIL */}
          <div className="flex items-start gap-2 text-sm text-[#c3c9d4]">
            <Mail className="mt-1 h-4 w-4 shrink-0" />
            <span>support@shubhakalyana.com</span>
          </div>

          {/* SOCIAL LINKS */}
          <div className="mt-5 flex flex-nowrap items-center gap-2 sm:gap-3">
            {socialLinks.map(({ label, href, Icon, className, wrapClassName }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full shadow-sm transition-transform duration-200 hover:scale-110 active:scale-95 ${
                  wrapClassName || "bg-white"
                } ${className}`}
              >
                <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              </a>
            ))}
          </div>
        </div>

        {/* =================================================
            QUICK LINKS
        ================================================= */}

        <FooterColumn
          title="Quick Links"
          links={quickLinks}
        />

        {/* =================================================
            CASTE LINKS
        ================================================= */}

        <FooterCasteLinks
          title="Community Links"
          links={casteLinks}
        />

        {/* =================================================
            SUPPORT & LEGAL
        ================================================= */}

        <FooterColumn
          title="Support & Legal"
          links={supportLinks}
        />

        {/* =================================================
            DOWNLOAD APP
        ================================================= */}

        <div className="col-span-2 min-w-0 lg:col-span-1 lg:min-w-[240px] lg:flex-1">
          
          <h3 className="mb-2 text-base font-semibold">
            Download Our App
          </h3>

          <p className="mb-5 max-w-[260px] text-sm leading-7 text-[#b8bfcc]">
            Browse matches and stay connected anytime.
          </p>

          <div className="flex flex-col gap-4">

            {/* =================================================
                APP STORE BUTTON
            ================================================= */}

            <a
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download on the App Store"
              className="flex h-11 w-[160px] items-center gap-2 rounded-lg bg-white px-4 text-black transition hover:scale-105"
            >
              <AppleLogo className="h-6 w-6 shrink-0" />

              <div className="leading-none">
                <p className="text-[9px] uppercase tracking-wide">
                  Download on the
                </p>

                <p className="text-sm font-semibold">
                  App Store
                </p>
              </div>
            </a>

            {/* =================================================
                GOOGLE PLAY BUTTON
            ================================================= */}

            <a
              href={GOOGLE_PLAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Get it on Google Play"
              className="flex h-11 w-[160px] items-center gap-2 rounded-lg bg-white px-4 text-black transition hover:scale-105"
            >
              <GooglePlayLogo className="h-6 w-6 shrink-0" />

              <div className="leading-none">
                <p className="text-[9px] uppercase tracking-wide">
                  Get it on
                </p>

                <p className="text-sm font-semibold">
                  Google Play
                </p>
              </div>
            </a>

          </div>
        </div>
      </div>

      {/* =====================================================
          COPYRIGHT
      ===================================================== */}

      <div className="mx-auto mt-1 w-full max-w-[1400px] border-b border-white/10 pb-2 text-right text-sm text-[#9aa3b2]">
        © 2026 Shubhakalyana. All Rights Reserved.
      </div>
    </footer>
  );
}

/* =========================================================
   APPLE LOGO
========================================================= */

function AppleLogo({ className }) {
  return (
    <svg
      viewBox="0 0 384 512"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
      />
    </svg>
  );
}

/* =========================================================
   GOOGLE PLAY LOGO
========================================================= */

function GooglePlayLogo({ className }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <path
        d="M99.6 8.6C93 12.1 88 18.1 85.4 25.7L272 212.3l58.2-58.2L108.5 4.9c-3-1.8-6.4-2.9-9.9-2.9-.4 0-.7 0-1 .1z"
        fill="#00d2ff"
      />
      <path
        d="M18 22C10 28 4 39 4 55v402c0 16 6 27 14 33l236.4-236L18 22z"
        fill="#00d2ff"
      />
      <path
        d="M18 22l236.4 232L18 490c8 6 20 5.3 30.9-.9l260.9-149.6-77.6-77.9-214.2 214z"
        fill="#ea4335"
      />
      <path
        d="M330.2 154.1L48.9 5.1C38 -1.1 26 -.4 18 5.6l236.4 232.4 75.8-83.9z"
        fill="#fbbc04"
      />
      <path
        d="M254.4 237.6l77.6 77.9 128.6-73.7c10.9-6.3 17.4-15.6 17.4-25.7s-6.5-19.4-17.4-25.7L330.2 154.1l-75.8 83.5z"
        fill="#4285f4"
      />
      <path
        d="M48.9 508.9c10.9 6.2 22.9 6.9 30.9.9l260.9-149.6-77.6-77.9L48.9 508.9z"
        fill="#34a853"
      />
    </svg>
  );
}

/* =========================================================
   SOCIAL LOGOS
========================================================= */

function FacebookLogo({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94z" />
    </svg>
  );
}

function InstagramLogo({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2c2.72 0 3.06.01 4.12.06 1.06.05 1.79.22 2.43.47.66.26 1.22.6 1.77 1.15.55.55.9 1.11 1.15 1.77.25.64.42 1.37.47 2.43.05 1.06.06 1.4.06 4.12s-.01 3.06-.06 4.12c-.05 1.06-.22 1.79-.47 2.43a4.9 4.9 0 0 1-1.15 1.77 4.9 4.9 0 0 1-1.77 1.15c-.64.25-1.37.42-2.43.47-1.06.05-1.4.06-4.12.06s-3.06-.01-4.12-.06c-1.06-.05-1.79-.22-2.43-.47a4.9 4.9 0 0 1-1.77-1.15 4.9 4.9 0 0 1-1.15-1.77c-.25-.64-.42-1.37-.47-2.43C2.01 15.06 2 14.72 2 12s.01-3.06.06-4.12c.05-1.06.22-1.79.47-2.43.26-.66.6-1.22 1.15-1.77a4.9 4.9 0 0 1 1.77-1.15c.64-.25 1.37-.42 2.43-.47C8.94 2.01 9.28 2 12 2zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.2-8.4a1.17 1.17 0 1 1 0-2.34 1.17 1.17 0 0 1 0 2.34z" />
    </svg>
  );
}

function XLogo({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.9 2H22l-7.6 8.7L23.3 22h-6.9l-5.4-6.9L4.8 22H1.7l8.1-9.3L1 2h7.1l4.9 6.3L18.9 2zm-1.2 18h1.9L7.4 3.9H5.4L17.7 20z" />
    </svg>
  );
}

function YouTubeLogo({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.5v-7l6.3 3.5-6.3 3.5z" />
    </svg>
  );
}

/* =========================================================
   FOOTER COLUMN
========================================================= */

function FooterColumn({ title, links }) {
  return (
    <div className="min-w-[150px]">
      <h3 className="mb-3 text-base font-semibold">
        {title}
      </h3>

      <ul className="space-y-2 text-sm text-[#c3c9d4]">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              to={link.href}
              onClick={() => window.scrollTo({ top: 0 })}
              className="transition-colors hover:text-red-400"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* =========================================================
   FOOTER CASTE LINKS
   Split into two tight columns under one centered heading, so a long
   caste list still reads as a single section instead of towering over
   the other footer columns.
========================================================= */

function FooterCasteLinks({ title, links }) {
  // Floor (not ceil) so the shorter half lands first -- with 13 links
  // that's 6 + 7.
  const midpoint = Math.floor(links.length / 2);
  const columns = [links.slice(0, midpoint), links.slice(midpoint)];

  return (
    // Spans the full mobile width (matching the "Download App" block's
    // pattern below) so its own 2-column link grid isn't squeezed into
    // half a phone-width row alongside Support & Legal; reverts to a
    // normal single grid slot from lg: up, where desktop is locked as-is.
    <div className="col-span-2 min-w-[150px] lg:col-span-1">
      {/* Heading + columns share one auto-width box so the centered
          heading lines up with the two columns beneath it, rather than
          centering over the whole (wider) grid cell. */}
      <div className="mx-auto w-fit">
        <h3 className="mb-3 -ml-6 text-center text-base font-semibold">
          {title}
        </h3>

        <div className="grid grid-cols-2 gap-x-4">
          {columns.map((columnLinks, columnIndex) => (
            <ul key={columnIndex} className="space-y-2 text-sm text-[#c3c9d4]">
              {columnLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    onClick={() => window.scrollTo({ top: 0 })}
                    className="transition-colors hover:text-red-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}