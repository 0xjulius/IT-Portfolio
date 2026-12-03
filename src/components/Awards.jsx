// src/components/Awards.jsx
import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { awardsContent } from "../data/awardsData";

const baseCardShadow =
  "0 16px 38px rgba(29, 41, 71, 0.1), 0 4px 14px rgba(30, 58, 95, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.78)";

const hoverCardShadow =
  "0 0 26px rgba(99, 102, 241, 0.16), 0 20px 44px rgba(29, 41, 71, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)";

const InteractiveAwardCard = ({
  image,
  title,
  issuedBy,
  desc,
  link,
  moreText,
  underlineWhenClosed = false,
  reduceMotion,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 35 });

  const handlePointerMove = (e) => {
    if (reduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100),
    );
    const y = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / rect.height) * 100),
    );
    setSpot({ x, y });
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onHoverStart={() => !reduceMotion && setHovered(true)}
      onHoverEnd={() => {
        setHovered(false);
        setSpot({ x: 50, y: 35 });
      }}
      initial={{ boxShadow: baseCardShadow }}
      animate={
        reduceMotion
          ? { boxShadow: baseCardShadow }
          : hovered
            ? {
                y: -2,
                rotateX: ((50 - spot.y) / 50) * 2.5,
                rotateY: ((spot.x - 50) / 50) * 2.5,
                boxShadow: hoverCardShadow,
              }
            : {
                y: 0,
                rotateX: 0,
                rotateY: 0,
                boxShadow: baseCardShadow,
              }
      }
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1000 }}
      className="card group relative m-0 w-full overflow-hidden p-4 backdrop-blur-md sm:p-6 lg:p-8"
    >
      {!reduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500"
          style={{
            opacity: hovered ? 0.55 : 0,
            background: `radial-gradient(460px circle at ${spot.x}% ${spot.y}%, rgba(255, 255, 255, 0.42), rgba(99, 102, 241, 0.16) 42%, transparent 74%)`,
          }}
        />
      )}

      <div className="relative z-10">
        <div
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex cursor-pointer items-center justify-between gap-3"
        >
          <div className="flex min-w-0 items-center gap-3 sm:gap-6">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-gray-200/60 bg-white/60 p-1 shadow-sm sm:h-28 sm:w-28">
              <img
                src={image}
                alt={title}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 text-left">
              <h2 className="ptx text-lg font-extrabold leading-snug sm:text-2xl">
                {underlineWhenClosed && link && !isOpen ? (
                  <span className="underline">{title}</span>
                ) : (
                  title
                )}
              </h2>
              {issuedBy && (
                <p className="ptx2 mt-1 text-xs font-semibold opacity-90 sm:text-base">
                  {issuedBy}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            aria-expanded={isOpen}
            className="text-md shrink-0 p-2 text-black/50 focus:outline-none"
          >
            <FontAwesomeIcon
              icon={faChevronDown}
              className={`transform transition-transform duration-300 ${
                isOpen ? "rotate-180" : "rotate-0"
              }`}
            />
          </button>
        </div>

        <div
          className={`grid transition-all duration-300 ease-in-out ${
            isOpen ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="space-y-2 pl-0 text-left sm:pl-[112px] lg:pl-0">
              <div className="ctext text-base font-medium leading-relaxed opacity-95 sm:text-lg lg:text-xl">
                {desc}
              </div>
              {link && moreText && (
                <div>
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className="ptx2 mt-2 inline-block text-base font-bold hover:underline sm:text-lg"
                  >
                    {moreText} &rarr;
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const AwardCard = ({ image, title, issuedBy, desc, reduceMotion }) => (
  <InteractiveAwardCard
    image={image}
    title={title}
    issuedBy={issuedBy}
    desc={desc}
    reduceMotion={reduceMotion}
  />
);

const HonorCard = ({
  image,
  title,
  link,
  issuedBy,
  desc,
  moreText,
  reduceMotion,
}) => (
  <InteractiveAwardCard
    image={image}
    title={title}
    link={link}
    issuedBy={issuedBy}
    desc={desc}
    moreText={moreText}
    underlineWhenClosed
    reduceMotion={reduceMotion}
  />
);

const Awards = () => {
  const { lang } = useLanguage();
  const t = awardsContent[lang] || awardsContent.fi;
  const reduceMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6" id="awards">
      <h1 className="text-gradient mb-6 text-center text-2xl font-bold uppercase sm:mb-8 sm:text-[30px] lg:text-[36px]">
        {t.certificatesTitle}
      </h1>

      {/* Sertifikaatit */}
      <div className="grid grid-cols-1 items-start gap-x-6 gap-y-4 sm:gap-y-6 lg:grid-cols-2">
        {t.certificates.map((cert, index) => (
          <AwardCard
            key={index}
            image={cert.image}
            title={cert.title}
            issuedBy={cert.issuedBy}
            desc={cert.desc}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>

      <h1 className="text-gradient mb-6 mt-12 text-center text-2xl font-bold uppercase sm:mb-8 sm:mt-[100px] sm:text-[30px] lg:text-[36px]">
        {t.honorsTitle}
      </h1>

      {/* Kunniamaininnat */}
      <div className="grid grid-cols-1 items-start gap-x-6 gap-y-4 sm:gap-y-6 lg:grid-cols-2">
        {t.honors.map((honor, index) => (
          <HonorCard
            key={index}
            image={honor.image}
            title={honor.title}
            link={honor.link}
            issuedBy={honor.issuedBy}
            desc={honor.desc}
            moreText={honor.moreText}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </section>
  );
};

export default Awards;