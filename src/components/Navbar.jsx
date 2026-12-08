import React, { useState, useEffect } from "react";
import { Link as ScrollLink, scroller } from "react-scroll";
import { useLocation, useNavigate, Link as RouterLink } from "react-router-dom";
import { AiOutlineMenu, AiOutlineClose } from "react-icons/ai";
import { useLanguage } from "../context/LanguageContext";

const navContent = {
  fi: {
    me: "Koti",
    studies: "Koulutus",
    projects: "Projektit",
    skills: "Osaaminen",
    accolades: "Sertifikaatit",
    blog: "Blogi",
  },
  en: {
    me: "Me",
    studies: "Studies",
    projects: "Projects",
    skills: "Skills",
    accolades: "Accolades",
    blog: "Blog",
  },
};

const navItems = [
  { id: "home", key: "me", type: "scroll" },
  { id: "studies", key: "studies", type: "scroll" },
  { id: "projects", key: "projects", type: "scroll" },
  { id: "skills", key: "skills", type: "scroll" },
  { id: "awards", key: "accolades", type: "scroll" },
  { id: "blog", key: "blog", type: "link", to: "/blog" },
];

const desktopNavItemClass =
  "font-semibold text-md sm:text-base xl:text-xl ptx py-1.5 px-4 rounded-full border border-transparent transition-all duration-300 ease-out cursor-pointer hover:scale-[1.03] hover:text-[1.06rem] xl:hover:text-[1.32rem] hover:text-[#152036] hover:bg-gradient-to-r hover:from-[#e6fc68]/95 hover:via-[#d2f538]/95 hover:to-[#bce820]/95 hover:border-[#ecfccb] hover:shadow-md hover:shadow-lime-500/20";

const mobileNavLinkClass =
  "mobile-glow-item group relative cursor-pointer block py-3.5 px-8 text-white/90 hover:text-[#e9ff6e] font-semibold tracking-wide transition-colors duration-300";

const Navbar = () => {
  const [nav, setNav] = useState(false);
  const { lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const t = navContent[lang] || navContent.fi;

  const toggleNav = () => setNav((prev) => !prev);

  useEffect(() => {
    if (nav) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [nav]);

  const handleNavClick = (targetId) => {
    setNav(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        scroller.scrollTo(targetId, {
          smooth: true,
          duration: 500,
        });
      }, 100);
    }
  };

  return (
    <nav className="nav absolute top-6 sm:top-8 right-4 lg:right-12 z-50 flex items-center justify-end w-full px-4 text-base xl:text-xl">
      <style>{`
        .mobile-glow-item {
          position: relative;
        }
        .mobile-glow-item::before {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          left: 50%;
          width: 100vw;
          border-radius: 0;
          background: linear-gradient(
            90deg,
            rgba(230, 252, 104, 0) 0%,
            rgba(210, 245, 56, 0.24) 22%,
            rgba(230, 252, 104, 0.02) 44%,
            rgba(230, 252, 104, 0) 50%,
            rgba(230, 252, 104, 0.02) 56%,
            rgba(210, 245, 56, 0.24) 78%,
            rgba(230, 252, 104, 0) 100%
          );
          border-top: 1px solid transparent;
          border-bottom: 1px solid transparent;
          border-image: linear-gradient(
            90deg,
            rgba(236, 252, 203, 0) 0%,
            rgba(236, 252, 203, 0.42) 24%,
            rgba(236, 252, 203, 0) 46%,
            rgba(236, 252, 203, 0) 54%,
            rgba(236, 252, 203, 0.42) 76%,
            rgba(236, 252, 203, 0) 100%
          ) 1;
          opacity: 0;
          transform: translateX(-50%) scaleY(0.85);
          transition: opacity 280ms ease, transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
          z-index: -1;
        }
        .mobile-glow-item:hover::before,
        .mobile-glow-item:focus-visible::before {
          opacity: 1;
          transform: translateX(-50%) scaleY(1);
        }
        .mobile-glow-label {
          display: inline-block;
          transition: text-shadow 280ms ease;
        }
        .mobile-glow-item:hover .mobile-glow-label,
        .mobile-glow-item:focus-visible .mobile-glow-label {
          text-shadow: 0 0 18px rgba(230, 252, 104, 0.45);
        }
      `}</style>

      {/* Desktop Navigation */}
      <ul className="hidden lg:flex items-center gap-1.5 px-6 py-2 card rounded-full shadow-lg whitespace-nowrap">
        {navItems.map((item) => (
          <li key={item.id} className={desktopNavItemClass}>
            {item.type === "link" ? (
              <RouterLink
                to={item.to}
                className="cursor-pointer block w-full h-full"
              >
                {t[item.key]}
              </RouterLink>
            ) : location.pathname === "/" ? (
              <ScrollLink
                to={item.id}
                spy={true}
                smooth={true}
                duration={500}
                className="cursor-pointer block w-full h-full"
              >
                {t[item.key]}
              </ScrollLink>
            ) : (
              <button
                onClick={() => handleNavClick(item.id)}
                className="cursor-pointer block w-full h-full text-left"
              >
                {t[item.key]}
              </button>
            )}
          </li>
        ))}
      </ul>

      {/* Mobile Menu Toggle Button */}
      <button
        onClick={toggleNav}
        aria-label="Toggle navigation"
        className="block lg:hidden z-50 p-3 card rounded-full shadow-md text-slate-900 focus:outline-none"
      >
        {nav ? (
          <AiOutlineClose
            size={24}
            className="text-slate-900 dark:text-white"
          />
        ) : (
          <AiOutlineMenu size={24} className="text-slate-900" />
        )}
      </button>

      {/* Mobile Navigation Overlay */}
      <div
        className={`fixed inset-0 bg-black/80 backdrop-blur-md lg:hidden transition-opacity duration-300 ease-in-out ${
          nav
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col justify-center items-center h-full">
          <ul className="flex flex-col gap-2 text-2xl text-center text-white px-6 w-full max-w-xs">
            {navItems.map((item) => (
              <li key={item.id} className="w-full">
                {item.type === "link" ? (
                  <RouterLink
                    to={item.to}
                    onClick={() => setNav(false)}
                    className={mobileNavLinkClass}
                  >
                    <span className="mobile-glow-label">{t[item.key]}</span>
                  </RouterLink>
                ) : location.pathname === "/" ? (
                  <ScrollLink
                    to={item.id}
                    smooth={true}
                    duration={500}
                    onClick={() => setNav(false)}
                    className={mobileNavLinkClass}
                  >
                    <span className="mobile-glow-label">{t[item.key]}</span>
                  </ScrollLink>
                ) : (
                  <button
                    onClick={() => handleNavClick(item.id)}
                    className={`${mobileNavLinkClass} w-full text-center`}
                  >
                    <span className="mobile-glow-label">{t[item.key]}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;