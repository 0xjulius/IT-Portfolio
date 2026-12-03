import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCogs,
  faNetworkWired,
  faDatabase,
  faDesktop,
  faCode,
  faShieldAlt,
  faCloud,
  faServer,
  faMobileAlt,
  faBrain,
  faChevronDown,
} from "@fortawesome/free-solid-svg-icons";
import { useLanguage } from "../context/LanguageContext";

const skillsContent = {
  fi: {
    title: "Ammattitaito & Tekninen Osaaminen",
    skills: [
      {
        icon: faBrain,
        title: "Tekoäly & Automaatio",
        description:
          "Generatiivisen tekoälyn ja AI-työkalujen (LLM, Prompt Engineering, tekoälyavusteinen koodaus) hyödyntäminen työntekijän tuottavuuden ja kehitysprosessien tehostamisessa.",
      },
      {
        icon: faCode,
        title: "Web-kehitys",
        description:
          "Modernit web-teknologiat ja -viitekehykset: HTML5, CSS3, React, JavaScript, Node.js sekä DOM-manipulaatio.",
      },
      {
        icon: faCogs,
        title: "Käyttöjärjestelmät",
        description:
          "Monialustainen asiantuntemus eri käyttöjärjestelmien (Windows, macOS, Linux) hallinnasta, konfiguroinnista ja vianmäärityksestä.",
      },
      {
        icon: faNetworkWired,
        title: "Verkkoteknologiat",
        description:
          "Verkkoarkkitehtuurien, TCP/IP-protokollien, kytkimien, reitittimien sekä palomuuriratkaisujen vahva hallinta.",
      },
      {
        icon: faDatabase,
        title: "Tietokannat & DNS",
        description:
          "Tietokantojen hallinta ja ylläpito (SQL, MariaDB) sekä nimipalvelimien (DNS) ja verkkotunnusten hallinnointi.",
      },
      {
        icon: faCogs,
        title: "Ohjelmistohallinta",
        description:
          "Yritystason ohjelmistoympäristöjen asennukset, päivitykset, integraatiot sekä elinkaaren hallinta ja vianmääritys.",
      },
      {
        icon: faShieldAlt,
        title: "Tietoturva",
        description:
          "Tietoturvakäytäntöjen soveltaminen: salausmenetelmät, palomuurit, päätelaitteiden suojaus ja varmuuskopiointiratkaisut.",
      },
      {
        icon: faCloud,
        title: "Pilvipalvelut & Identiteetit",
        description:
          "Pilvi-infrastruktuurien (Microsoft Azure) perusteet sekä identiteetin- ja pääsynhallinta (Active Directory / Entra ID).",
      },
      {
        icon: faServer,
        title: "Virtualisointi",
        description:
          "Kone- ja palvelinvirtualisointiratkaisujen hyödyntäminen ja hallinta (VMware, VirtualBox).",
      },
      {
        icon: faMobileAlt,
        title: "Mobiiliympäristöt",
        description:
          "Päätelaitteiden, erityisesti iOS-ympäristöjen, tekninen tuki, konfigurointi ja ongelmanratkaisu.",
      },
      {
        icon: faShieldAlt,
        title: "Laitteistotekniikka",
        description:
          "Tietokonekomponenttien diagnostiikka, laitteistotason vianmääritys, päivitykset sekä fyysiset huoltotyöt.",
      },
      {
        icon: faDesktop,
        title: "VPN & Tietoliikennesuojaus",
        description:
          "Etäyhteyksien ja tietoliikenteen suojaaminen virtuaalisilla erillisverkoilla (VPN) ja turvallisilla tunnelointiprotokollilla.",
      },
    ],
  },
  en: {
    title: "Professional Skills",
    skills: [
      {
        icon: faBrain,
        title: "AI & Automation Tools",
        description:
          "Leveraging Generative AI, LLMs, prompt engineering, and AI-assisted development techniques to optimize workflows and boost productivity.",
      },
      {
        icon: faCode,
        title: "Web Development",
        description:
          "Proficiency in modern web technologies and frameworks: HTML5, CSS3, React, JavaScript, Node.js, and DOM manipulation.",
      },
      {
        icon: faCogs,
        title: "Operating Systems",
        description:
          "Cross-platform expertise in administration, configuration, and troubleshooting for Windows, macOS, and Linux environments.",
      },
      {
        icon: faNetworkWired,
        title: "Networking",
        description:
          "Strong understanding of network architecture, TCP/IP protocols, switches, routers, and enterprise firewalls.",
      },
      {
        icon: faDatabase,
        title: "Databases & DNS",
        description:
          "Database administration (SQL, MariaDB) along with domain management and DNS configuration.",
      },
      {
        icon: faCogs,
        title: "Software Management",
        description:
          "End-to-end management of software applications: installation, deployment, configuration, lifecycle maintenance, and troubleshooting.",
      },
      {
        icon: faShieldAlt,
        title: "Cybersecurity",
        description:
          "Implementation of core cybersecurity practices: encryption protocols, firewalls, endpoint protection, and data backup solutions.",
      },
      {
        icon: faCloud,
        title: "Cloud & Identity Services",
        description:
          "Fundamentals of cloud infrastructure (Microsoft Azure) alongside Identity and Access Management (Active Directory / Entra ID).",
      },
      {
        icon: faServer,
        title: "Virtualization",
        description:
          "Hands-on experience deploying and managing virtualized environments with VMware and VirtualBox.",
      },
      {
        icon: faMobileAlt,
        title: "Mobile Environments",
        description:
          "Technical support, device configuration, and issue resolution for mobile ecosystems, focusing on iOS.",
      },
      {
        icon: faShieldAlt,
        title: "Hardware Engineering",
        description:
          "Diagnostic troubleshooting at the component level, hardware upgrades, assembly, and physical maintenance.",
      },
      {
        icon: faDesktop,
        title: "VPN & Secure Connections",
        description:
          "Securing remote access and encrypted data transfer through Virtual Private Networks (VPN) and secure protocols.",
      },
    ],
  },
};

const baseCardShadow =
  "0 16px 38px rgba(29, 41, 71, 0.1), 0 4px 14px rgba(30, 58, 95, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.78)";

const hoverCardShadow =
  "0 0 26px rgba(99, 102, 241, 0.16), 0 20px 44px rgba(29, 41, 71, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)";

const InteractiveSkillCard = ({ reduceMotion, className = "", children }) => {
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
      className={`card group relative overflow-hidden backdrop-blur-md ${className}`}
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
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};

// Mobiilin harmonikkarivi
const MobileSkillItem = ({ icon, title, description }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-white/20 transition-colors last:border-none">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex cursor-pointer items-center justify-between gap-3 px-6 py-5 transition-colors hover:bg-indigo-500/10 sm:px-8"
      >
        <h3 className="ptx flex min-w-0 flex-1 items-center truncate text-xl font-semibold">
          <span className="mr-3 flex w-8 flex-shrink-0 justify-center">
            <FontAwesomeIcon icon={icon} fixedWidth className="text-xl" />
          </span>
          <span className="truncate">{title}</span>
        </h3>
        <FontAwesomeIcon
          icon={faChevronDown}
          className={`flex-shrink-0 text-lg text-black/50 transition-transform duration-300 ease-in-out ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen
            ? "grid-rows-[1fr] pb-6 opacity-100"
            : "grid-rows-[0fr] pb-0 opacity-0"
        }`}
      >
        <div className="overflow-hidden px-6 sm:px-8">
          <p className="ctext pt-1 text-lg font-medium leading-relaxed sm:text-xl">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

// Työpöydän kortti
const DesktopSkillItem = ({ icon, title, description }) => (
  <div className="flex h-full flex-col rounded-3xl border border-transparent p-4 transition-all duration-300 hover:scale-[1.02] hover:border-white/60 hover:bg-white/25">
    <h3 className="ptx mb-2 flex items-center text-xl font-semibold xl:text-2xl">
      <FontAwesomeIcon icon={icon} fixedWidth className="mr-2 flex-shrink-0" />
      <span>{title}</span>
    </h3>
    <p className="ctext text-base font-semibold leading-relaxed xl:text-lg">
      {description}
    </p>
  </div>
);

const Skills = () => {
  const { lang } = useLanguage();
  const t = skillsContent[lang] || skillsContent.fi;
  const reduceMotion = useReducedMotion();

  return (
    <section className="section" id="skills">
      <div className="container mx-auto mb-10 mt-20 px-4">
        <h2 className="text-gradient mb-10 text-center text-[30px] font-bold uppercase text-4xl lg:text-center lg:text-[36px]">
          {t.title}
        </h2>

        {/* MOBIILIN HARMONIKKA (Näkyy puhelimilla & pienillä tableteilla < 1024px) */}
        <InteractiveSkillCard
          reduceMotion={reduceMotion}
          className="mx-auto flex max-w-5xl flex-col lg:hidden"
        >
          {t.skills.map((skill, index) => (
            <MobileSkillItem
              key={index}
              icon={skill.icon}
              title={skill.title}
              description={skill.description}
            />
          ))}
        </InteractiveSkillCard>

        {/* TYÖPÖYDÄN RESPONSIVINEN GRID (2 saraketta lg-näytöllä, 4 saraketta xl-näytöllä) */}
        <InteractiveSkillCard
          reduceMotion={reduceMotion}
          className="hidden p-4 lg:block"
        >
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {t.skills.map((skill, index) => (
              <DesktopSkillItem
                key={index}
                icon={skill.icon}
                title={skill.title}
                description={skill.description}
              />
            ))}
          </div>
        </InteractiveSkillCard>
      </div>
    </section>
  );
};

export default Skills;