import React, { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard";
import ProjectRow from "../components/ProjectRow";
import { useLanguage } from "../context/LanguageContext";
import { projectsData } from "../data/projectsData";
import { fetchStatsForSlugs } from "../utils/postStats";

function ProjectsNew() {
  const { lang } = useLanguage();
  const isFi = lang === "fi";
  const [statsBySlug, setStatsBySlug] = useState({});

  // Haetaan katselu- ja tykkäysmäärät yhdellä kutsulla (sama logiikka kuin BlogIndexissä)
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

  return (
    <section className="py-10" id="projects">
      <div className="container mx-auto lg:mt-10">
        <h1 className="text-[30px] lg:text-[36px] uppercase text-center text-4xl font-bold text-gradient">
          {isFi ? "Projektini" : "My projects"}
        </h1>

        {/* 1. MOBIILINÄKYMÄ: Täsmälleen sama leveys ja reunat kuin yläpuolisella kortilla */}
        <div className="block sm:hidden mt-6 mx-4 sm:mx-4 card overflow-hidden shadow-lg">
          {projectsData.map((project) => (
            <ProjectRow
              key={project.slug}
              {...project}
              title={isFi ? project.titleFi : project.titleEn}
              description={isFi ? project.descriptionFi : project.descriptionEn}
              badge={isFi ? project.badgeFi : project.badgeEn}
            />
          ))}
        </div>

        {/* 2. TYÖPÖYTÄNÄKYMÄ: tasainen ruudukko, kaikki rivin kortit samankorkuisia.
            Jos projekteja on pariton määrä, viimeinen kortti keskitetään. */}
        <div
          className="hidden sm:grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch max-w-7xl mx-auto px-6 lg:mt-10 mt-6
                     md:[&>*:last-child:nth-child(odd)]:col-span-2
                     md:[&>*:last-child:nth-child(odd)]:w-[calc(50%-0.75rem)]
                     md:[&>*:last-child:nth-child(odd)]:justify-self-center"
        >
          {projectsData.map((project) => (
            <ProjectCard
              key={project.slug}
              {...project}
              stats={statsBySlug[project.slug]}
              title={isFi ? project.titleFi : project.titleEn}
              description={isFi ? project.descriptionFi : project.descriptionEn}
              badge={isFi ? project.badgeFi : project.badgeEn}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectsNew;