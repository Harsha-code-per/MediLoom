/**
 * GSAP entrance, ScrollTrigger reveal, and pointer-driven 3D parallax helpers for MediLoom.
 * Honors prefers-reduced-motion via gsap.matchMedia() and exposes small pure animation functions.
 * Collaborators: src/client/pages/LandingPage.tsx, Hero3DStage.tsx
 * Governs: EFFICIENCY.md › GPU Composited Transforms, ACCESSIBILITY.md › Reduced Motion
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const BASE_ROTATE_X = 7;
const BASE_ROTATE_Y = -9;

/** Check whether user and browser environment permit motion playback. */
export function canAnimateMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function playHeroIntroAndLoop(): void {
  gsap.from('.hero-entrance', {
    y: 12,
    duration: 0.5,
    stagger: 0.06,
    ease: 'power3.out',
    clearProps: 'transform',
  });
  gsap.to('.stage-hud-float', {
    y: -7,
    duration: 2.6,
    repeat: -1,
    yoyo: true,
    stagger: 0.35,
    ease: 'sine.inOut',
  });
  gsap.to('.stage-arc-pulse', { strokeDashoffset: -32, duration: 1.5, repeat: -1, ease: 'none' });
}

function attachScrollReveals(): void {
  gsap.utils.toArray<HTMLElement>('.scroll-reveal-card').forEach((card) => {
    gsap.from(card, {
      y: 18,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: card, start: 'top 92%', once: true },
    });
  });
}

/** Initialize GSAP hero and scroll reveals scoped to rootEl; returns a cleanup callback. */
export function mountLandingAnimations(rootEl: HTMLDivElement): () => void {
  if (!canAnimateMotion()) {
    return () => undefined;
  }
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia(rootEl);
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    playHeroIntroAndLoop();
    attachScrollReveals();
  });
  return () => {
    mm.revert();
  };
}

/** Smoothly tilt a 3D perspective stage toward the normalized pointer coordinates. */
export function tiltStageFromPointer(el: HTMLElement, nx: number, ny: number): void {
  if (!canAnimateMotion()) {
    return;
  }
  gsap.to(el, {
    rotateY: BASE_ROTATE_Y + nx * 12,
    rotateX: BASE_ROTATE_X - ny * 10,
    duration: 0.4,
    ease: 'power2.out',
  });
}

/** Ease a 3D perspective stage back to its resting isometric angle. */
export function resetStageTilt(el: HTMLElement): void {
  if (!canAnimateMotion()) {
    return;
  }
  gsap.to(el, {
    rotateY: BASE_ROTATE_Y,
    rotateX: BASE_ROTATE_X,
    duration: 0.65,
    ease: 'power3.out',
  });
}
