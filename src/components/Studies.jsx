import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { fadeIn } from "../variants";
import { useLanguage } from "../context/LanguageContext";

const studiesContent = {
  fi: {
    title: "Opintoni ja koulutukseni",
    cards: [
      {
        title: "Liiketoiminnan perustutkinto, merkonomi",
        school: "Koulutuskeskus Sedu, Seinäjoki",
        textBefore: "Valmistuessani minulle myönnettiin ",
        highlight: "stipendi",
        textAfter: " Touko Saaren säätiöltä.",
      },
      {
        title: "Puolustusvoimat, Varusmiespalvelus",
        school: "Tykistöprikaati, Niinisalo",
        text: "Olen viestintään erikoistunut koulutettu sotilas. Palveluksessa vahvistuivat tekniset taidot, strateginen ajattelu, tiimityö ja ongelmanratkaisu.",
      },
      {
        title: "Visuaalinen suunnittelija, Kulttuurituotanto",
        school: "SeAMK, Seinäjoen ammattikorkeakoulu",
        note: "Siirryin Vaasan ammattikorkeakouluun jatkamaan opintojani.",
      },
      {
        title: "Tietojenkäsittelyn tradenomi (BBA)",
        school: "VAMK – Vaasan ammattikorkeakoulu",
        textBefore: "Suoritin opinnot menestyksekkäästi keskiarvolla ",
        highlight: "3.64/5.0.",
        curriculumLink: "Tutustu koulumme opetussuunnitelmaan",
      },
    ],
  },
  en: {
    title: "My studies and education",
    cards: [
      {
        title: "Vocational Qualification in Business and Administration",
        school: "Koulutuskeskus Sedu, Seinäjoki",
        textBefore: "Upon graduating, I was awarded a ",
        highlight: "scholarship",
        textAfter: " from the Touko Saari Foundation.",
      },
      {
        title: "Finnish Defence Forces, Military Service",
        school: "Artillery Brigade, Niinisalo",
        text: "I am a communications-trained soldier. During service, I strengthened my technical skills, strategic planning, teamwork and problem solving.",
      },
      {
        title: "Visual Designer, Cultural Production",
        school: "SeAMK, Seinäjoen ammattikorkeakoulu",
        note: "I transferred to Vaasa University of Applied Sciences to continue my studies.",
      },
      {
        title: "IT Bachelor of Business Administration",
        school: "VAMK – Vaasa University of Applied Sciences",
        textBefore: "Completed my studies with a GPA of ",
        highlight: "3.64/5.0.",
        curriculumLink: "Review our school's curriculum",
      },
    ],
  },
};

const baseCardShadow =
  "0 16px 38px rgba(29, 41, 71, 0.1), 0 4px 14px rgba(30, 58, 95, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.78)";

const hoverCardShadow =
  "0 0 26px rgba(99, 102, 241, 0.16), 0 20px 44px rgba(29, 41, 71, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)";

const StudyCard = ({ direction, delay = 0.25, reduceMotion, children }) => {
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
      variants={fadeIn(direction, delay)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.25 }}
      className="mx-auto flex w-full text-center"
    >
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
        className="card group relative flex w-full flex-col justify-between overflow-hidden px-6 py-7 text-center backdrop-blur-md"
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
    </motion.div>
  );
};

const Studies = () => {
  const { lang } = useLanguage();
  const t = studiesContent[lang] || studiesContent.fi;
  const reduceMotion = useReducedMotion();

  return (
    <section className="section" id="studies">
      <div className="container mx-auto mt-[100px] flex-none">
        <div className="flex flex-col lg:flex-none lg:items-center">
          <div className="w-full flex-1">
            <h1 className="text-gradient mb-16 text-center text-[30px] font-bold uppercase lg:text-[36px]">
              {t.title}
            </h1>
            <div className="grid grid-cols-1 gap-6 p-4 text-center md:grid-cols-2 xl:grid-cols-4 xl:gap-8">
              {/* Kortti 1: Sedu */}
              <StudyCard direction="right" delay={0.25} reduceMotion={reduceMotion}>
                <div className="space-y-3">
                  <h3 className="ptx text-xl font-semibold leading-snug lg:text-2xl">
                    {t.cards[0].title}
                  </h3>
                  <p className="ptx text-sm font-semibold uppercase tracking-wide opacity-80">
                    {t.cards[0].school}
                  </p>
                  <p className="ctext mx-auto max-w-xs text-base leading-relaxed sm:text-[1.05rem]">
                    {t.cards[0].textBefore}
                    <span className="ptx2 font-semibold">
                      {t.cards[0].highlight}
                    </span>
                    {t.cards[0].textAfter}
                  </p>
                </div>
              </StudyCard>

              {/* Kortti 2: Armeija */}
              <StudyCard direction="right" delay={0.25} reduceMotion={reduceMotion}>
                <div className="space-y-3">
                  <h3 className="ptx text-xl font-semibold leading-snug lg:text-2xl">
                    {t.cards[1].title}
                  </h3>
                  <p className="ptx text-sm font-semibold uppercase tracking-wide opacity-80">
                    {t.cards[1].school}
                  </p>
                  <p className="ctext mx-auto max-w-xs text-base leading-relaxed sm:text-[1.05rem]">
                    {t.cards[1].text}
                  </p>
                </div>
              </StudyCard>

              {/* Kortti 3: SeAMK */}
              <StudyCard direction="left" delay={0.25} reduceMotion={reduceMotion}>
                <div className="space-y-3">
                  <h3 className="ptx text-xl font-semibold leading-snug lg:text-2xl">
                    {t.cards[2].title}
                  </h3>
                  <p className="ptx text-sm font-semibold uppercase tracking-wide opacity-80">
                    {t.cards[2].school}
                  </p>
                  <p className="ctext mx-auto max-w-xs text-base italic leading-relaxed opacity-90 sm:text-[1.05rem]">
                    {t.cards[2].note}
                  </p>
                </div>
              </StudyCard>

              {/* Kortti 4: VAMK */}
              <StudyCard direction="left" delay={0.25} reduceMotion={reduceMotion}>
                <div className="space-y-3">
                  <h3 className="ptx text-xl font-semibold leading-snug lg:text-2xl">
                    {t.cards[3].title}
                  </h3>
                  <p className="ptx text-sm font-semibold uppercase tracking-wide opacity-80">
                    {t.cards[3].school}
                  </p>
                  <p className="ctext mx-auto max-w-xs text-base leading-relaxed sm:text-[1.05rem]">
                    {t.cards[3].textBefore}
                    <span className="ptx2 font-semibold">
                      {t.cards[3].highlight}
                    </span>
                  </p>
                </div>
                <div className="mt-5 pt-1">
                  <a
                    className="ptx inline-block cursor-pointer text-sm font-semibold underline decoration-[#2aa3b8]/60 underline-offset-4 transition hover:text-[#2aa3b8]"
                    href="https://ops.vamk.fi/fi/TK/2020/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t.cards[3].curriculumLink}
                  </a>
                </div>
              </StudyCard>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Studies;