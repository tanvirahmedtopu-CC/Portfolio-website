import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import navigateToSection from '../lib/scrollToSection';
import * as lens from '../lib/glass';
import MagneticButton from './ui/MagneticButton';
import { Play, Swap } from './ui/Icons';

// ─── RANDOM COLOR HELPERS ─────────────────────────────────────────────────────
const randomHex = () =>
  '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');

const randomColors = (count) => Array.from({ length: count }, randomHex);

// ─── TUBES BACKGROUND ─────────────────────────────────────────────────────────
const TubesBackground = ({ onClick }) => {
  const canvasRef = useRef(null);
  const tubesRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      if (!canvasRef.current) return;
      try {
        const module = await import(
          /* webpackIgnore: true */
          'https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js'
        );
        if (!mounted) return;

        const TubesCursor = module.default;
        const app = TubesCursor(canvasRef.current, {
          tubes: {
            colors: ['#22d3ee', '#818cf8', '#34d399'],
            lights: {
              intensity: 150,
              colors: ['#06b6d4', '#6366f1', '#10b981', '#0ea5e9'],
            },
          },
        });
        tubesRef.current = app;
      } catch (err) {
        console.error('Tubes load error:', err);
      }
    };

    init();
    return () => { mounted = false; };
  }, []);

  const handleClick = () => {
    if (tubesRef.current) {
      tubesRef.current.tubes.setColors(randomColors(3));
      tubesRef.current.tubes.setLightsColors(randomColors(4));
    }
    onClick?.();
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="absolute inset-0 w-full h-full block"
      style={{ touchAction: 'pan-y', zIndex: 0, willChange: 'transform', transform: 'translateZ(0)' }}
    />
  );
};

// ─── HERO SECTION ─────────────────────────────────────────────────────────────
const HEADLINE = [['Cut', 'by', 'hand.'], ['AI', 'on', 'demand.']];
const LIT = ['hand.'];
const hidden = { opacity: 0, y: 20, filter: 'blur(8px)' };
const shown = { opacity: 1, y: 0, filter: 'blur(0px)' };

const HeroSection = ({ started }) => {
  const sectionRef = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.7], [0.72, 0.92]);

  // Word-by-word stagger container
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.3,
      },
    },
  };

  const wordVariants = {
    hidden: { opacity: 0, y: 30, filter: 'blur(10px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: { duration: 0.7, ease: [0.25, 0.1, 0.25, 1] },
    },
  };

  const go = (event, target) => {
    event.preventDefault();
    navigateToSection(target);
  };

  return (
    <section id="top" ref={sectionRef} className="hero" data-tone="ink" aria-labelledby="hero-heading">
      {/* Keep the signature cursor artwork; avoid a second WebGL renderer. */}
      {!reduced && <TubesBackground />}

      <motion.div className="hero-shade" style={{ opacity: overlayOpacity }} />
      <div className="hero-edge" />

      {/* The copy lets clicks through to the tubes; only the buttons take them. */}
      <motion.div className="shell hero-copy" style={{ y: reduced ? 0 : contentY }}>
        <motion.h1 id="hero-heading" className="display" variants={containerVariants} initial="hidden" animate={started ? 'visible' : 'hidden'}>
          {HEADLINE.map((beat) => (
            <span className="beat" key={beat.join(' ')}>
              {beat.map((word) => (
                <React.Fragment key={word}>
                  <motion.span variants={wordVariants} className="word" style={LIT.includes(word) ? { color: 'var(--cyan)' } : undefined}>
                    {word}
                  </motion.span>{' '}
                </React.Fragment>
              ))}
            </span>
          ))}
        </motion.h1>

        <div className="hero-row">
          <motion.p
            className="lead"
            initial={hidden}
            animate={started ? shown : hidden}
            transition={{ duration: 1, delay: 0.9 }}
          >
            I’m Tanvir, a video editor and AI content producer. I’ve spent five years making videos for US brands like HP and Big Life Journal, with over 30 million views.
          </motion.p>
          <motion.div
            className="hero-actions"
            initial={hidden}
            animate={started ? shown : hidden}
            transition={{ duration: 1, delay: 1.1 }}
          >
            <MagneticButton strength={0.15}>
              <a ref={lens.pill} className="btn glass btn-main" href="#portfolio" onClick={(event) => go(event, '#portfolio')}><Play /> Watch the work</a>
            </MagneticButton>
            <MagneticButton strength={0.15}>
              <a ref={lens.pill} className="btn glass" href="#contact" onClick={(event) => go(event, '#contact')}>Start a project <Swap /></a>
            </MagneticButton>
          </motion.div>
        </div>
      </motion.div>

      {!reduced && (
        <motion.p className="hero-hint label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5, duration: 1 }}>
          <span className="by-mouse">Click anywhere</span><span className="by-touch">Tap</span> to change the colors
        </motion.p>
      )}

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="hidden md:block absolute bottom-7 left-1/2 -translate-x-1/2 pointer-events-none"
        style={{ zIndex: 2 }}
        aria-hidden="true"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-6 h-10 border-2 border-white/20 rounded-full flex items-start justify-center p-2"
        >
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5], height: ['4px', '8px', '4px'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-1 bg-white/50 rounded-full"
          />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
