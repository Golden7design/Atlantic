"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { slides } from "@/lib/media";

gsap.registerPlugin(CustomEase);
CustomEase.create("wipe", "0.77,0,0.175,1");

const HOLD = 5; // s d'affichage par image
const DUR = 1.5; // s de transition

export default function Slideshow({ play }: { play: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const hero = el?.closest<HTMLElement>(".hero");
    if (!el || !hero || !play) return;

    const items = gsap.utils.toArray<HTMLElement>(".slide", el);
    const count = hero.querySelector<HTMLElement>(".count")!;
    const bar = hero.querySelector<HTMLElement>(".progress i")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const zoom = (i: number) => items[i].querySelector(".slide-zoom");
    const img = (i: number) => items[i].querySelector("img");

    let index = 0;
    let busy = false;
    let timer: gsap.core.Tween | null = null;

    const ctx = gsap.context(() => {});

    // Zoom lent pendant l'affichage + barre de progression
    const dwell = () => {
      if (reduce) return;
      gsap.to(zoom(index), { scale: 1.08, duration: HOLD + DUR, ease: "none" });
      timer = gsap.fromTo(
        bar,
        { scaleX: 0 },
        { scaleX: 1, duration: HOLD, ease: "none", onComplete: () => go(1) }
      );
    };

    // dir = 1 : la nouvelle image arrive de la droite vers la gauche
    const go = (dir: 1 | -1) =>
      ctx.add(() => {
        if (busy) return;
        busy = true;
        timer?.kill();

        const from = index;
        const to = (index + dir + items.length) % items.length;
        index = to;
        count.textContent = String(to + 1).padStart(2, "0");

        gsap.set(items, { zIndex: 0 });
        gsap.set(items[from], { zIndex: 1 });
        gsap.set(items[to], { zIndex: 2, autoAlpha: 1 });
        gsap.set(zoom(to), { scale: 1 });

        const tl = gsap.timeline({
          defaults: { duration: reduce ? 0.3 : DUR, ease: "wipe" },
          onComplete: () => {
            gsap.set(items[from], { autoAlpha: 0 });
            gsap.set(img(from), { clearProps: "transform" });
            busy = false;
            dwell();
          },
        });

        if (reduce) {
          tl.fromTo(items[to], { opacity: 0 }, { opacity: 1 });
          return;
        }

        tl.to(bar, { scaleX: 0, duration: 0.4, ease: "power2.out" }, 0)
          .fromTo(
            items[to],
            { clipPath: dir === 1 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)" },
            0
          )
          // parallaxe : l'image entrante glisse moins vite que son masque
          .fromTo(img(to), { xPercent: 35 * dir, scale: 1.25 }, { xPercent: 0, scale: 1 }, 0)
          .to(img(from), { xPercent: -22 * dir }, 0);
      });

    const onClick = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-dir]");
      if (b) go(b.dataset.dir === "1" ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };

    // Glisser au doigt ou à la souris
    let startX: number | null = null;
    const onDown = (e: PointerEvent) => {
      startX = (e.target as HTMLElement).closest("a, button") ? null : e.clientX;
    };
    const onUp = (e: PointerEvent) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    };
    const noDrag = (e: Event) => e.preventDefault();

    hero.addEventListener("click", onClick);
    hero.addEventListener("pointerdown", onDown);
    hero.addEventListener("pointerup", onUp);
    hero.addEventListener("dragstart", noDrag);
    window.addEventListener("keydown", onKey);
    ctx.add(dwell);

    return () => {
      hero.removeEventListener("click", onClick);
      hero.removeEventListener("pointerdown", onDown);
      hero.removeEventListener("pointerup", onUp);
      hero.removeEventListener("dragstart", noDrag);
      window.removeEventListener("keydown", onKey);
      ctx.revert();
      count.textContent = "01";
    };
  }, [play]);

  return (
    <div className="show" ref={root}>
      {slides.map((src) => (
        <div className="slide" key={src}>
          <div className="slide-zoom">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" />
          </div>
        </div>
      ))}
    </div>
  );
}