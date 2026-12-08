import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { Link as ScrollLink } from "react-scroll";
import heropic from "../images/omakuva-edit-2.webp";
import {
  FaLinkedin,
  FaGithub,
  FaArrowRight,
  FaLayerGroup,
  FaCode,
  FaShieldAlt,
} from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";

const stack = [
  "Full-Stack Development",
  "React & Next.js",
  "TypeScript",
  "Node.js",
  "Python",
  "AI & LLM Integration",
  "RAG & AI Agents",
  "REST API Integration",
  "Docker",
  "Supabase & Databases",
  "Workflow Automation",
  "Git & Linux",
];

const content = {
  fi: {
    focus: ["IT-ratkaisut", "Web-kehitys", "Tietoturva"],
    name: "Julius Aalto · IT-Portfolio",
    role: "IT-asiantuntija | Web-kehitys & tietoturva",
    intro:
      "Olen kiinnostunut rakentamaan käytännönläheisiä IT-ratkaisuja, joista on yrityksille aitoa hyötyä. Vahvuuksiani ovat web-kehitys, IT-tuki ja tietoturva.",
    intro2:
      "Taustalla tietojenkäsittelyn ammattikorkeakoulututkinto ja liiketalouden perustutkinto. Lisäksi kehitän osaamistani jatkuvasti.",
    outro:
      "Verkostoidun mielelläni ja kerron taustastani lisää – ota rohkeasti yhteyttä!",
    projectsBtn: "Katso projektini",
  },
  en: {
    focus: ["IT Solutions", "Web Development", "Cybersecurity"],
    name: "Julius Aalto · IT-Portfolio",
    role: "IT Specialist | Web Development & Cybersecurity",
    intro:
      "I'm interested in building practical IT solutions that bring real value to businesses. My strengths are web development, IT support and cybersecurity.",
    intro2:
      "Backed by a Bachelor's degree in Business Information Technology and a vocational qualification in business. I keep developing my skills continuously.",
    outro:
      "I'm always happy to network and tell you more about my background – feel free to get in touch!",
    projectsBtn: "View projects",
  },
};

const matrixGlyphs = "01ABCDEFGHJKLMNPQRSTUVWXYZ/<>[]{}#$+-_=;";

const scrambleMask = (text, seedOffset = 0) =>
  Array.from(text, (ch, idx) =>
    ch === " "
      ? " "
      : matrixGlyphs[
          (text.length * 7 + idx * 13 + seedOffset) % matrixGlyphs.length
        ],
  ).join("");

const StaticScrambleItem = ({
  text,
  shouldStart,
  onRevealed,
  reduceMotion,
  seedOffset,
}) => {
  const spanRef = useRef(null);
  const hasStartedRef = useRef(false);
  const hasFinishedRef = useRef(false);
  const onRevealedRef = useRef(onRevealed);

  useEffect(() => {
    onRevealedRef.current = onRevealed;
  }, [onRevealed]);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    if (hasFinishedRef.current) {
      el.textContent = text;
      el.classList.remove("is-scrambling");
      el.classList.add("is-revealed");
      return;
    }

    if (reduceMotion) {
      hasStartedRef.current = true;
      hasFinishedRef.current = true;
      el.textContent = text;
      el.classList.remove("is-scrambling");
      el.classList.add("is-revealed");
      onRevealedRef.current?.();
      return;
    }

    if (!shouldStart) {
      if (!hasStartedRef.current) {
        el.textContent = scrambleMask(text, seedOffset);
        el.classList.remove("is-revealed", "is-scrambling");
      }
      return;
    }

    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    let rafId = 0;
    let startTime = null;
    let lastTick = 0;
    // Pidempi kokonaiskesto ja selkeä skaalautuvuus merkkimäärän mukaan
    const duration = Math.max(1100, text.length * 95);

    el.classList.remove("is-revealed");
    el.classList.add("is-scrambling");

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const revealedCount = Math.floor(progress * text.length);

      if (timestamp - lastTick >= 35 || progress === 1) {
        lastTick = timestamp;
        let out = "";
        for (let i = 0; i < text.length; i += 1) {
          const ch = text[i];
          if (ch === " ") {
            out += " ";
          } else if (i < revealedCount || progress === 1) {
            out += ch;
          } else {
            out +=
              matrixGlyphs[Math.floor(Math.random() * matrixGlyphs.length)];
          }
        }
        el.textContent = out;
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        hasFinishedRef.current = true;
        el.textContent = text;
        el.classList.remove("is-scrambling");
        el.classList.add("is-revealed");
        onRevealedRef.current?.();
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(rafId);
  }, [shouldStart, text, reduceMotion, seedOffset]);

  return (
    <span ref={spanRef} className="static-scramble-word">
      {reduceMotion ? text : scrambleMask(text, seedOffset)}
    </span>
  );
};

const StaticStackStrip = ({ reduceMotion, className = "" }) => {
  const items = stack.map((s) => s.toUpperCase());
  const [startLoading, setStartLoading] = useState(false);
  const [, setRevealedCount] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      setStartLoading(true);
      setRevealedCount(items.length);
      return;
    }

    const timer = window.setTimeout(() => {
      setStartLoading(true);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [items.length, reduceMotion]);

  const handleItemRevealed = React.useCallback(() => {
    setRevealedCount((prev) => prev + 1);
  }, []);

  return (
    <div
      className={`static-strip relative z-20 w-full border-t border-white/75 ${className}`}
      aria-label="Teknologiat ja osaamisalueet"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-1.5 px-5 pt-3 pb-5 sm:px-8">
        {items.map((label, index) => (
          <React.Fragment key={label}>
            <StaticScrambleItem
              text={label}
              shouldStart={startLoading}
              onRevealed={handleItemRevealed}
              reduceMotion={reduceMotion}
              seedOffset={index * 7 + 3}
            />
            {index < items.length - 1 && (
              <span
                className="h-1 w-1 rounded-full bg-[#5b7fb8]/45"
                aria-hidden="true"
              />
            )}
          </React.Fragment>
        ))}
      </div>

      <style>{`
        .static-strip {
          background: linear-gradient(
            180deg,
            rgba(241, 245, 255, 0.72) 0%,
            rgba(232, 239, 255, 0.45) 65%,
            rgba(232, 239, 255, 0) 100%
          );
          backdrop-filter: blur(8px);
          -webkit-mask-image: linear-gradient(
            to bottom,
            #000 0%,
            #000 55%,
            transparent 100%
          );
          mask-image: linear-gradient(
            to bottom,
            #000 0%,
            #000 55%,
            transparent 100%
          );
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
        }
        .static-scramble-word {
          font: 600 10px/1.2 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          letter-spacing: 0.12em;
          color: #4b73b5;
          opacity: 0.65;
          transition: color 650ms ease-out, opacity 350ms ease-out, text-shadow 650ms ease-out;
        }
        .static-scramble-word.is-scrambling {
          opacity: 0.85;
        }
        .static-scramble-word.is-revealed {
          color: #1a447c;
          opacity: 0.95;
          text-shadow: 0 0 8px rgba(59, 130, 246, 0.14);
        }
        .static-scramble-word.is-flash {
          color: #2563eb;
          opacity: 1;
          text-shadow: 0 0 12px rgba(37, 99, 235, 0.45);
          transition: color 80ms ease-in, opacity 80ms ease-in, text-shadow 80ms ease-in;
        }
      `}</style>
    </div>
  );
};

const fadeVariants = (delay = 0, y = 14) => ({
  hidden: { opacity: 0, y },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  },
});

// Three.js-tausta: pyörivä verkkopallo (nodes + edges) kuvan takana
const HeroBackdrop = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.display = "block";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 100);
    camera.position.z = 11;

    const group = new THREE.Group();
    group.position.y = 0.5;
    scene.add(group);

    const disposables = [];
    const track = (o) => {
      disposables.push(o);
      return o;
    };

    const outerGeo = track(new THREE.IcosahedronGeometry(3.2, 2));
    const outerWire = new THREE.LineSegments(
      track(new THREE.WireframeGeometry(outerGeo)),
      track(
        new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.55,
        }),
      ),
    );
    const outerNodes = new THREE.Points(
      outerGeo,
      track(new THREE.PointsMaterial({ color: 0xffffff, size: 0.06 })),
    );
    group.add(outerWire, outerNodes);

    const innerGeo = track(new THREE.IcosahedronGeometry(2.0, 1));
    const inner = new THREE.LineSegments(
      track(new THREE.WireframeGeometry(innerGeo)),
      track(
        new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.3,
        }),
      ),
    );
    group.add(inner);

    const ringGeo = track(new THREE.TorusGeometry(4.0, 0.012, 8, 200));
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.4,
      }),
    );
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 2.4;
    const ring2 = new THREE.Mesh(ringGeo, ringMat);
    ring2.rotation.set(Math.PI / 2.4, 0, Math.PI / 2.2);
    ring2.scale.setScalar(0.88);
    group.add(ring1, ring2);

    const count = 140;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4.2 + Math.random() * 2;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      pos[i * 3 + 2] = r * Math.cos(ph);
    }
    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(
      dustGeo,
      track(
        new THREE.PointsMaterial({
          color: 0xffffff,
          size: 0.04,
          transparent: true,
          opacity: 0.7,
        }),
      ),
    );
    group.add(dust);

    const render = () => renderer.render(scene, camera);

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      group.scale.setScalar(Math.min(1, (camera.aspect * 8) / 8.4));
      if (reduceMotion) render();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const target = { x: 0, y: 0 };
    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!reduceMotion) window.addEventListener("pointermove", onMove);

    let raf = 0;
    let visible = true;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const dt = clock.getDelta();
      outerWire.rotation.y += dt * 0.12;
      outerNodes.rotation.y = outerWire.rotation.y;
      outerWire.rotation.x += dt * 0.04;
      outerNodes.rotation.x = outerWire.rotation.x;
      inner.rotation.y -= dt * 0.2;
      inner.rotation.z += dt * 0.08;
      ring1.rotation.z += dt * 0.1;
      ring2.rotation.y -= dt * 0.08;
      dust.rotation.y += dt * 0.03;
      group.rotation.y += (target.x * 0.35 - group.rotation.y) * 0.04;
      group.rotation.x += (target.y * 0.2 - group.rotation.x) * 0.04;
      render();
    };

    const io = new IntersectionObserver(
      ([entry]) => (visible = entry.isIntersecting),
    );
    io.observe(el);
    if (!reduceMotion) tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      io.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="h-full w-full" />;
};

const focusIcons = [FaLayerGroup, FaCode, FaShieldAlt];

const chipPositions = [
  "left-1 top-[8%] sm:left-2 lg:-left-6 lg:top-[10%] xl:-left-10",
  "right-1 top-[20%] sm:right-2 lg:-right-4 lg:top-[22%] xl:-right-8",
  "right-1 top-[44%] sm:right-2 lg:-right-4 lg:top-[48%] xl:-right-12",
];

const iconBtn =
  "flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/75 text-lg text-[#1d2947] shadow-md shadow-indigo-500/10 backdrop-blur-md transition duration-300 hover:scale-110 hover:text-white";

const chipBase =
  "flex items-center gap-2 rounded-2xl border border-white/80 bg-white/85 py-1.5 pl-2 pr-3 shadow-lg shadow-indigo-500/10 backdrop-blur-md transition-shadow duration-300 hover:shadow-indigo-500/20 sm:gap-2.5 sm:py-2 sm:pl-2.5 sm:pr-4";

const ChipInner = ({ Icon, title }) => (
  <>
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1e3a5f] via-[#4f46e5] to-[#2aa3b8] text-xs text-white shadow-sm sm:h-8 sm:w-8 sm:text-xs">
      <Icon />
    </span>
    <span className="whitespace-nowrap text-[11px] font-semibold tracking-wide ptx sm:text-xs lg:text-sm">
      {title}
    </span>
  </>
);

const Hero = () => {
  const { lang } = useLanguage();
  const t = content[lang] || content.fi;
  const reduce = useReducedMotion();
  const controls = useAnimationControls();
  const cardRef = useRef(null);
  const [cardHovered, setCardHovered] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 35 });

  useEffect(() => {
    if (reduce) {
      controls.set("visible");
      return;
    }

    controls.set("hidden");
    let raf1 = 0;
    let raf2 = 0;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        controls.start("visible");
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [controls, reduce]);

  const handleCardPointerMove = (e) => {
    if (reduce || !cardRef.current) return;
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
    <section
      id="home"
      className="home relative isolate overflow-hidden -mt-[40px] md:pt-12 lg:pt-48"
    >
      <div className="flex flex-col lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-end lg:gap-y-0">
        {/* Boksi: mobiilissa stripin alla (order-3), työpöydällä vasemmalla (lg:order-1) */}
        <div className="order-3 mx-auto w-full max-w-7xl px-5 pt-6 sm:px-8 lg:order-1 lg:mx-0 lg:max-w-none lg:self-center lg:py-0 lg:pl-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))] lg:pr-4 xl:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <motion.div
            ref={cardRef}
            onPointerMove={handleCardPointerMove}
            onHoverStart={() => !reduce && setCardHovered(true)}
            onHoverEnd={() => {
              setCardHovered(false);
              setSpot({ x: 50, y: 35 });
            }}
            animate={
              reduce
                ? undefined
                : cardHovered
                  ? {
                      y: -2,
                      rotateX: ((50 - spot.y) / 50) * 2.5,
                      rotateY: ((spot.x - 50) / 50) * 2.5,
                      boxShadow:
                        "0 0 26px rgba(190, 242, 41, 0.14), 0 18px 42px rgba(29, 41, 71, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
                    }
                  : {
                      y: 0,
                      rotateX: 0,
                      rotateY: 0,
                      boxShadow:
                        "0 12px 32px rgba(29, 41, 71, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.72)",
                    }
            }
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1000 }}
            className="card group relative z-10 overflow-hidden px-6 py-8 text-center backdrop-blur-md sm:px-9 sm:py-9 lg:text-left"
          >
            {/* Kursoria seuraava hehku */}
            {!reduce && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500"
                style={{
                  opacity: cardHovered ? 0.55 : 0,
                  background: `radial-gradient(460px circle at ${spot.x}% ${spot.y}%, rgba(255, 255, 255, 0.42), rgba(99, 102, 241, 0.16) 42%, transparent 74%)`,
                }}
              />
            )}

            <div className="relative z-10">
              <motion.h1
                variants={fadeVariants(0.1, 16)}
                initial="hidden"
                animate={controls}
                className="mt-0 hidden bg-gradient-to-r from-[#1e3a5f] via-[#2a6f97] to-[#2aa3b8] bg-clip-text text-4xl font-extrabold leading-[1.08] tracking-tight text-transparent sm:text-4xl xl:text-[2.75rem] lg:block"
              >
                {t.name}
              </motion.h1>

              <motion.p
                variants={fadeVariants(0.45, 14)}
                initial="hidden"
                animate={controls}
                className="mt-2.5 hidden text-xl font-semibold ptx sm:text-2xl lg:block"
              >
                {t.role}
              </motion.p>

              <motion.p
                variants={fadeVariants(0.8, 14)}
                initial="hidden"
                animate={controls}
                className="mx-auto mt-5 max-w-lg text-[1.05rem] leading-relaxed ptx opacity-90 sm:text-lg lg:mx-0"
              >
                {t.intro}
              </motion.p>

              <motion.p
                variants={fadeVariants(1.1, 14)}
                initial="hidden"
                animate={controls}
                className="mx-auto mt-3 max-w-lg text-[1.05rem] leading-relaxed ptx opacity-85 sm:text-lg lg:mx-0"
              >
                {t.intro2}
              </motion.p>

              <motion.p
                variants={fadeVariants(1.35, 14)}
                initial="hidden"
                animate={controls}
                className="mx-auto mt-3 max-w-lg text-[1.05rem] font-medium leading-relaxed ptx opacity-90 sm:text-lg lg:mx-0"
              >
                {t.outro}
              </motion.p>

              <motion.div
                variants={fadeVariants(1.6, 14)}
                initial="hidden"
                animate={controls}
                className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
              >
                <ScrollLink
                  to="projects"
                  smooth={true}
                  duration={500}
                  className="group/btn inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#ecfccb] bg-gradient-to-r from-[#e6fc68] via-[#d2f538] to-[#bce820] px-6 py-3 text-sm font-bold text-[#152036] shadow-lg shadow-lime-500/20 transition duration-300 hover:scale-105 hover:brightness-105 hover:shadow-lime-500/35 sm:text-base"
                >
                  {t.projectsBtn}
                  <FaArrowRight className="text-xs transition-transform duration-300 group-hover/btn:translate-x-1" />
                </ScrollLink>
                <a
                  href="https://www.linkedin.com/in/juliusaalto"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className={`${iconBtn} hover:bg-[#0A66C2]`}
                >
                  <FaLinkedin />
                </a>
                <a
                  href="https://github.com/0xjulius"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className={`${iconBtn} hover:bg-[#24292f]`}
                >
                  <FaGithub />
                </a>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Kuva: mobiilissa ensimmäisenä (order-1), työpöydällä oikealla ja kiinni stripissä (lg:order-2) */}
        <div className="order-1 flex w-full justify-center px-5 pt-24 sm:px-8 lg:order-2 lg:justify-start lg:px-0 lg:pt-0 lg:pr-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))] xl:pr-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <div className="relative mx-auto h-[450px] w-full max-w-[500px] sm:h-[470px] lg:h-[580px] xl:h-[620px]">
            <div
              className="pointer-events-none absolute -inset-x-24 inset-y-0"
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(circle at 50% 45%, rgba(99,102,241,0.3), transparent 62%)",
              }}
            >
              <HeroBackdrop />
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-full justify-center">
              <motion.img
                src={heropic}
                alt={t.name}
                draggable="false"
                variants={fadeVariants(0.3, 24)}
                initial="hidden"
                animate={controls}
                className="h-full w-auto max-w-none select-none object-contain object-bottom"
              />
            </div>

            {/* Otsikot kehon ympärillä kaikilla näytöillä */}
            {t.focus.map((title, i) => (
              <motion.div
                key={title}
                variants={fadeVariants(0.95 + i * 0.15, 10)}
                initial="hidden"
                animate={controls}
                className={`absolute z-10 ${chipPositions[i]}`}
              >
                <motion.div
                  animate={reduce ? undefined : { y: [0, -7, 0] }}
                  whileHover={reduce ? undefined : { scale: 1.05, y: -3 }}
                  transition={{
                    duration: 4.2 + i * 0.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.5,
                  }}
                  className={`${chipBase} cursor-default`}
                >
                  <ChipInner Icon={focusIcons[i]} title={title} />
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Strip: täysleveänä mobiilissa kuvan ja boksin välissä (order-2), työpöydällä alimpana (lg:order-3 lg:col-span-2) */}
        <StaticStackStrip
          reduceMotion={reduce}
          className="order-2 lg:order-3 lg:col-span-2"
        />
      </div>
    </section>
  );
};

export default Hero;
