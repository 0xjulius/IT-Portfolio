import React, { useState, useEffect } from "react";
import { FaArrowUp } from "react-icons/fa";

// Ylös-nappi aktivoituu hieman myöhemmin kuin kielipainike väistyy (300 px),
// jolloin painikkeet vaihtuvat peräkkäin eivätkä ole yhtä aikaa näkyvissä.
const SHOW_AFTER = 450;

// Piilotetaan nappi, kun sivun loppuun on tätä vähemmän pikseleitä,
// ettei se peitä sivun alareunan sisältöä (esim. seuraava projekti -kortti).
const HIDE_NEAR_BOTTOM = 300;

const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      const scrolledEnough = window.scrollY > SHOW_AFTER;
      const distanceToBottom =
        document.documentElement.scrollHeight -
        (window.scrollY + window.innerHeight);
      setIsVisible(scrolledEnough && distanceToBottom > HIDE_NEAR_BOTTOM);
    };

    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });
    window.addEventListener("resize", toggleVisibility);
    return () => {
      window.removeEventListener("scroll", toggleVisibility);
      window.removeEventListener("resize", toggleVisibility);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Nappi pysyy aina DOM:ssa, jotta fade-in ja fade-out toimivat
  return (
    <button
      onClick={scrollToTop}
      aria-label="Scroll to top"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      className={`group/btn fixed bottom-10 right-10 z-50 cursor-pointer rounded-full border border-[#ecfccb] bg-gradient-to-r from-[#e6fc68] via-[#d2f538] to-[#bce820] p-4 lg:p-5 text-[#152036] shadow-lg shadow-lime-500/20 focus:outline-none transition-all duration-500 ease-in-out hover:scale-105 hover:brightness-105 hover:shadow-lime-500/35 active:scale-95 ${
        isVisible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-3 pointer-events-none"
      }`}
    >
      <FaArrowUp className="w-5 h-5" />
    </button>
  );
};

export default ScrollToTopButton;