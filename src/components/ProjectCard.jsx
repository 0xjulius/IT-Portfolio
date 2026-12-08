import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useAnimationControls,
  AnimatePresence,
} from "framer-motion";
import { FaGithub, FaExternalLinkAlt, FaBookOpen } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";
import { setArticleLike } from "../utils/postStats";

const btnBase =
  "inline-flex items-center justify-center gap-2 h-10 px-5 text-sm font-semibold whitespace-nowrap rounded-full transition-all duration-200 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1";

// Samat varjot ja efektit kuin Studies-korteissa
const baseCardShadow =
  "0 16px 38px rgba(29, 41, 71, 0.1), 0 4px 14px rgba(30, 58, 95, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.78)";

const hoverCardShadow =
  "0 0 26px rgba(99, 102, 241, 0.16), 0 20px 44px rgba(29, 41, 71, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)";

// Tykätty-tila muistetaan selaimessa samalla avaimella ja arvoilla kuin
// ProjectDetail.jsx:ssä, joten kortti ja artikkeli pysyvät samassa tilassa.
const likedKey = (slug) => `liked:${slug}`;

const readLiked = (slug) => {
  try {
    return localStorage.getItem(likedKey(slug)) === "1";
  } catch {
    return false;
  }
};

const writeLiked = (slug, value) => {
  try {
    localStorage.setItem(likedKey(slug), value ? "1" : "0");
  } catch {
    /* localStorage ei käytössä */
  }
};

// Tykkäyksen "räjähdys": pieniä pisteitä sydämen ympärille + laajeneva rengas
const BURST_DOTS = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
  return { x: Math.cos(angle) * 22, y: Math.sin(angle) * 22 };
});

const HeartBurst = () => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 flex items-center justify-center"
  >
    <motion.span
      className="absolute h-4 w-4 rounded-full border-2 border-red-400"
      initial={{ opacity: 0.7, scale: 0.4 }}
      animate={{ opacity: 0, scale: 2.2 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    />
    {BURST_DOTS.map((d, i) => (
      <motion.span
        key={i}
        className={`absolute h-1.5 w-1.5 rounded-full ${
          i % 2 ? "bg-red-400" : "bg-rose-300"
        }`}
        initial={{ opacity: 1, scale: 0.4, x: 0, y: 0 }}
        animate={{ opacity: 0, scale: 1, x: d.x, y: d.y }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    ))}
  </span>
);

export default function ProjectCard({
  slug,
  hasArticle,
  tags = [],
  image,
  title,
  description,
  github,
  live,
  badge,
  stats,
}) {
  const { lang } = useLanguage();
  const isFi = lang === "fi";
  const reduceMotion = useReducedMotion();
  const views = stats?.views ?? 0;
  const [likes, setLikes] = useState(stats?.likes ?? 0);
  const [liked, setLiked] = useState(() => (slug ? readLiked(slug) : false));
  const likeBusy = useRef(false);
  const heartControls = useAnimationControls();
  const [burstId, setBurstId] = useState(0);
  const countAnim = useRef(false); // true vasta käyttäjän klikkauksen jälkeen

  // Päivitetään luku, kun tilastot saapuvat palvelimelta
  useEffect(() => {
    setLikes(stats?.likes ?? 0);
  }, [stats?.likes]);

  const handleLike = async () => {
    if (!slug || likeBusy.current) return;
    likeBusy.current = true;

    const next = !liked;
    const prevLikes = likes;

    // Optimistinen päivitys
    setLiked(next);
    writeLiked(slug, next);
    setLikes((n) => Math.max(0, n + (next ? 1 : -1)));

    if (!reduceMotion) {
      countAnim.current = true;
      if (next) {
        setBurstId((n) => n + 1);
        heartControls.start({
          scale: [1, 1.6, 0.85, 1.15, 1],
          rotate: [0, -14, 10, -4, 0],
          transition: { duration: 0.6, ease: "easeOut" },
        });
      } else {
        heartControls.start({
          scale: [1, 0.7, 1],
          transition: { duration: 0.25, ease: "easeOut" },
        });
      }
    }

    const result = await setArticleLike(slug, next);
    if (typeof result === "number") {
      setLikes(result);
    } else {
      // Epäonnistui: palautetaan edellinen tila
      setLiked(!next);
      writeLiked(slug, !next);
      setLikes(prevLikes);
    }
    likeBusy.current = false;
  };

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

  // Kuva on aina kortin ylhäällä ja samassa kuvasuhteessa,
  // joten kuvat asettuvat riviin tekstin pituudesta riippumatta.
  const ImageContent = (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-white/40">
      <img
        src={image}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full scale-110 object-cover blur-xl"
      />
      <img
        src={image}
        alt={title}
        className="relative h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
      />
      {badge && (
        <span className="absolute left-3 top-3 z-10 rounded-full border border-white bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-700 shadow-md">
          {badge}
        </span>
      )}
    </div>
  );

  return (
    <div className="flex h-full w-full">
      <motion.article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onHoverStart={() => !reduceMotion && setHovered(true)}
        onHoverEnd={() => {
          setHovered(false);
          setSpot({ x: 50, y: 35 });
        }}
        initial={{ boxShadow: baseCardShadow }}
        animate={{
          boxShadow:
            hovered && !reduceMotion ? hoverCardShadow : baseCardShadow,
        }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="card group relative flex w-full flex-col overflow-hidden p-4 backdrop-blur-md"
      >
        {/* Hiiren mukana liikkuva valo */}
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

        <div className="relative z-10 flex h-full flex-1 flex-col">
          {slug && hasArticle ? (
            <Link
              to={`/blog/${slug}`}
              state={{ from: "/#projects" }}
              className="block cursor-pointer"
            >
              {ImageContent}
            </Link>
          ) : (
            ImageContent
          )}

          {/* Sisältö: painikkeet pysyvät aina kortin alareunassa (mt-auto) */}
          <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-bold leading-snug ptx">{title}</h2>

              {/* Katselu- ja tykkäysmäärät (vain projekteille, joilla on artikkeli) */}
              {slug && hasArticle && (
                <div className="inline-flex shrink-0 items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/90 px-3 py-1 text-sm font-semibold text-slate-700 shadow-sm"
                    title={`${views} ${isFi ? "katselukertaa" : "views"}`}
                  >
                    <svg
                      className="h-4 w-4 text-sky-600"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <span>{views}</span>
                  </span>

                  <button
                    type="button"
                    onClick={handleLike}
                    aria-pressed={liked}
                    aria-label={
                      isFi
                        ? liked
                          ? "Poista tykkäys"
                          : "Tykkää artikkelista"
                        : liked
                          ? "Unlike article"
                          : "Like article"
                    }
                    title={
                      isFi
                        ? liked
                          ? "Poista tykkäys"
                          : "Tykkää artikkelista"
                        : liked
                          ? "Unlike article"
                          : "Like article"
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full border border-white bg-white/90 px-3 py-1 text-sm font-semibold text-slate-700 shadow-sm transition duration-200 hover:bg-white active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300`}
                  >
                    <span className="relative inline-flex">
                      <motion.svg
                        animate={heartControls}
                        className="h-4 w-4 text-red-500"
                        viewBox="0 0 24 24"
                        fill={liked ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </motion.svg>
                      {burstId > 0 && <HeartBurst key={burstId} />}
                    </span>
                    {/* Luku vierähtää ylös/alas, kun tykkäys muuttuu */}
                    <span className="relative inline-flex min-w-[1ch] justify-center">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={likes}
                          initial={
                            countAnim.current
                              ? { y: liked ? 10 : -10, opacity: 0 }
                              : false
                          }
                          animate={{ y: 0, opacity: 1 }}
                          exit={
                            countAnim.current
                              ? { y: liked ? -10 : 10, opacity: 0 }
                              : undefined
                          }
                          transition={{ duration: 0.2 }}
                        >
                          {likes}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </button>
                </div>
              )}
            </div>

            <p className="mt-2 text-base font-medium leading-relaxed ptx opacity-80">
              {description}
            </p>

            {tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white bg-white/60 px-2.5 py-0.5 text-xs font-semibold text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
              {live && (
                <a
                  href={live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btnBase} group/btn border border-[#ecfccb] bg-gradient-to-r from-[#e6fc68] via-[#d2f538] to-[#bce820] font-bold text-[#152036] shadow-lg shadow-lime-500/20 hover:scale-105 hover:brightness-105 hover:shadow-lime-500/35`}
                >
                  <span>Demo</span>
                  <FaExternalLinkAlt className="text-[11px] transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                </a>
              )}

              {slug && hasArticle && (
                <Link
                  to={`/blog/${slug}`}
                  state={{ from: "/#projects" }}
                  className={`${btnBase} border border-slate-200 bg-white/90 text-slate-800 shadow-sm hover:border-slate-300 hover:bg-white hover:shadow-md`}
                >
                  <FaBookOpen className="text-sm text-purple-600" />
                  <span>Case Study</span>
                </Link>
              )}

              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btnBase} bg-slate-500 text-white shadow-md shadow-slate-500/30 hover:bg-slate-600`}
                >
                  <FaGithub className="text-base" />
                  <span>{isFi ? "Koodi" : "Code"}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}
