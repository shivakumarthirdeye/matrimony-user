import { Mail, Phone, Play } from "lucide-react";
import { Link } from "react-router-dom";

const WHITE_LOGO_URL =
  "https://matrimonys3-bucket.s3.ap-south-1.amazonaws.com/ui/white_logo.webp";

const APP_STORE_URL = "https://www.apple.com/in/app-store/";
const GOOGLE_PLAY_URL =
  "https://play.google.com/store/games?hl=en_IN";

/* =========================================================
   QUICK LINKS
========================================================= */

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Search Matches", href: "/search" },
  { label: "Membership Plans", href: "/membership" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

/* =========================================================
   SUPPORT & LEGAL
========================================================= */

const supportLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Refund Policy", href: "/refund" },
  { label: "Help & Support", href: "/help" },
  { label: "Report User", href: "/report" },
];

/* =========================================================
   PAGE CONTENT
========================================================= */

const pageContent = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        heading: "1. Introduction",
        paragraphs: [
          "Shubhakalyana.com is an online matrimonial portal dedicated to providing matchmaking services. This Privacy Policy applies to all websites and mobile applications operated under Shubhakalyana.com.",
          "By accessing or using our platform, you consent to the collection, use, storage, and processing of your information in accordance with this Privacy Policy. If you do not agree, please refrain from using our website or apps.",
        ],
      },
      {
        heading: "2. Information We Collect",
        paragraphs: [
          "We may collect the following information from members and visitors:",
        ],
        bullets: [
          "Personal details: name, date of birth, email, phone number, mailing address, zip/pin code.",
          "Profile content: photos, videos, educational qualifications.",
          "Identity proof documents (with explicit consent) for verification purposes.",
          "Login credentials: user-specified password.",
          "Payment details: billing address, credit/debit card information, cheque/demand draft tracking.",
          "Device and technical data: device ID, log files, geographic location, specifications.",
          "Social login data: information shared via Facebook, Google, LinkedIn, or other platforms.",
          "Cookies: used to store login information and enhance user experience.",
        ],
      },
      {
        heading: "3. Use of Information",
        paragraphs: [
          "Your information may be used for:",
        ],
        bullets: [
          "Authentication and account access.",
          "Verification and fraud prevention.",
          "Data analysis, usage trends, and marketing research.",
          "Improving services and personalization.",
          "Communication and customer support.",
        ],
      },
      {
        heading: "4. Sharing of Information",
        paragraphs: [
          "We may share your information with:",
        ],
        bullets: [
          "Affiliates, associates, and subsidiaries for service delivery.",
          "Regulators and law enforcement agencies when required by law.",
          "Verification agencies, gateway service providers, and anti-fraud partners.",
          "Third parties during corporate transactions such as merger, acquisition, reorganization, or asset sale.",
        ],
        additionalParagraphs: [
          "We are not responsible for the privacy practices of linked third-party websites or apps.",
        ],
      },
      {
        heading: "5. Data Retention",
        paragraphs: [
          "We retain user information:",
        ],
        bullets: [
          "For as long as you subscribe to our services.",
          "To enforce agreements, perform audits, resolve disputes, establish legal defenses, and comply with applicable laws.",
        ],
      },
      {
        heading: "6. Security Measures",
        paragraphs: [
          "We implement organizational and technical safeguards to protect your personal information.",
          "While we strive to ensure security, please note that no system can guarantee 100% protection over the internet.",
        ],
      },
      {
        heading: "7. Changes to Privacy Policy",
        paragraphs: [
          "We may update this Privacy Policy from time to time without prior notice. All changes will be reflected on the Privacy Policy page.",
        ],
      },
      {
        heading: "8. Grievance Redressal",
        paragraphs: [
          "For any concerns, please contact our Grievance Officer:",
          "grievanceofficer@shubhakalyana.com",
          "Available: Monday to Saturday, 10 AM – 6 PM IST (excluding Sundays and public holidays).",
          "The Grievance Officer is appointed as per Section 5(9) of the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011.",
        ],
      },
    ],
  },

  refund: {
    title: "Refund & Cancellation Policy",
    sections: [
      {
        heading: "Introduction",
        paragraphs: [
          "This Refund & Cancellation Policy (“Policy”) governs the terms under which Shubha Kalyana Matrimony Services Private Limited (“Shubhakalyana.com”) provides refunds and handles cancellations for its online matrimonial and matchmaking services offered through its website and mobile application.",
        ],
      },
      {
        heading: "1. Membership Fees",
        paragraphs: [
          "All membership and subscription fees are Non-Refundable once the membership has been activated or used. Fees are payable in advance and are subject to the applicable terms of service.",
        ],
      },
      {
        heading: "2. Cancellation of Membership",
        paragraphs: [
          "Members may cancel or deactivate their membership at any time. Cancellation does not entitle the member to a refund for the unused subscription period.",
        ],
      },
      {
        heading: "3. Duplicate Payments",
        paragraphs: [
          "In the event of accidental duplicate payment for the same membership, Shubhakalyana.com will verify the transaction. Upon successful verification, the duplicate payment will be refunded.",
        ],
      },
      {
        heading: "4. Payment Deducted but Service Not Activated due to Technical Issues",
        paragraphs: [
          "If payment has been deducted but the purchased membership has not been activated due to a technical issue, Shubha Kalyana will resolve the issue and activate the service.",
        ],
      },
      {
        heading: "5. Fraudulent or Unauthorized Payments",
        paragraphs: [
          "If a payment is believed to have been made without authorization, members must notify Shubha Kalyana immediately. The Company will investigate the transaction and take appropriate remedial action.",
        ],
      },
      {
        heading: "6. Account Suspension or Termination",
        paragraphs: [
          "If an account is suspended or terminated due to violation of Terms & Conditions, fraudulent activity, misuse, or provision of false information, the membership fee will not be refunded.",
        ],
      },
      {
        heading: "7. Refund Processing",
        paragraphs: [
          "Approved refunds will be credited to the original payment method within 7–10 business days.",
          "Actual credit time may vary depending on the bank or payment gateway.",
        ],
      },
      {
        heading: "8. Refund Request Procedure",
        paragraphs: [
          "For refund-related queries, members must contact:",
          "Shubha Kalyana Matrimony Services Private Limited",
          "Email: support@shubhakalyana.com",
          "Phone: [Customer Care Number]",
          "Members must provide their registered mobile number, email address, transaction ID, and reason for requesting the refund.",
        ],
      },
      {
        heading: "9. Amendments to Policy",
        paragraphs: [
          "Shubha Kalyana reserves the right to amend or update this Policy from time to time. The latest version will be published on the Company's website without any prior notice.",
        ],
      },
    ],
  },

  /*
   * ========================================================
   * TERMS & CONDITIONS
   * ========================================================
   */

  terms: {
    title: "Terms & Conditions",
    sections: [
      {
        heading: "Welcome to Shubhakalyana.com",
        paragraphs: [
          "Welcome to Shubhakalyana.com, your trusted online matchmaking platform. These Terms of Use (“Agreement”) outline the rules and conditions that govern your access to and use of the Shubhakalyana.com website (“Site”), mobile application (“Application”), and related services (collectively, the “Platform”). The Platform is owned and operated by Shubha Kalyana Matrimony Services Private Limited.",
          "This Agreement is published in accordance with Rule 3(1) of the Information Technology (Intermediaries Guidelines and Digital Media Ethics Code) Rules, 2021. By visiting, browsing, registering, or otherwise interacting with the Platform, you agree to be bound by these Terms of Use. If the terms are updated or modified, your continued use of the Platform will be treated as acceptance of the revised Agreement.",
        ],
      },

      {
        heading: "Purpose of the Platform",
        paragraphs: [
          "Shubhakalyana.com is designed as a digital advertising and matchmaking facilitation service. It enables individuals to create and promote matrimonial profiles, connect with potential partners, and communicate through targeted tools and features. The Platform replaces traditional newspaper classifieds with modern, secure, and user-friendly digital outreach.",
        ],
      },

      {
        heading: "Definitions",
        bullets: [
          "User: Any individual who accesses the Platform with the intention of registering, creating, or managing a matrimonial profile for genuine purposes.",
          "Member: A User who completes registration by submitting personal information. Membership may be free or paid, depending on the services chosen.",
        ],
      },

      {
        heading: "Membership & Services",
        paragraphs: [
          "Access to the Platform is free of charge. However, Shubhakalyana.com also offers Premium Memberships that provide enhanced features such as:",
        ],
        bullets: [
          "Higher visibility in search results.",
          "Priority placement in inboxes.",
          "Profile promotion across the Platform.",
          "Access to advanced communication tools including messaging and chat.",
          "Shubha Kalyana Matrimony reserves the exclusive right to grant or deny membership to any individual.",
          "The company may, at its sole discretion, revise, update, or amend this Agreement at any time. Continued use of the Platform after such changes will be deemed as acceptance of the modified terms.",
        ],
      },

      {
        heading: "Acceptance of Terms",
        bullets: [
          "Legal Status of the Platform: The Platform functions as an “intermediary” under Section 2(w) of the Information Technology Act, 2000. This Agreement constitutes an electronic record under the Act and applicable Rules. It is generated electronically and does not require physical or digital signatures.",
          "Consent to Data Collection & Processing: By registering and using the Services, you expressly consent to the collection, storage, processing, usage, and disclosure of your personal and sensitive personal information in accordance with applicable laws.",
          "Verification & Safety Measures: You further consent to Shubha Kalyana Matrimony engaging third-party tools, agencies, or subcontractors to verify the authenticity of information provided.",
          "Non-Consent: If you do not agree to the collection or processing of your personal or sensitive data as described above, you should refrain from registering or using the Platform.",
          "Withdrawal of Consent: If you wish to withdraw your consent or object to the continued collection, processing, or storage of your data, you must discontinue use of the Platform.",
        ],
      },

      {
        heading: "Eligibility & Membership",
        bullets: [
          "Legal Competence: To register as a Member and access the Services, an individual must be legally competent to enter into a binding contract under the Indian Contract Act, 1872. In addition, the person must have attained the minimum marriageable age prescribed under Indian law—21 years or above for males and 18 years or above for females.",
          "Purpose of the Platform: The Platform is intended exclusively for individuals seeking a lawful matrimonial alliance.",
          "User Representations & Warranties: Users represent that they are natural persons, legally competent to enter into this Agreement, and that all information provided is accurate, lawful, and not misleading.",
          "Bona Fide Intention: Members must register with the genuine intention of entering into matrimony.",
          "Right to Terminate Membership: Shubha Kalyana Matrimony reserves the right to suspend or cancel membership where a Member is ineligible, provides false information, breaches this Agreement, or violates applicable law.",
          "Match Suggestions & Member Responsibility: Match suggestions are generated algorithmically based on partner preferences. Members should independently verify information shared by other Members.",
          "Promotional Communications & Privacy Safeguards: Personally identifiable information or sensitive personal data will not be shared with third parties for promotional purposes except as expressly permitted under this Agreement and applicable law.",
        ],
      },

      {
        heading: "Account Security & Member Responsibilities",
        bullets: [
          "Members are solely responsible for maintaining the confidentiality of their login credentials, including user ID, password, and MPIN.",
          "All activities carried out under a Member’s account shall be deemed to have been conducted by the Member.",
          "Members must promptly notify Shubha Kalyana Matrimony in writing of any actual or suspected unauthorized access to or use of their account.",
        ],
      },

      {
        heading: "User Conduct & Responsibilities",
        bullets: [
          "Members are responsible for safeguarding the confidentiality of their login credentials.",
          "All actions carried out under a Member’s account will be deemed to have been performed by the Member.",
          "Members must promptly notify Shubha Kalyana Matrimony of unauthorized access or security breaches.",
        ],
      },

      {
        heading: "Termination & Suspension",
        bullets: [
          "Shubha Kalyana Matrimony may suspend or terminate a Member’s account if the Member is ineligible, provides false or fraudulent information, or violates this Agreement or applicable law.",
          "Upon termination, access to the Platform will cease immediately and unused subscription fees will not be refunded.",
        ],
      },

      {
        heading: "Limitation of Liability",
        bullets: [
          "The Platform serves solely as a facilitation service for matrimonial connections.",
          "Shubha Kalyana Matrimony does not guarantee the accuracy of Member information, the success of any match, or the outcome of any matrimonial alliance.",
          "The Platform and Services are provided on an “as is” and “as available” basis.",
          "Shubha Kalyana Matrimony shall not be liable for indirect, incidental, consequential, or punitive damages arising from use of the Platform.",
        ],
      },

      {
        heading: "Monitoring, Communications & Member Conduct",
        bullets: [
          "Shubha Kalyana Matrimony reserves the right to monitor, audit, or review Member accounts.",
          "Members consent to receive communications via email, SMS, WhatsApp, and telephone calls for service-related, transactional, promotional, and matchmaking purposes, subject to applicable law.",
          "Each Member may maintain only one profile.",
          "Members must provide true, accurate, current, and complete information.",
          "Members may be required to complete identity or selfie verification.",
          "Automated programs, bots, scripts, spiders, and crawlers are prohibited.",
          "Members are expected to engage respectfully with other Members and employees.",
          "Chat communications may be automatically deleted after 90 days.",
        ],
      },

      {
        heading: "Proprietary Rights",
        bullets: [
          "Shubha Kalyana Matrimony grants Members a limited, personal, non-transferable, non-exclusive, revocable, and non-sublicensable license to use the Platform solely for lawful matrimonial purposes.",
          "The Platform may not be used for commercial purposes, resale, redistribution, or unauthorized public display.",
          "All rights not expressly granted remain reserved by Shubha Kalyana Matrimony.",
          "The license automatically terminates upon breach of these Terms or termination of the account.",
        ],
      },

      {
        heading: "Privacy Policy & Content Restrictions",
        bullets: [
          "Your use of the Platform is subject to the Privacy Policy, which is incorporated into these Terms by reference.",
          "Shubha Kalyana Matrimony owns and retains proprietary rights in the Platform.",
          "The company may review, monitor, screen, edit, or delete Content that violates these Terms or applicable law.",
          "Members are responsible for all Content they post, upload, share, or transmit.",
          "Members must independently verify information provided by other Members.",
          "Content promoting hatred, harassment, stalking, threats, spam, fraud, obscenity, pornography, exploitation of minors, impersonation, unauthorized commercial activity, or illegal activity is prohibited.",
          "Members may not include telephone numbers, residential addresses, personal email addresses, external URLs, or social media handles in publicly visible profiles.",
        ],
      },

      {
        heading: "Disclaimers",
        bullets: [
          "Shubha Kalyana Matrimony disclaims responsibility for inaccurate, incomplete, false, misleading, unlawful, or objectionable content posted by Users or Members.",
          "The company assumes no liability for service disruptions, communication failures, unauthorized access, data breaches, or technical failures beyond its reasonable control.",
          "Members are advised not to share sensitive personal or financial information with other Members.",
          "Verification does not guarantee a Member’s genuineness, character, intent, or compatibility.",
        ],
      },

      {
        heading: "Limitation on Liability",
        bullets: [
          "Shubha Kalyana Matrimony, its affiliates, officers, directors, employees, agents, licensors, and service providers shall not be liable for indirect, incidental, consequential, special, exemplary, or punitive damages.",
          "The total cumulative liability of Shubha Kalyana Matrimony shall not exceed the total amount actually paid by the Member for Services during the subsisting term of the paid membership immediately preceding the date on which the claim arose.",
        ],
      },

      {
        heading: "Child Safety Policy",
        paragraphs: [
          "Shubha Kalyana Matrimony is committed to providing a safe and responsible platform for all users. The Platform maintains safeguards designed to prevent misuse involving minors.",
        ],
        bullets: [
          "Registration is strictly limited to individuals aged 21 years and above for males and 18 years and above for females.",
          "Members may be required to submit valid documents for age verification.",
          "Accounts found to belong to underage individuals may be suspended or terminated.",
          "Shubha Kalyana Matrimony maintains a zero-tolerance policy against child sexual abuse and exploitation.",
          "Content moderation and human review may be used to detect and remove prohibited content.",
          "Users are prohibited from soliciting or sharing child sexual abuse material, communicating with minors for inappropriate purposes, grooming, or exploitative behavior.",
          "Concerns regarding child safety should be reported immediately to support@shubhakalyana.com.",
        ],
      },

      {
        heading: "Others",
        bullets: [
          "Governing Law & Jurisdiction: These Terms are governed by the laws of India. Disputes shall fall under the exclusive jurisdiction of the competent courts in Bengaluru, Karnataka, India.",
          "Indemnification: Members agree to indemnify and hold harmless Shubha Kalyana Matrimony and its affiliates from claims arising from violation of these Terms, fraud, negligence, or willful misconduct.",
          "Consent to Communications: Members consent to receive emails, notifications, and promotional offers and may unsubscribe according to available opt-out mechanisms.",
          "Grievance Redressal: Complaints may be submitted to grievance@shubhakalyana.com.",
          "Entire Agreement & Severability: This Agreement constitutes the complete understanding between the Member and Shubha Kalyana Matrimony.",
          "Acknowledgement of Terms: By registering or using the Services, you acknowledge that you have read, understood, and agreed to these Terms.",
        ],
      },

      {
        heading: "Trademark",
        paragraphs: [
          "Shubhakalyana.com is a registered trademark of Shubha Kalyana Matrimony Services Private Limited. All rights reserved.",
        ],
      },
    ],
  },

  help: {
    title: "Help & Support",
    sections: [
      {
        heading: "Reportable Violations",
        bullets: [
          "Obscene or inappropriate emails sent by a member",
          "Fraudulent or obscene profiles suspected to contain false information",
          "Harassing emails or repeated unwanted communication",
          "Fake or misleading photographs used in a profile",
          "Solicitation attempts from businesses or individuals (ads, promotions, unrelated material)",
        ],
      },
      {
        heading: "How to Report",
        paragraphs: [
          <>
            Call us at{" "}
            <a href="tel:+919686683147" className="font-semibold text-[#dc1739] hover:underline">
              +91 96866 83147
            </a>{" "}
            (10 AM – 7 PM)
          </>,
          <>
            Email us at{" "}
            <a href="mailto:support@shubhakalyana.com" className="font-semibold text-[#dc1739] hover:underline">
              support@shubhakalyana.com
            </a>{" "}
            with details of the violation.
          </>,
        ],
      },
      {
        heading: "Disclaimer",
        paragraphs: [
          "All reports are treated confidentially and handled promptly. Our moderation team will review the complaint and take necessary action.",
        ],
      },
      {
        heading: "1. Obscene / Fake / Misleading Profile",
        bullets: [
          "Incorrect profile information",
          "Phone number is incorrect or unreachable",
          "More than one profile on Shubhakalyana.com",
          "Photo belongs to someone else",
          "Not responding",
        ],
        additionalParagraphs: ["Describe the issue in your own words when submitting a report."],
      },
      {
        heading: "2. Inappropriate / Unacceptable Behaviour",
        bullets: [
          "Member uses abusive or indecent language",
          "Member calls or texts me repeatedly",
          "Looking for dating or casual relationship",
          "Asking for money / scammer",
        ],
        additionalParagraphs: ["Describe the issue in your own words when submitting a report."],
      },
      {
        heading: "3. I Know This Person",
        bullets: [
          "Member is already married or engaged",
          "Told by member over chat or phone",
          "Found through social media or acquaintance",
          "Duplicate / fraud profile",
        ],
        additionalParagraphs: ["Describe the issue in your own words when submitting a report."],
      },
      {
        heading: "4. Photo Related",
        bullets: [
          "Irrelevant photo",
          "Inappropriate or indecent photo",
          "Photo belongs to someone else",
        ],
        additionalParagraphs: ["Describe the issue in your own words when submitting a report."],
      },
      {
        heading: "5. Other Reason",
        paragraphs: [
          "If none of the above apply, describe your issue in your own words and our team will review it.",
        ],
      },
    ],
  },

  report: {
    title: "Report User",
    sections: [
      {
        heading: "Reportable Violations",
        bullets: [
          "Obscene or inappropriate emails sent by a member",
          "Fraudulent or obscene profiles suspected to contain false information",
          "Harassing emails or repeated unwanted communication",
          "Fake or misleading photographs used in a profile",
          "Solicitation attempts from businesses or individuals (ads, promotions, unrelated material)",
        ],
      },
      {
        heading: "How to Report",
        paragraphs: [
          <>
            Call us at{" "}
            <a href="tel:+919686683147" className="font-semibold text-[#dc1739] hover:underline">
              +91 96866 83147
            </a>{" "}
            (10 AM – 7 PM)
          </>,
          <>
            Email us at{" "}
            <a href="mailto:support@shubhakalyana.com" className="font-semibold text-[#dc1739] hover:underline">
              support@shubhakalyana.com
            </a>{" "}
            with details of the violation.
          </>,
        ],
      },
      {
        heading: "Disclaimer",
        paragraphs: [
          "All reports are treated confidentially and handled promptly. Our moderation team will review the complaint and take necessary action.",
        ],
      },
      {
        heading: "1. Obscene / Fake / Misleading Profile",
        bullets: [
          "Incorrect profile information",
          "Phone number is incorrect or unreachable",
          "More than one profile on Shubhakalyana.com",
          "Photo belongs to someone else",
          "Not responding",
        ],
      },
      {
        heading: "2. Inappropriate / Unacceptable Behaviour",
        bullets: [
          "Member uses abusive or indecent language",
          "Member calls or texts me repeatedly",
          "Looking for dating or casual relationship",
          "Asking for money / scammer",
        ],
      },
      {
        heading: "3. I Know This Person",
        bullets: [
          "Member is already married or engaged",
          "Told by member over chat or phone",
          "Found through social media or acquaintance",
          "Duplicate / fraud profile",
        ],
      },
      {
        heading: "4. Photo Related",
        bullets: [
          "Irrelevant photo",
          "Inappropriate or indecent photo",
          "Photo belongs to someone else",
        ],
      },
      {
        heading: "5. Other Reason",
        paragraphs: [
          "If none of the above apply, describe your issue in your own words and our team will review it.",
        ],
      },
    ],
  },
};

/* =========================================================
   SUPPORT & LEGAL EYEBROW LABELS
========================================================= */

const SUPPORT_LEGAL_EYEBROWS = {
  privacy: "Privacy",
  terms: "Terms",
  refund: "Refunds",
  help: "Support",
  report: "Report",
};

/* =========================================================
   MAIN STATIC PAGE
========================================================= */

export default function StaticInfoPage({ type }) {
  const content = pageContent[type];

  if (!content) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <h1 className="text-3xl font-bold text-gray-900">
            Page Not Found
          </h1>
        </div>
      </div>
    );
  }

  const eyebrow = SUPPORT_LEGAL_EYEBROWS[type];

  return (
    <section className="bg-white px-4 py-8 sm:px-6 sm:py-12 lg:px-10 xl:px-16">
      <div className="mx-auto max-w-[1100px]">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#dc1739] sm:text-sm sm:tracking-[0.14em]">
            {eyebrow}
          </p>
        ) : null}

        <h1 className="mt-2 font-serif text-2xl font-bold leading-tight text-gray-950 sm:mt-3 sm:text-4xl lg:text-5xl">
          {content.title}
        </h1>

        <div className="mt-6 space-y-4 sm:mt-10 sm:space-y-6">
          {content.sections?.map((section, index) => (
            <article
              key={`${section.heading}-${index}`}
              className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-7"
            >
              <h2 className="text-base font-semibold text-gray-950 sm:text-xl">
                {section.heading}
              </h2>

              {section.paragraphs?.map((paragraph, paragraphIndex) => (
                <p
                  key={paragraphIndex}
                  className="mt-2 whitespace-pre-line text-sm font-normal leading-6 text-gray-600 sm:mt-3 sm:text-base sm:leading-7"
                >
                  {paragraph}
                </p>
              ))}

              {section.bullets?.length > 0 && (
                <ul className="ml-5 mt-3 list-disc space-y-2 text-sm font-normal leading-6 text-gray-600 marker:text-[#dc1739] sm:text-base sm:leading-7">
                  {section.bullets.map((bullet, bulletIndex) => (
                    <li key={bulletIndex} className="pl-1">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}

              {section.additionalParagraphs?.map(
                (paragraph, paragraphIndex) => (
                  <p
                    key={`additional-${paragraphIndex}`}
                    className="mt-2 whitespace-pre-line text-sm font-normal leading-6 text-gray-600 sm:mt-3 sm:text-base sm:leading-7"
                  >
                    {paragraph}
                  </p>
                ),
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   FOOTER
========================================================= */

function FooterSection() {
  return (
    <footer className="w-full bg-[#101827] px-6 py-12 text-white lg:px-12 lg:py-14">

      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 lg:flex-row lg:justify-between">

        {/* LEFT */}
        <div className="min-w-[220px] flex-1">

          <div className="mb-2 flex items-center gap-2">
            <img
              src={WHITE_LOGO_URL}
              alt="Shubha Kalyana logo"
              className="h-auto w-[170px] object-contain"
            />
          </div>

          <p className="mb-4 max-w-[220px] text-sm leading-7 text-[#b8bfcc]">
            Helping individuals and families find meaningful and verified
            matrimonial connections.
          </p>

          <h3 className="mb-2 text-base font-semibold">
            Contact Us at
          </h3>

          <div className="mb-2 flex items-center gap-2 text-sm text-[#c3c9d4]">
            <Phone className="h-4 w-4 shrink-0" />
            <span>+91 96866 83147</span>
          </div>

          <div className="flex items-start gap-2 text-sm text-[#c3c9d4]">
            <Mail className="mt-1 h-4 w-4 shrink-0" />
            <span>support@shubhakalyana.com</span>
          </div>

        </div>

        {/* MIDDLE */}
        <div className="flex flex-[2] flex-wrap justify-evenly gap-8">

          <FooterColumn
            title="Quick Links"
            links={quickLinks}
          />

          <FooterColumn
            title="Support & Legal"
            links={supportLinks}
          />

        </div>

        {/* RIGHT */}
        <div className="min-w-[240px] flex-1">

          <h3 className="mb-2 text-base font-semibold">
            Download Our App
          </h3>

          <p className="mb-5 max-w-[260px] text-sm leading-7 text-[#b8bfcc]">
            Browse matches and stay connected anytime.
          </p>

          <div className="flex flex-col gap-4">

            {/* APP STORE */}
            <a
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="App Store"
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

            {/* GOOGLE PLAY */}
            <a
              href={GOOGLE_PLAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Google Play"
              className="flex h-11 w-[160px] items-center gap-2 rounded-lg bg-white px-4 text-black transition hover:scale-105"
            >
              <Play
                className="h-6 w-6 shrink-0 text-black"
                fill="black"
              />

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

      {/* COPYRIGHT */}
      <div className="mt-10 border-t border-white/10 pt-4 text-center text-sm text-[#9aa3b2]">
        © 2026 Shubhakalyana. All Rights Reserved. Shubha Kalyana Design &amp;
        Developed by{" "}

        <a
          href="https://seekneo.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline transition-colors hover:text-white"
        >
          Seekneo
        </a>
      </div>

    </footer>
  );
}

/* =========================================================
   FOOTER COLUMN
========================================================= */

function FooterColumn({ title, links }) {

  const resolveHref = (href) => {
    const loginOnlyRoutes = new Set([
      "/search",
      "/membership",
      "/report",
    ]);

    return loginOnlyRoutes.has(href) ? "/login" : href;
  };

  return (
    <div className="min-w-[140px] flex-1">

      <h3 className="mb-3 text-base font-semibold">
        {title}
      </h3>

      <ul className="space-y-2 text-sm text-[#c3c9d4]">

        {links.map((link) => {
          const resolvedHref = resolveHref(link.href);

          return (
            <li key={link.href}>

              <Link
                to={resolvedHref}
                className="transition-colors hover:text-red-400"
              >
                {link.label}
              </Link>

            </li>
          );
        })}

      </ul>

    </div>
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
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}