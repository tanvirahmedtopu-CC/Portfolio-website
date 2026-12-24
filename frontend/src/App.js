import React, { useCallback, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import './styles/site.css';
import './styles/glass.css';

import useSmoothScroll from './hooks/useSmoothScroll';
import Loader from './components/Loader';
import Navigation from './components/Navigation';
import HeroSection from './components/HeroSection';
import PortfolioSection from './components/PortfolioSection';
import WorkflowSection from './components/WorkflowSection';
import BrandsSection from './components/BrandsSection';
import AboutSection from './components/AboutSection';
import ServicesSection from './components/ServicesSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import Player from './components/work/Player';

export default function App() {
  const [started, setStarted] = useState(false); // the loader has begun to open
  const [playing, setPlaying] = useState(null);  // { film, origin } while the player is open
  const [pick, setPick] = useState(null);        // a category asked for from Services
  useSmoothScroll();

  const start = useCallback(() => setStarted(true), []);
  const watch = useCallback((film, origin) => setPlaying({ film, origin }), []);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#portfolio">Skip to the work</a>
      <Loader onOpen={start} />
      <Navigation shown={started} />
      <main>
        <HeroSection started={started} />
        <PortfolioSection onWatch={watch} playing={playing} pick={pick} />
        <WorkflowSection onWatch={watch} />
        <BrandsSection onWatch={watch} />
        <AboutSection />
        <ServicesSection onPick={(kind) => setPick({ kind })} />
        <ContactSection />
      </main>
      <Footer />
      <Player opened={playing} onChange={(film) => setPlaying((now) => ({ ...now, film }))} onClose={() => setPlaying(null)} />
    </MotionConfig>
  );
}
