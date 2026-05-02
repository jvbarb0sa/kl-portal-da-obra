import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Centralized GSAP plugin registration. Imported once from main.tsx.
// Only free-tier plugins are registered here. Do NOT import Club GreenSock plugins.
gsap.registerPlugin(ScrollTrigger);

// Sensible defaults for the project's animation language.
gsap.defaults({
  ease: 'power2.out',
  duration: 0.5,
});

export { gsap, ScrollTrigger };