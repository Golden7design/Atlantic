
"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { heroImage, heroVideo } from "@/lib/media";

gsap.registerPlugin(SplitText);

const WORD_1 = "ATLANTIC";
const WORD_2 = "PALACE";
const MOBILE_MAX = 720;
const MOBILE_TILT = false; // Désactive l'inclinaison des mots sur mobile
const SHAPE_DELAY_MOBILE = 0.5; // s — délai avant l'ouverture de la capsule sur mobile

// CSS complémentaire (mobile + libellés) — gardé ici pour que ce fichier soit autonome
const EXTRA_CSS = `
.hero .m-only{display:none}
.hero .menu-btn{display:none;align-items:center;padding:7px 10px;border-radius:5px;font-size:13px;font-weight:500;color:#fff;background:rgba(10,13,2,.28);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.hero .tagline{max-width:14em}
.hero .word{display:block}
@media (max-width:${MOBILE_MAX}px){
  .hero{--pad:16px}
  .hero .d-only{display:none}
  .hero .m-only{display:inline}
  .hero .nav{top:14px}
  .hero .nav .nav-links,.hero .nav a.btn{display:none}
  .hero .menu-btn{display:inline-flex}
  .hero .tagline{font-size:5vw;margin-bottom:14px}
}
`;

/**
 * Ajuste la taille des deux mots pour qu'il reste un vrai vide au centre
 * (là où s'ouvre la forme) une fois les mots écartés aux bords.
 */
function fitWords(el: HTMLElement, w1: HTMLElement, w2: HTMLElement) {
  w1.style.fontSize = "";
  w2.style.fontSize = "";
  const vw = el.clientWidth;
  const padL = parseFloat(getComputedStyle(w1).left) || 0;
  const padR = parseFloat(getComputedStyle(w2).right) || 0;
  const centerGap = vw * (vw < MOBILE_MAX ? 0.12 : 0.26);
  const room = vw - padL - padR - centerGap;
  const total = w1.offsetWidth + w2.offsetWidth;
  const k = Math.min(1, room / total);

  if (k < 1) {
    const fs = parseFloat(getComputedStyle(w1).fontSize) * k;
    w1.style.fontSize = `${fs}px`;
    w2.style.fontSize = `${fs}px`;
  }
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);

  // Touche "R" : rejouer l'intro
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey) {
        window.scrollTo(0, 0);
        setRun((n) => n + 1);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const html = document.documentElement;
    const media = el.querySelector<HTMLElement>(".media")!;
    const w1 = el.querySelector<HTMLElement>(".casa")!;
    const w2 = el.querySelector<HTMLElement>(".momo")!;
    const tagline = el.querySelector<HTMLElement>(".tagline")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ctx: gsap.Context | null = null;
    let cancelled = false;

    const start = () => {
      if (cancelled) return;

      fitWords(el, w1, w2);

      if (reduce) {
        media.style.clipPath = "none";
        el.dataset.ready = "1";
        return;
      }

      ctx = gsap.context(() => {
        const q = gsap.utils.selector(el);
        const mediaEl = q(".media-el");
        const m = el.clientWidth < MOBILE_MAX;

        // SplitText : lettres des deux mots + lignes de l'accroche
        const split1 = SplitText.create(w1, {
          type: "chars",
          charsClass: "char",
        });

        const split2 = SplitText.create(w2, {
          type: "chars",
          charsClass: "char",
        });

        const splitTag = SplitText.create(tagline, {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
        });

        const chars = [...split1.chars, ...split2.chars];

        // 1. Mesure de l'état final
        gsap.set([w1, w2], { clearProps: "transform" });

        const vw = el.clientWidth;
        const vh = el.clientHeight;
        const r1 = w1.getBoundingClientRect();
        const r2 = w2.getBoundingClientRect();
        const fontSize = parseFloat(getComputedStyle(w1).fontSize);
        const gap = fontSize * (m ? 0.22 : 0.3);

        // 2. État de départ : les deux mots groupés au centre
        const startLeft = (vw - (r1.width + gap + r2.width)) / 2;

        gsap.set(w1, {
          x: startLeft - r1.left,
          y: vh / 2 - (r1.top + r1.height / 2),
        });

        gsap.set(w2, {
          x: startLeft + r1.width + gap - r2.left,
          y: vh / 2 - (r2.top + r2.height / 2),
        });

        gsap.set(chars, {
          yPercent: 60,
          opacity: 0,
        });

        gsap.set(mediaEl, { scale: 1.5 });
        gsap.set(q(".nav-item"), { opacity: 0, y: -14 });
        gsap.set(splitTag.lines, { yPercent: 115 });
        gsap.set(q(".cta"), { opacity: 0, y: 10 });

        // Masque de l'image : desktop = pilule horizontale, mobile = capsule verticale
        const p = m
          ? { w: 7, h: 5, r: 90 }
          : { w: 9, h: 7, r: 70 };

        const draw = () => {
          const ix = (100 - p.w) / 2;
          const iy = (100 - p.h) / 2;

          media.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${p.r}px)`;
        };

        draw();
        media.style.visibility = "hidden";

        html.style.overflow = "hidden";
        el.dataset.ready = "1";

        // 3. Timeline
        const T = m
          ? {
              letters: 0.1,
              dur: 0.8,
              stag: 0.04,
              spread: 1.7,
              spreadD: 0.7,
              R: 2.7,
              revD: 1.2,
            }
          : {
              letters: 0.25,
              dur: 0.95,
              stag: 0.055,
              spread: 1.6,
              spreadD: 0.95,
              R: 3.15,
              revD: 1.45,
            };

        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },

          onComplete: () => {
            html.style.overflow = "";
            media.style.clipPath = "none";

            // On rend le DOM propre (texte re-fluide au resize)
            splitTag.revert();
            split1.revert();
            split2.revert();
          },
        });

        // a. Les lettres montent simplement, décalées
        tl.to(
          chars,
          {
            yPercent: 0,
            opacity: 1,
            duration: T.dur,
            stagger: T.stag,
          },
          T.letters
        );

        // b. Les mots s'écartent vers les bords
        tl.to(
          w1,
          {
            x: 0,
            duration: T.spreadD,
            ease: "power3.inOut",
          },
          T.spread
        );

        tl.to(
          w2,
          {
            x: 0,
            duration: T.spreadD,
            ease: "power3.inOut",
          },
          T.spread
        );

        // c. Reveal : la forme s'ouvre au centre, les mots filent vers les coins
        const R = T.R;

        if (!m) {
          tl.set(media, { visibility: "visible" }, R);
        }

        const wordEase = m ? "power3.inOut" : "power4.inOut";

        tl.to(
          w1,
          {
            y: 0,
            duration: m ? 1.05 : T.revD,
            ease: wordEase,
          },
          R
        );

        tl.to(
          w2,
          {
            y: 0,
            duration: m ? 1.05 : T.revD,
            ease: wordEase,
          },
          R
        );

        if (m) {
          // La capsule ne démarre qu'une fois les titres sortis du centre
          const S = R + SHAPE_DELAY_MOBILE;

          tl.set(media, { visibility: "visible" }, S);

          tl.to(
            p,
            {
              w: 100,
              h: 100,
              duration: T.revD,
              ease: "power3.inOut",
              onUpdate: draw,
            },
            S
          );

          tl.to(
            p,
            {
              r: 0,
              duration: T.revD + 0.1,
              ease: "power2.inOut",
              onUpdate: draw,
            },
            S
          );
        } else {
          tl.to(
            p,
            {
              w: 100,
              duration: 1.3,
              ease: "power3.inOut",
              onUpdate: draw,
            },
            R
          );

          tl.to(
            p,
            {
              h: 100,
              duration: 1.4,
              ease: "power3.inOut",
              onUpdate: draw,
            },
            R + 0.1
          );

          tl.to(
            p,
            {
              r: 0,
              duration: 1.5,
              ease: "power2.inOut",
              onUpdate: draw,
            },
            R + 0.1
          );
        }

        tl.to(
          mediaEl,
          {
            scale: 1,
            duration: T.revD + 0.45,
            ease: "power3.out",
          },
          m ? R + SHAPE_DELAY_MOBILE : R
        );

        // d. UI : navigation, accroche et bouton
        tl.to(
          q(".nav-item"),
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.07,
          },
          R + (m ? 0.8 : 1.1)
        );

        tl.to(
          splitTag.lines,
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.12,
          },
          R + (m ? 1.6 : 1.45)
        );

        tl.to(
          q(".cta"),
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
          },
          R + (m ? 1.85 : 1.7)
        );
      }, el);
    };

    // On attend la police pour que la mesure des mots et le split soient justes
    const family = getComputedStyle(w1).fontFamily;

    Promise.race([
      Promise.all([
        document.fonts.load(`100px ${family}`, WORD_1 + WORD_2),
        document.fonts.ready,
      ]),
      new Promise((r) => setTimeout(r, 1500)),
    ]).then(start, start);

    return () => {
      cancelled = true;
      ctx?.revert();

      html.style.overflow = "";
      media.style.clipPath = "";
      media.style.visibility = "";

      w1.style.fontSize = "";
      w2.style.fontSize = "";

      delete el.dataset.ready;
    };
  }, [run]);

  return (
    <section className="hero" ref={root}>
      <style>{EXTRA_CSS}</style>

      <div className="media">
        {heroVideo ? (
          <video
            className="media-el"
            src={heroVideo}
            poster={heroImage}
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="media-el" src={heroImage} alt="" />
        )}
      </div>

      <h1 style={{ position: "absolute", left: -9999 }}>
        {WORD_1} {WORD_2}
      </h1>

      <div className="word casa" style={{ top: "var(--pad)" }}>
        {WORD_1}
      </div>

      <div className="word momo" style={{ bottom: "var(--pad)" }}>
        {WORD_2}
      </div>

      <nav className="nav">
        <div className="nav-links nav-item">
          <a href="#">Apartments</a>
          <a href="#">About</a>
          <a href="#">Contact</a>
        </div>

        <a href="#" className="btn nav-item">
          Book Now <span aria-hidden>↗</span>
        </a>

        <button
          type="button"
          className="menu-btn nav-item"
          style={{ border: 0, fontFamily: "inherit" }}
        >
          Menu
        </button>
      </nav>

      <div className="intro">
        <p className="tagline">
          Boutique Apartments in the Historic Center of Graz
        </p>

        <a href="#" className="btn btn-sm cta">
          <span className="d-only">Book Your Stay</span>
          <span className="m-only">Book Now</span>{" "}
          <span aria-hidden>↗</span>
        </a>
      </div>
    </section>
  );
}
