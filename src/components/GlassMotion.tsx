import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion, useReducedMotion } from 'motion/react';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

export function useSmoothScroll(page: string) {
  useLayoutEffect(() => {
    const preferences = gsap.matchMedia();
    preferences.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ duration: 0.95, allowNestedScroll: true });
      const tick = (time: number) => lenis.raf(time * 1000);
      const scrollChanged = () => ScrollTrigger.update();
      lenis.on('scroll', scrollChanged);
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });
    return () => preferences.revert();
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    ScrollTrigger.refresh();
  }, [page]);
}

export function RevealTitle({
  children, className = '', icon, as: Tag = 'h1',
}: {
  children: string;
  className?: string;
  icon?: ReactNode;
  as?: 'h1' | 'h2';
}) {
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const node = heading.current;
    if (!node) return;
    const preferences = gsap.matchMedia();
    preferences.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(node.querySelectorAll('.reveal-word'), {
        yPercent: 105,
        opacity: 0,
        duration: 0.54,
        stagger: 0.065,
        ease: 'power3.out',
        scrollTrigger: { trigger: node, start: 'top 93%', once: true },
      });
    });
    return () => preferences.revert();
  }, [children]);

  return (
    <Tag ref={heading} className={className} aria-label={children}>
      {icon && <span aria-hidden="true" className="reveal-icon">{icon}</span>}
      <span aria-hidden="true" className="reveal-text">
        {children.trim().split(/\s+/).map((word, index) => (
          <span key={index}>{index > 0 ? ' ' : ''}<span className="reveal-clip"><span className="reveal-word">{word}</span></span></span>
        ))}
      </span>
    </Tag>
  );
}

export function GlassCard({ className = '', ...props }: ComponentProps<typeof motion.div>) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`glass-panel ${className}`}
      {...props}
    />
  );
}
