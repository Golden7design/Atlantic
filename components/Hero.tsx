"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import Slideshow from "./Slideshow";
import { slides } from "@/lib/media";

gsap.registerPlugin(SplitText, CustomEase);
CustomEase.create("reveal", "0.85,0,0.12,1");

const WORD_1 = "ATLANTIC";
const WORD_2 = "PALACE";
const MOBILE_MAX = 720;
const MOBILE_TILT = false; // Désactive l'inclinaison des mots sur mobile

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
  const [play, setPlay] = useState(false); // diaporama : démarre après l'intro

  // Touche "R" : rejouer l'intro
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey) {
        window.scrollTo(0, 0);
        setPlay(false);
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
        setPlay(true);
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

        gsap.set(q(".nav-item"), { opacity: 0, y: -14 });
        gsap.set(splitTag.lines, { yPercent: 115 });
        gsap.set(q(".cta"), { opacity: 0, y: 10 });
        gsap.set(q(".controls"), { autoAlpha: 0 });

        // Masque de l'image : une seule progression (0 → 1), aucune étape.
        // La forme part d'une taille nulle : rien n'est visible avant l'écart des mots.
        const shape = { t: 0 };

        const draw = () => {
          const lead = shape.t * 100;
          const trail = Math.pow(shape.t, 1.25) * 100;
          // desktop : pilule horizontale, mobile : capsule verticale
          const w = m ? trail : lead;
          const h = m ? lead : trail;
          const ix = (100 - w) / 2;
          const iy = (100 - h) / 2;
          const radius = (1 - shape.t) * (m ? 160 : 240);

          media.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${radius}px)`;
        };

        draw();

        html.style.overflow = "hidden";
        el.dataset.ready = "1";

        // 3. Timeline
        const T = m
          ? { letters: 0.1, dur: 0.8, stag: 0.04, split: 1.3, splitD: 1.1, open: 2.2 }
          : { letters: 0.2, dur: 0.95, stag: 0.055, split: 1.45, splitD: 1.35, open: 2.5 };

        const S = T.split; // les mots s'écartent, la forme naît
        const R = S + 0.75; // les mots partent vers les coins, sans s'arrêter

        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },

          onComplete: () => {
            html.style.overflow = "";
            media.style.clipPath = "none";
            setPlay(true);

            // On rend le DOM propre (texte re-fluide au resize)
            splitTag.revert();
            split1.revert();
            split2.revert();
          },
        });

        // a. Les lettres montent, décalées
        tl.to(
          chars,
          { yPercent: 0, opacity: 1, duration: T.dur, stagger: T.stag },
          T.letters
        );

        // b. Écart horizontal puis montée / descente : les deux se chevauchent
        tl.to([w1, w2], { x: 0, duration: T.splitD, ease: "power3.inOut" }, S);
        tl.to([w1, w2], { y: 0, duration: T.open - 0.6, ease: "power3.inOut" }, R);

        // c. Reveal : la forme s'ouvre entre les mots jusqu'au plein écran
        tl.to(
          shape,
          { t: 1, duration: T.open, ease: "reveal", onUpdate: draw },
          S + 0.1
        );

        // l'image se pose lentement et s'éclaire à l'intérieur de la forme
        tl.fromTo(
          mediaEl,
          { scale: 1.6, filter: "brightness(1.35)" },
          {
            scale: 1,
            filter: "brightness(1)",
            duration: T.open + 0.5,
            ease: "power3.inOut",
            clearProps: "filter",
          },
          S + 0.1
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

        tl.to(q(".controls"), { autoAlpha: 1, duration: 0.8 }, R + 1.6);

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
        <div className="media-el show-wrap" style={{ width: "100%", height: "100%" }}>
          <Slideshow key={run} play={play} />
        </div>
        <div className="shade" />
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

      <div className="controls">
        <span><span className="count">01</span> / {String(slides.length).padStart(2, "0")}</span>
        <span className="progress" aria-hidden><i /></span>
        <button type="button" data-dir="-1" aria-label="Image précédente">←</button>
        <button type="button" data-dir="1" aria-label="Image suivante">→</button>
      </div>

      <div className="intro">
        <p className="tagline">
          Beyond the ordinary. A refined escape where every detail is designed around you.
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