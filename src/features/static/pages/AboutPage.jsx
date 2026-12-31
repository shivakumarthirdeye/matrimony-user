import { useEffect, useRef, useState } from "react";
import { Users } from "lucide-react";

import bgImage from "../../../assets/about/bg2.webp";
import abt1 from "../../../assets/about/abt1.webp";
import abt2 from "../../../assets/about/abt2.webp";
import abt3 from "../../../assets/about/abt3.webp";
import abt4 from "../../../assets/about/abt4.webp";
import abt5 from "../../../assets/about/abt5.webp";
import abt6 from "../../../assets/about/abt6.webp";
import abtLogo from "../../../assets/about/abtlogo.png";
import { aboutContent, aboutLanguageOptions } from "../aboutContent";

const allImages = [abt1, abt2, abt3, abt4, abt5, abt6];

/* =========================================================
   FAQ ITEM
========================================================= */
function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-2xl px-6 py-5 sm:px-[2vw] sm:py-[2vh] transition-all duration-300 bg-white">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center text-left gap-4 cursor-pointer"
      >
        <span
          className="leading-snug font-medium text-gray-900"
          style={{ fontSize: "clamp(14px, 1.25vw, 18px)" }}
        >
          {question}
        </span>

        <span
          aria-hidden="true"
          className="flex items-center justify-center rounded-full flex-shrink-0 bg-[#C8102E] text-white font-semibold leading-none"
          style={{
            width: "clamp(28px, 2.2vw, 36px)",
            height: "clamp(28px, 2.2vw, 36px)",
            fontSize: "clamp(16px, 1.3vw, 20px)",
          }}
        >
          {open ? "−" : "+"}
        </span>
      </button>

      {open && answer ? (
        <p
          className="mt-3 sm:mt-[1.5vh] leading-relaxed text-gray-600 whitespace-pre-line"
          style={{ fontSize: "clamp(13px, 1.05vw, 16px)" }}
        >
          {answer}
        </p>
      ) : null}
    </div>
  );
}

/* =========================================================
   ABOUT PAGE (ported from matrimony-next's public About page --
   same sections, same images, same styling)
========================================================= */
const AboutPage = () => {
  const [lang, setLang] = useState("en");
  const t = aboutContent[lang] || aboutContent.en;

  const loopImages = [...allImages, ...allImages];

  const trackRef = useRef(null);
  const wrapperRef = useRef(null);

  const offsetRef = useRef(0);
  const directionRef = useRef(1);
  const pausedRef = useRef(false);

  const SPEED_PX_PER_MS = 0.045;

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = now - lastTime;
      lastTime = now;

      const track = trackRef.current;

      if (track && !pausedRef.current) {
        const halfWidth = track.scrollWidth / 2;

        if (halfWidth > 0) {
          let next = offsetRef.current + directionRef.current * SPEED_PX_PER_MS * dt;
          next = ((next % halfWidth) + halfWidth) % halfWidth;
          offsetRef.current = next;
          track.style.transform = `translateX(-${next}px)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePrev = () => {
    directionRef.current = -1;
  };

  const handleNext = () => {
    directionRef.current = 1;
  };

  const handleMouseEnter = () => {
    pausedRef.current = true;
  };

  const handleMouseLeave = () => {
    pausedRef.current = false;
  };

  const faqItems = Array.isArray(t.faq?.items) ? t.faq.items : [];

  return (
    <main className="w-full font-sans bg-white">
      {/* LANGUAGE SWITCH */}
      <div className="flex justify-end px-4 pt-4 sm:px-[4vw] sm:pt-6">
        <div className="inline-flex rounded-full border border-gray-200 bg-gray-50 p-1">
          {aboutLanguageOptions.map((option) => (
            <button
              key={option.code}
              type="button"
              onClick={() => setLang(option.code)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                lang === option.code
                  ? "bg-[#C8102E] text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden px-4 pb-6 pt-4 text-center sm:px-[4vw] sm:pb-[4vh] sm:pt-[3vh]">
        <h1
          className="mb-5 sm:mb-[3vh] font-yeseva"
          style={{ fontSize: "clamp(26px, 3.6vw, 44px)", fontWeight: 400 }}
        >
          <span style={{ color: "#C8102E" }}>{t.hero.titleHighlight}</span>{" "}
          <span
            className="font-sans"
            style={{ color: "#000000", fontWeight: 400, fontSize: "0.62em" }}
          >{t.hero.titleRest}&nbsp;!</span>
        </h1>

        {/* Red Banner */}
        <div className="relative mx-auto w-full max-w-[1200px] overflow-hidden rounded-[1vw] px-5 py-10 sm:w-[90%] sm:px-[4vw] sm:py-[8vh] bg-[#C8102E] text-white">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <img
              src={bgImage}
              alt=""
              style={{
                width: "clamp(120px, 14vw, 190px)",
                height: "auto",
                opacity: 1,
              }}
            />
          </div>

          <div
            className="relative z-10 grid grid-cols-1 gap-y-2 text-center sm:grid-cols-3 sm:gap-x-[2vw] sm:gap-y-[1vh]"
            style={{ fontSize: "clamp(18px, 2.5vw, 50px)", fontWeight: 200 }}
          >
            <span>ಶುಭ ಕಲ್ಯಾಣ</span>
            <span>Shubha kalyana</span>
            <span>शुभा कल्याणा</span>
            <span>శుభ కళ్యాణం</span>
            <span>சுப கல்யாணம்</span>
            <span>ശുഭ കല്യാണം</span>
          </div>
        </div>

        <p
          className="mt-5 sm:mt-[3vh] w-full max-w-[1100px] mx-auto px-4 text-black"
          style={{ fontSize: "clamp(16px, 1.5vw, 20px)", lineHeight: "1.75" }}
        >
          {t.hero.description}
        </p>
      </section>

      {/* STORY SECTION */}
      <section className="px-5 py-8 sm:px-[4vw] sm:py-[6vh] text-left">
        <div className="mx-auto w-full max-w-[1100px]">
          <h2
            className="mb-6 text-center font-yeseva sm:mb-[4vh]"
            style={{ fontSize: "clamp(26px, 2.8vw, 36px)" }}
          >
            <span style={{ color: "#C8102E" }}>{t.story.titleHighlight}</span>{" "}
            <span className="font-sans" style={{ color: "#000000", fontWeight: 400 }}>{t.story.titleRest}</span>
          </h2>

          <div
            className="space-y-6 text-black"
            style={{ fontSize: "clamp(15px, 1.25vw, 18px)", lineHeight: "1.8" }}
          >
            <p className="w-full">{t.story.p1}</p>

            <p
              className="font-semibold text-[#C8102E] w-full"
              style={{ fontSize: "clamp(18px, 1.6vw, 22px)" }}
            >
              {t.story.highlight1}
            </p>

            <p className="w-full">{t.story.p2}</p>
            <p className="w-full">{t.story.p3}</p>
            <p className="w-full">{t.story.p4}</p>
            <p className="w-full">{t.story.p5}</p>

            <div className="pt-2 space-y-4 border-l-4 border-[#C8102E] pl-5 sm:pl-6 my-6">
              <p className="w-full">
                <span className="font-semibold text-[#C8102E]">{t.story.missionTitle}</span>{" "}
                {t.story.missionDesc}
              </p>

              <p className="w-full">
                <span className="font-semibold text-[#C8102E]">{t.story.promiseTitle}</span>{" "}
                {t.story.promiseDesc}
              </p>

              <p className="w-full">
                <span className="font-semibold text-[#C8102E]">{t.story.visionTitle}</span>{" "}
                {t.story.visionDesc}
              </p>
            </div>

            <p className="font-semibold pt-2 text-[#C8102E] tracking-wide w-full">
              {t.story.tagline}
            </p>
          </div>
        </div>
      </section>

      {/* CORE VALUES */}
      <section className="px-5 py-8 sm:px-[4vw] sm:py-[6vh] text-left">
        <div className="mx-auto w-full max-w-[1100px]">
          <h2 className="mb-2 font-yeseva" style={{ fontSize: "clamp(24px, 2.4vw, 32px)" }}>
            <span className="font-sans" style={{ color: "#000000", fontWeight: 400 }}>{t.values.titlePrefix} </span>
            <span style={{ color: "#C8102E", fontWeight: 400 }}>{t.values.titleHighlight}</span>
          </h2>

          <p
            className="mb-6 font-yeseva"
            style={{ fontSize: "clamp(18px, 1.5vw, 22px)", color: "#000000" }}
          >
            {t.values.subtitle}
          </p>

          <ul
            className="space-y-4 text-black w-full"
            style={{ fontSize: "clamp(15px, 1.25vw, 18px)", lineHeight: "1.8" }}
          >
            <li className="flex gap-3 items-start">
              <span className="text-[#C8102E] text-xl font-bold flex-shrink-0">•</span>
              <span>
                <span className="font-semibold">{t.values.item1Bold}</span> {t.values.item1Text}
              </span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-[#C8102E] text-xl font-bold flex-shrink-0">•</span>
              <span>
                <span className="font-semibold">{t.values.item2Bold}</span> {t.values.item2Text}
              </span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-[#C8102E] text-xl font-bold flex-shrink-0">•</span>
              <span>
                <span className="font-semibold">{t.values.item3Bold}</span> {t.values.item3Text}
              </span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-[#C8102E] text-xl font-bold flex-shrink-0">•</span>
              <span>
                <span className="font-semibold">{t.values.item4Bold}</span> {t.values.item4Text}
              </span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-[#C8102E] text-xl font-bold flex-shrink-0">•</span>
              <span>
                <span className="font-semibold">{t.values.item5Bold}</span> {t.values.item5Text}
              </span>
            </li>
            <li className="flex gap-3 items-start font-semibold">
              <span className="text-[#C8102E] text-xl font-bold flex-shrink-0">•</span>
              <span>{t.values.item6Text}</span>
            </li>
          </ul>

          <div className="mt-8 p-6 bg-[#fdf5f5] border-l-4 border-[#C8102E] rounded-r-xl w-full">
            <p className="font-bold text-[#C8102E] text-base sm:text-lg leading-snug">
              {t.values.bannerLine1}
            </p>
            <p className="font-medium text-black text-sm sm:text-base mt-2">
              {t.values.bannerLine2}
            </p>
          </div>
        </div>
      </section>

      {/* BRAND SECTION */}
      <section className="px-5 py-8 sm:px-[4vw] sm:py-[6vh]">
        <div className="mx-auto w-full max-w-[1100px] flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-[6vw] text-center sm:text-left">
          <div className="flex justify-center sm:justify-start flex-shrink-0 items-center">
            <img src={abtLogo} alt={t.brand.logoAlt} className="w-[150px] sm:w-[300px] h-auto" />
          </div>

          <div className="w-full flex-1">
            <h2 className="font-yeseva text-black leading-tight">
              <span className="font-sans" style={{ fontSize: "clamp(1.5rem, 3.5vw, 2rem)" }}>{t.brand.titlePrefix} </span>
              <span
                style={{
                  color: "#C8102E",
                  fontWeight: 400,
                  fontSize: "clamp(1.8rem, 3vw, 2.4rem)",
                }}
              >
                {t.brand.titleHighlight}
              </span>
            </h2>

            <p
              className="mt-[2vh] text-black"
              style={{ fontSize: "clamp(0.95rem, 1.2vw, 1.25rem)", lineHeight: "1.75" }}
            >
              {t.brand.mission}
            </p>
          </div>
        </div>
      </section>

      {/* TRUST SECTION */}
      <section className="bg-gradient-to-b from-white via-[#fdf5f5] to-white px-4 py-10 text-center sm:px-6 sm:py-16 lg:px-10">
        <div className="mx-auto w-full max-w-[1100px]">
          <h2 className="text-2xl sm:text-3xl font-normal font-sans text-black">
            {t.trust.titlePrefix}{" "}
            <span className="font-yeseva text-[#C8102E] font-normal text-3xl sm:text-4xl">
              {t.trust.titleHighlight}
            </span>{" "}
            {t.trust.titleSuffix}
          </h2>

          <p className="mx-auto mb-8 mt-3 max-w-2xl text-sm sm:text-base text-gray-600 sm:mb-10">
            {t.trust.subtitle}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:gap-7">
            {[
              {
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 text-[#C8102E]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                ),
                title: t.trust.cards.verified.title,
                desc: t.trust.cards.verified.desc,
              },
              {
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 text-[#C8102E]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                ),
                title: t.trust.cards.secure.title,
                desc: t.trust.cards.secure.desc,
              },
              {
                icon: <Users className="w-6 h-6 text-[#C8102E]" />,
                title: t.trust.cards.caste.title,
                desc: t.trust.cards.caste.desc,
              },
              {
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 text-[#C8102E]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                ),
                title: t.trust.cards.transparent.title,
                desc: t.trust.cards.transparent.desc,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-7 text-left"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-red-50 rounded-2xl flex items-center justify-center mb-4 sm:mb-5">
                  {item.icon}
                </div>

                <h3 className="text-base sm:text-lg font-normal text-gray-900 mb-2">{item.title}</h3>

                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAROUSEL SECTION */}
      <section className="pb-3 pt-6 sm:py-[2vh] w-full overflow-hidden">
        <div
          ref={wrapperRef}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="w-full overflow-hidden"
        >
          <div
            ref={trackRef}
            style={{
              display: "flex",
              gap: "1vw",
              width: "100%",
              flexWrap: "nowrap",
              willChange: "transform",
            }}
          >
            {loopImages.map((img, i) => (
              <div
                key={`${i}-${img}`}
                className="shrink-0 grow-0 basis-[calc((100%-1vw)/2)] sm:basis-[calc((100%-3vw)/4)]"
                style={{
                  height: "clamp(140px, 38vw, 300px)",
                  minHeight: "140px",
                  borderRadius: "max(12px, 1vw)",
                  overflow: "hidden",
                }}
              >
                <img
                  src={img}
                  alt={`${t.carousel.imageAlt} ${(i % allImages.length) + 1}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center gap-[1.5vw] mt-[2vh]">
          <button
            type="button"
            onClick={handlePrev}
            aria-label={t.carousel.prev}
            style={{ width: "4vw", height: "4vw", minWidth: "36px", minHeight: "36px" }}
            className="rounded-full border border-gray-400 text-gray-600 hover:bg-gray-100 transition flex items-center justify-center text-[1.4vw] cursor-pointer"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label={t.carousel.next}
            style={{ width: "4vw", height: "4vw", minWidth: "36px", minHeight: "36px" }}
            className="rounded-full border border-gray-400 text-gray-600 hover:bg-gray-100 transition flex items-center justify-center text-[1.4vw] cursor-pointer"
          >
            ›
          </button>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="mx-auto w-full max-w-[1100px] px-4 pb-10 pt-8 sm:px-[4vw] sm:py-[6vh]">
        <h2
          className="text-center font-sans text-black"
          style={{ fontSize: "clamp(22px, 2vw, 40px)", lineHeight: "1.3" }}
        >
          <span
            className="font-yeseva font-normal text-[#C8102E]"
            style={{ fontSize: "clamp(28px, 2.6vw, 52px)" }}
          >
            {t.faq.titleHighlight}
          </span>{" "}
          {t.faq.titleSuffix}
        </h2>

        <div className="mt-6 sm:mt-[4vh] flex flex-col gap-[2vh]">
          {faqItems.map((item, i) => (
            <FAQItem key={i} question={item.question} answer={item.answer} />
          ))}
        </div>
      </section>
    </main>
  );
};

export default AboutPage;
