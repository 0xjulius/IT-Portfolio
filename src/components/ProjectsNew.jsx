import React, { useEffect, useMemo, useRef, useState } from "react";
import ProjectCard from "../components/ProjectCard";
import ProjectRow from "../components/ProjectRow";
import { useLanguage } from "../context/LanguageContext";
import { projectsData } from "../data/projectsData";
import { fetchStatsForSlugs } from "../utils/postStats";

const DROPDOWN_ANIM_MS = 160;
const GRID_TRANSITION_MS = 220;

const SORT_OPTIONS = [
  { id: "newest", fi: "Uusimmat", en: "Newest" },
  { id: "views", fi: "Katsotuimmat", en: "Most viewed" },
  { id: "likes", fi: "Tykätyimmät", en: "Most liked" },
];

function LayoutIcon({ cols }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center gap-0.5 w-5 h-4"
    >
      {Array.from({ length: cols }).map((_, i) => (
        <span
          key={i}
          className="h-3.5 flex-1 rounded-[2px] bg-current opacity-90"
        />
      ))}
    </span>
  );
}

const COLUMN_OPTIONS = [
  { value: 1, ariaFi: "1 sarake", ariaEn: "1 column" },
  { value: 2, ariaFi: "2 saraketta", ariaEn: "2 columns" },
  { value: 3, ariaFi: "3 saraketta", ariaEn: "3 columns" },
];

const getProjectDateValue = (project) => {
  const raw = project.publishedAt ?? project.date;
  if (!raw) return null;
  const time = Date.parse(raw);
  return Number.isNaN(time) ? null : time;
};

const getViews = (stat) =>
  Number(
    stat?.views ?? stat?.viewCount ?? stat?.view_count ?? stat?.reads ?? 0,
  ) || 0;

const getLikes = (stat) =>
  Number(
    stat?.likes ?? stat?.likeCount ?? stat?.like_count ?? stat?.hearts ?? 0,
  ) || 0;

function GlassDropdown({
  label,
  value,
  onChange,
  options,
  ariaLabel,
  renderOptionContent,
  menuMinWidthClass = "min-w-[12.5rem]",
}) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const containerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const rafRef = useRef(null);

  const selectedOption =
    options.find((opt) => String(opt.value) === String(value)) ?? options[0];

  const openMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setMounted(true);
    setVisible(false);
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = window.requestAnimationFrame(() => {
        setVisible(true);
      });
    });
  };

  const closeMenu = () => {
    if (!mounted) return;
    setVisible(false);
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setMounted(false);
      closeTimerRef.current = null;
    }, DROPDOWN_ANIM_MS);
  };

  const toggleMenu = () => {
    if (mounted && visible) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        closeMenu();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  const isExpanded = mounted && visible;

  return (
    <div ref={containerRef} className="relative z-40">
      <div className="inline-flex items-center gap-2.5 pl-3.5 pr-2 py-2 rounded-2xl bg-white/55 backdrop-blur-md border border-white/80 shadow-[0_8px_24px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/5 transition-all duration-200">
        {label && (
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 select-none">
            {label}
          </span>
        )}

        <button
          type="button"
          aria-label={ariaLabel}
          aria-expanded={isExpanded}
          aria-haspopup="listbox"
          onClick={toggleMenu}
          className={`inline-flex items-center justify-between gap-2.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all duration-200 cursor-pointer active:scale-[0.98] ${
            isExpanded
              ? "bg-white text-purple-800 border-purple-300 ring-2 ring-purple-500/20 shadow-xs"
              : "bg-white/75 hover:bg-white text-slate-800 hover:text-slate-950 border-white/90"
          }`}
        >
          <span className="inline-flex items-center transition-opacity duration-150">
            {renderOptionContent
              ? renderOptionContent(selectedOption)
              : selectedOption?.label}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`w-4 h-4 text-slate-500 transition-transform duration-200 ease-out ${
              isExpanded ? "rotate-180 text-purple-600" : ""
            }`}
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {mounted && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          style={{ backgroundColor: "#ffffff" }}
          className={`absolute left-0 mt-2 ${menuMinWidthClass} p-1.5 rounded-2xl border border-slate-200 bg-white shadow-2xl z-50 origin-top transition-all duration-150 ease-out ${
            visible
              ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
              : "opacity-0 -translate-y-1.5 scale-95 pointer-events-none"
          }`}
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-label={opt.ariaLabel}
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  closeMenu();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-left text-xs font-bold transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? "bg-purple-600 text-white shadow-xs"
                    : "bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-950 hover:translate-x-0.5"
                }`}
              >
                <span className="inline-flex items-center">
                  {renderOptionContent ? renderOptionContent(opt) : opt.label}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className={`w-4 h-4 shrink-0 transition-all duration-150 ${
                    isSelected ? "opacity-100 scale-100" : "opacity-0 scale-75"
                  }`}
                >
                  <path
                    fillRule="evenodd"
                    d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProjectsNew() {
  const { lang } = useLanguage();
  const isFi = lang === "fi";
  const [statsBySlug, setStatsBySlug] = useState({});
  const [columns, setColumns] = useState(2);
  const [sortBy, setSortBy] = useState("newest");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    const slugs = projectsData
      .filter((p) => p.hasArticle)
      .map((p) => p.slug)
      .filter(Boolean);
    if (slugs.length === 0) return;

    fetchStatsForSlugs(slugs).then((stats) => {
      if (active && stats) setStatsBySlug(stats);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const triggerSmoothUpdate = (updater) => {
    updater();
    setIsTransitioning(true);
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
      transitionTimerRef.current = null;
    }, GRID_TRANSITION_MS);
  };

  const sortedProjects = useMemo(() => {
    const indexed = projectsData.map((project, index) => ({ project, index }));

    indexed.sort((a, b) => {
      if (sortBy === "views") {
        const diff =
          getViews(statsBySlug[b.project.slug]) -
          getViews(statsBySlug[a.project.slug]);
        if (diff !== 0) return diff;
      } else if (sortBy === "likes") {
        const diff =
          getLikes(statsBySlug[b.project.slug]) -
          getLikes(statsBySlug[a.project.slug]);
        if (diff !== 0) return diff;
      } else {
        const da = getProjectDateValue(a.project);
        const db = getProjectDateValue(b.project);
        if (da !== null && db !== null && db !== da) return db - da;
        if (da === null && db !== null) return -1;
        if (da !== null && db === null) return 1;
      }
      return a.index - b.index;
    });

    return indexed.map(({ project }) => project);
  }, [sortBy, statsBySlug]);

  const sortSelectOptions = SORT_OPTIONS.map((opt) => ({
    value: opt.id,
    label: isFi ? opt.fi : opt.en,
    ariaLabel: isFi ? opt.fi : opt.en,
  }));

  const columnSelectOptions = COLUMN_OPTIONS.map((opt) => ({
    value: opt.value,
    ariaLabel: isFi ? opt.ariaFi : opt.ariaEn,
  }));

  const gridColsClass =
    columns === 1
      ? "grid-cols-1 max-w-4xl"
      : columns === 3
        ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-8xl"
        : "grid-cols-1 md:grid-cols-2 max-w-8xl md:[&>*:last-child:nth-child(odd)]:col-span-2 md:[&>*:last-child:nth-child(odd)]:w-[calc(50%-0.75rem)] md:[&>*:last-child:nth-child(odd)]:justify-self-center";

  const smoothStateClass = isTransitioning
    ? "opacity-75 translate-y-1 scale-[0.995]"
    : "opacity-100 translate-y-0 scale-100";

  return (
    <section className="py-10" id="projects">
      <div className="container mx-auto lg:mt-10">
        <h1 className="text-[30px] lg:text-[36px] uppercase text-center text-4xl font-bold text-gradient">
          {isFi ? "Projektini" : "My projects"}
        </h1>

        <div className="relative z-30 flex flex-wrap items-center justify-center gap-3.5 mt-6 px-4 sm:px-6">
          <GlassDropdown
            label={isFi ? "Järjestys" : "Sort"}
            ariaLabel={isFi ? "Järjestä projektit" : "Sort projects"}
            value={sortBy}
            onChange={(val) => triggerSmoothUpdate(() => setSortBy(val))}
            options={sortSelectOptions}
          />

          <div className="hidden sm:block">
            <GlassDropdown
              label={isFi ? "Näkymä" : "View"}
              ariaLabel={isFi ? "Valitse sarakemäärä" : "Select column layout"}
              value={columns}
              onChange={(val) =>
                triggerSmoothUpdate(() => setColumns(Number(val)))
              }
              options={columnSelectOptions}
              menuMinWidthClass="min-w-[6.5rem]"
              renderOptionContent={(opt) => <LayoutIcon cols={opt.value} />}
            />
          </div>
        </div>

        {/* 1. MOBIILINÄKYMÄ */}
        <div
          className={`block sm:hidden mt-6 mx-4 card overflow-hidden shadow-lg transition-all duration-200 ease-out ${smoothStateClass}`}
        >
          {sortedProjects.map((project) => (
            <ProjectRow
              key={project.slug}
              {...project}
              title={isFi ? project.titleFi : project.titleEn}
              description={isFi ? project.descriptionFi : project.descriptionEn}
              badge={isFi ? project.badgeFi : project.badgeEn}
            />
          ))}
        </div>

        {/* 2. TYÖPÖYTÄNÄKYMÄ */}
        <div
          className={`hidden sm:grid gap-6 items-stretch mx-auto px-6 lg:mt-8 mt-6 transition-all duration-200 ease-out ${gridColsClass} ${smoothStateClass}`}
        >
          {sortedProjects.map((project) => (
            <div
              key={project.slug}
              className="transition-transform duration-300 ease-out"
            >
              <ProjectCard
                {...project}
                stats={statsBySlug[project.slug]}
                title={isFi ? project.titleFi : project.titleEn}
                description={
                  isFi ? project.descriptionFi : project.descriptionEn
                }
                badge={isFi ? project.badgeFi : project.badgeEn}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectsNew;
