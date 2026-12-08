import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExternalLinkAlt } from "@fortawesome/free-solid-svg-icons";

const thesisContent = {
  fi: {
    title: "Opinnäytetyö",
    subtitle: "Ammattikorkeakoulututkinnon lopputyö",
    linkText: "Lue opinnäytetyö",
    projectName: "Sytytä kynttilä -WordPress-lisäosan kehittäminen",
    linkUrl: "https://bit.ly/43pT6JA",
    p1: "Kehitin opinnäytetyönäni ’Sytytä kynttilä’ -WordPress-lisäosan, joka mahdollistaa virtuaalisten muistokynttilöiden sytyttämisen Lumivaarassa menehtyneiden läheisten muistolle.",
    p2: "Sain työlleni arvosanan 5/5. Tämä projekti oli tärkeä askel teknisessä ja ammatillisessa kehityksessäni, ja se opetti syvällisesti käyttäjälähtöisestä sovelluskehityksestä.",
  },
  en: {
    title: "Thesis",
    subtitle: "University of Applied Sciences Degree Project",
    linkText: "Read thesis",
    projectName: "Development of Light a Candle -plugin for WordPress",
    linkUrl: "https://bit.ly/43pT6JA",
    p1: "For my thesis, I developed the ’Light a Candle’ WordPress plugin, which provides an intuitive platform for users to light virtual memorial candles for their loved ones from Lumivaara.",
    p2: "Graded with the highest score (5/5), this project was a significant milestone in my professional growth, deepening my expertise in modern web development and user experience.",
  },
};

const baseCardShadow =
  "0 16px 38px rgba(29, 41, 71, 0.1), 0 4px 14px rgba(30, 58, 95, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.78)";

const hoverCardShadow =
  "0 0 26px rgba(99, 102, 241, 0.16), 0 20px 44px rgba(29, 41, 71, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)";

const Thesis = () => {
  const { lang } = useLanguage();
  const t = thesisContent[lang] || thesisContent.fi;
  const reduceMotion = useReducedMotion();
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
    <section className="schoolThesis mb-20">
      <div className="mx-auto mt-[80px] max-w-[700px] px-5 pt-10 text-center lg:max-w-[950px]">
        {/* Otsikko */}
        <h1 className="text-gradient mb-3 flex items-center justify-center gap-3 text-[30px] font-bold uppercase lg:text-[36px]">
          {t.title}
        </h1>
        <p className="ptx2 mb-8 text-sm font-medium uppercase tracking-wider sm:text-base">
          {t.subtitle}
        </p>

        {/* Kortti */}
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
          className="card group relative mx-auto flex flex-col gap-6 overflow-hidden p-6 text-center backdrop-blur-md sm:p-10"
        >
          {/* Kursoria seuraava hehku */}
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

          <div className="relative z-10 flex flex-col gap-6">
            {/* Projektin nimi / otsikko sisällä */}
            <div>
              <h3 className="ptx text-xl font-bold leading-snug sm:text-2xl lg:text-3xl">
                {t.projectName}
              </h3>
            </div>

            {/* Leipätekstit */}
            <div className="ctext space-y-4 text-base font-medium leading-relaxed opacity-95 sm:text-lg lg:text-xl">
              <p>{t.p1}</p>
              <p>{t.p2}</p>
            </div>

            {/* Painike */}
            <div className="pt-2">
              <a
                href={t.linkUrl}
                target="_blank"
                rel="noreferrer"
                className="group/btn inline-flex items-center justify-center gap-2.5 rounded-full border border-[#ecfccb] bg-gradient-to-r from-[#e6fc68] via-[#d2f538] to-[#bce820] px-6 py-3 text-base font-bold text-[#152036] shadow-lg shadow-lime-500/20 transition duration-300 hover:scale-105 hover:brightness-105 hover:shadow-lime-500/35"
              >
                <span>{t.linkText}</span>
                <FontAwesomeIcon
                  icon={faExternalLinkAlt}
                  className="shrink-0 text-sm transition-transform duration-300 group-hover/btn:translate-x-0.5"
                />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Thesis;