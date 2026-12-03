import React from "react";
import { useLanguage } from "../context/LanguageContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub, faLinkedin } from "@fortawesome/free-brands-svg-icons";

const Footer = () => {
  const { lang = "fi" } = useLanguage() || {};

  return (
    <footer className="relative mt-16 pt-28 pb-16">
      {/* Häivyttyvä valkoinen hehku alhaalta ylöspäin ilman sivuleveyden venytystä */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-white/90 via-white/35 to-transparent blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 bottom-2 h-56 rounded-full bg-white/75 blur-3xl"
      />

      <div className="container relative z-10 mx-auto flex flex-col items-center justify-between gap-6 px-4 md:flex-row">
        <div className="flex items-center">
          <div className="flex items-center space-x-3 text-3xl">
            <a
              href="https://github.com/0xjulius"
              aria-label="GitHub"
              className="ptx flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-white/65 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:border-indigo-300/70 hover:bg-indigo-500/15 hover:text-[#16274d] hover:shadow-[0_0_16px_rgba(99,102,241,0.22)]"
              target="_blank"
              rel="noreferrer"
            >
              <FontAwesomeIcon icon={faGithub} />
            </a>
            <a
              href="https://www.linkedin.com/in/juliusaalto/"
              aria-label="LinkedIn"
              className="ptx flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-white/65 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:border-indigo-300/70 hover:bg-indigo-500/15 hover:text-[#16274d] hover:shadow-[0_0_16px_rgba(99,102,241,0.22)]"
              target="_blank"
              rel="noreferrer"
            >
              <FontAwesomeIcon icon={faLinkedin} />
            </a>
          </div>
        </div>

        <div className="ptx text-center text-base font-semibold sm:text-lg md:text-right">
          <p className="mb-2 leading-relaxed">
            {lang === "fi" ? "Ota yhteyttä: " : "Contact me: "}
            <a
              className="cursor-pointer underline decoration-[#2aa3b8]/70 underline-offset-4 transition-colors duration-200 hover:text-[#254d8a] hover:no-underline"
              href="mailto:contact@juliusaalto.com"
            >
              contact@juliusaalto.com
            </a>
            <br />
            <span className="ctext text-sm font-medium opacity-90 sm:text-base">
              {lang === "fi"
                ? "Kaikki sähköpostit ohjataan viipymättä oikealle vastaanottajalle."
                : "All emails are promptly directed to the appropriate recipient."}
            </span>
          </p>
          <p className="ctext text-sm font-medium opacity-85 sm:text-base">
            © {new Date().getFullYear()} - Julius Aalto.{" "}
            {lang === "fi"
              ? "Kaikki oikeudet pidätetään."
              : "All rights reserved."}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
