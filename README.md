# Casa Momo — reveal animation (Next.js + GSAP)

```bash
npm install
npm run dev
```

- **Touche `R`** : rejoue l'intro.
- **Média** : remplace `public/hero.jpg` (ou renseigne `heroVideo` dans `lib/media.ts`).
- **Police** : change `--display` dans `app/globals.css` (Gloock par défaut, via Google Fonts dans `app/layout.tsx`).
- **Timing** : tout est dans `components/Hero.tsx` (timeline GSAP, `R = 3.15` = début du reveal).
