import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  faCamera,
  faPalette,
  faChevronDown,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useLanguage } from "../context/LanguageContext";

const galleryContent = {
  fi: {
    visualTitle: "Visuaalinen Suunnittelu",
    visualDesc1: "Vaikuttavien ",
    visualSpan1: "visuaalisten elämysten",
    visualDesc2: " luominen on yksi intohimoistani. Minua on aina kiehtonut ",
    visualSpan2: "käyttöliittymäsuunnittelu, brändäys ja kuvitus",
    visualDesc3: " – ideoiden tuominen eloon ",
    visualSpan3: "värien, muotojen ja typografian",
    visualDesc4:
      " avulla tekee tuotteista paitsi kauniita, myös intuitiivisia käyttää.",
    visualLink: "Katso työnäytteet",

    photoTitle: "Valokuvaus",
    photoDesc1: "Yli 10 vuoden kokemus ",
    photoSpan1: "valokuvauksesta",
    photoDesc2:
      " tuo uniikin näkökulman myös digitaalisten tuotteiden suunnitteluun. Ymmärrys valosta, sommittelusta ja visuaalisesta tasapainosta vahvistaa ",
    photoSpan2: "luovuuttani",
    photoDesc3: " sekä tarkkaa ",
    photoSpan3: "yksityiskohtien huomioimista",
    photoDesc4: " kaikessa tekemisessäni.",
    photoLink: "Tutustu valokuvagalleriaan",
  },
  en: {
    visualTitle: "Visual Design",
    visualDesc1: "Creating impactful ",
    visualSpan1: "visual experiences",
    visualDesc2: " is one of my core passions. I am deeply engaged in ",
    visualSpan2: "UI design, branding, and illustration",
    visualDesc3: " - bringing ideas to life through ",
    visualSpan3: "color theory, geometry, and typography",
    visualDesc4: " to deliver both engaging and intuitive digital interfaces.",
    visualLink: "View my work",

    photoTitle: "Photography & Media Production",
    photoDesc1: "Over a decade of experience in ",
    photoSpan1: "photography",
    photoDesc2:
      " brings a unique aesthetic perspective to my tech stack. A strong eye for composition, lighting, and balance enhances my ",
    photoSpan2: "creative direction",
    photoDesc3: " and rigorous ",
    photoSpan3: "attention to detail",
    photoDesc4: " across all visual media.",
    photoLink: "Check out my gallery",
  },
};

const baseCardShadow =
  "0 16px 38px rgba(29, 41, 71, 0.1), 0 4px 14px rgba(30, 58, 95, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.78)";

const hoverCardShadow =
  "0 0 26px rgba(99, 102, 241, 0.16), 0 20px 44px rgba(29, 41, 71, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)";

const GalleryCard = ({ reduceMotion, children }) => {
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
    <div className="flex w-full items-start lg:w-[calc(50%-20px)]">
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
        className="card ctext group relative mx-auto flex w-full flex-col justify-between overflow-hidden px-7 py-8 text-left backdrop-blur-md sm:px-10 sm:py-10"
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
        <div className="relative z-10 flex h-full flex-col justify-between">
          {children}
        </div>
      </motion.div>
    </div>
  );
};

const Gallery = () => {
  const { lang } = useLanguage();
  const t = galleryContent[lang] || galleryContent.fi;
  const reduceMotion = useReducedMotion();

  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  );

  const [visualExpanded, setVisualExpanded] = useState(isDesktop);
  const [photoExpanded, setPhotoExpanded] = useState(isDesktop);

  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <section className="Gallery mb-60 flex justify-center">
      <div className="mx-auto max-w-[800px] px-5 pt-5 text-center lg:max-w-[1200px]">
        <div className="flex flex-wrap justify-center gap-10">
          {/* Visual Design Card */}
          <GalleryCard reduceMotion={reduceMotion}>
            <div>
              <button
                type="button"
                aria-expanded={visualExpanded}
                onClick={() => setVisualExpanded((prev) => !prev)}
                className="ptx group flex w-full cursor-pointer items-center justify-between gap-3 text-xl font-semibold focus:outline-none sm:text-2xl"
              >
                <div className="flex items-center gap-3 text-left">
                  <FontAwesomeIcon
                    icon={faPalette}
                    className="flex-shrink-0 text-[#2a6f97]"
                  />
                  <span>{t.visualTitle}</span>
                </div>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`flex-shrink-0 text-base text-black/50 transition-transform duration-300 ${
                    visualExpanded ? "rotate-180" : "rotate-0"
                  }`}
                />
              </button>

              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  visualExpanded
                    ? "mt-5 grid-rows-[1fr] opacity-100"
                    : "mt-0 grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="mx-auto max-w-md text-center text-base font-normal leading-relaxed sm:text-lg">
                    {t.visualDesc1}
                    <span className="ptx2 font-semibold">{t.visualSpan1}</span>
                    {t.visualDesc2}
                    <span className="ptx2 font-semibold">{t.visualSpan2}</span>
                    {t.visualDesc3}
                    <span className="ptx2 font-semibold">{t.visualSpan3}</span>
                    {t.visualDesc4}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <a
                href="https://behance.net/juliusaalto"
                rel="noreferrer"
                className="ptx2 inline-block text-xl font-bold underline decoration-[#2aa3b8]/60 underline-offset-4 transition hover:text-[#2aa3b8] hover:no-underline sm:text-2xl"
                target="_blank"
              >
                {t.visualLink}
              </a>
            </div>
          </GalleryCard>

          {/* Photography Card */}
          <GalleryCard reduceMotion={reduceMotion}>
            <div>
              <button
                type="button"
                aria-expanded={photoExpanded}
                onClick={() => setPhotoExpanded((prev) => !prev)}
                className="ptx group flex w-full cursor-pointer items-center justify-between gap-3 text-xl font-semibold focus:outline-none sm:text-2xl"
              >
                <div className="flex items-center gap-3 text-left">
                  <FontAwesomeIcon
                    icon={faCamera}
                    className="flex-shrink-0 text-[#2a6f97]"
                  />
                  <span className="leading-snug">{t.photoTitle}</span>
                </div>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`flex-shrink-0 text-base text-black/50 transition-transform duration-300 ${
                    photoExpanded ? "rotate-180" : "rotate-0"
                  }`}
                />
              </button>

              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  photoExpanded
                    ? "mt-5 grid-rows-[1fr] opacity-100"
                    : "mt-0 grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="mx-auto max-w-md text-center text-base font-normal leading-relaxed sm:text-lg">
                    {t.photoDesc1}
                    <span className="ptx2 font-semibold">{t.photoSpan1}</span>
                    {t.photoDesc2}
                    <span className="ptx2 font-semibold">{t.photoSpan2}</span>
                    {t.photoDesc3}
                    <span className="ptx2 font-semibold">{t.photoSpan3}</span>
                    {t.photoDesc4}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <a
                href="https://visionbyjulius.vercel.app/"
                rel="noreferrer"
                className="ptx2 inline-block text-xl font-bold underline decoration-[#2aa3b8]/60 underline-offset-4 transition hover:text-[#2aa3b8] hover:no-underline sm:text-2xl"
                target="_blank"
              >
                {t.photoLink}
              </a>
            </div>
          </GalleryCard>
        </div>
      </div>
    </section>
  );
};

export default Gallery;
