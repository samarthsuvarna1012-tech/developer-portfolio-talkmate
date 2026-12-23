import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { CursorOrbs } from './components/CursorOrbs';
import { motion, AnimatePresence } from 'motion/react';
import { RoutePath } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeSection } from './components/HomeSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactSection } from './components/ContactSection';

const TalkMatePage = lazy(() => import('./pages/TalkMatePage').then((module) => ({ default: module.TalkMatePage })));
const GlobalAIVoiceWidget = lazy(() => import('./components/GlobalAIVoiceWidget').then((module) => ({ default: module.GlobalAIVoiceWidget })));
const Interactive3DBackground = lazy(() => import('./components/Interactive3DBackground'));

export default function App() {
  const [isVoiceAgentActive, setIsVoiceAgentActive] = useState(false);
  const isNavigatingRef = useRef(false);
  const [currentPath, setCurrentPath] = useState<RoutePath>(() => {
    const path = window.location.pathname;
    if (path.startsWith('/talkmate')) return '/talkmate';
    if (path.startsWith('/about')) return '/about';
    if (path.startsWith('/projects')) return '/projects';
    if (path.startsWith('/contact')) return '/contact';
    return '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.startsWith('/talkmate')) {
        setCurrentPath('/talkmate');
      } else if (path.startsWith('/about')) {
        setCurrentPath('/about');
      } else if (path.startsWith('/projects')) {
        setCurrentPath('/projects');
      } else if (path.startsWith('/contact')) {
        setCurrentPath('/contact');
      } else {
        setCurrentPath('/');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keep the standalone TalkMate route's search and social metadata distinct
  // from the one-page portfolio while preserving a single canonical URL for sections.
  useEffect(() => {
    const isTalkMate = currentPath === '/talkmate';
    const origin = 'https://developer-portfolio-talkmate.vercel.app';
    const title = isTalkMate ? 'TalkMate AI | Samarth Suvarna' : 'Samarth Suvarna | Developer Portfolio';
    const description = isTalkMate
      ? 'Explore TalkMate AI, the portfolio assistant with streaming chat, multiple personas, voice interaction, and supported file uploads.'
      : 'Samarth Suvarna’s student developer portfolio featuring React and TypeScript projects, project highlights, and the TalkMate AI assistant.';
    const canonicalUrl = `${origin}${isTalkMate ? '/talkmate' : '/'}`;

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
  }, [currentPath]);

  // Restore direct section links such as /about and /projects after a full page load.
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/' || path === '/talkmate') return;
    const sectionId = path.slice(1);
    const section = document.getElementById(sectionId);
    if (!section) return;
    isNavigatingRef.current = true;
    window.requestAnimationFrame(() => {
      section.scrollIntoView({ behavior: 'auto' });
      isNavigatingRef.current = false;
    });
  }, []);

  // Scroll spy to update active location in header and URL as user scrolls
  useEffect(() => {
    if (currentPath === '/talkmate') return;

    const sections: { id: string; path: RoutePath }[] = [
      { id: 'home', path: '/' },
      { id: 'about', path: '/about' },
      { id: 'projects', path: '/projects' },
      { id: 'contact', path: '/contact' },
    ];

    const handleScroll = () => {
      if (isNavigatingRef.current) return;

      const scrollPosition = window.scrollY + 200; // offset for fixed navbar
      let activePath: RoutePath = '/';

      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            activePath = section.path;
            break;
          }
        }
      }

      // Bottom of page check (contact)
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 50) {
        activePath = '/contact';
      }

      setCurrentPath((prev) => {
        if (prev !== '/talkmate' && prev !== activePath) {
          window.history.replaceState({}, '', activePath);
          return activePath;
        }
        return prev;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPath]);

  const navigateTo = (path: RoutePath | string) => {
    const normalizedPath = String(path || '/').trim();

    if (!normalizedPath.startsWith('/') || normalizedPath.startsWith('//')) {
      window.open(normalizedPath, '_blank', 'noopener,noreferrer');
      return;
    }

    isNavigatingRef.current = true;
    setCurrentPath(normalizedPath as RoutePath);
    window.history.pushState({}, '', normalizedPath);

    if (normalizedPath === '/talkmate') {
      window.scrollTo(0, 0);
      setTimeout(() => { isNavigatingRef.current = false; }, 400);
    } else {
      const sectionId = normalizedPath.replace('/', '') || 'home';
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        setTimeout(() => { isNavigatingRef.current = false; }, 800);
      }, 50);
    }
  };

  return (
    <div className="portfolio-app-shell min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col selection:bg-[var(--accent-strong)] selection:text-[var(--bg-canvas)] font-sans antialiased">
      <Suspense fallback={null}>{currentPath !== '/talkmate' && <Interactive3DBackground />}</Suspense>
      <CursorOrbs />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-cyan-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950 focus:outline-none focus:ring-2 focus:ring-cyan-300"
      >
        Skip to main content
      </a>
      <Navbar 
        currentPath={currentPath} 
        onNavigate={navigateTo} 
        onOpenGlobalAgent={() => setIsVoiceAgentActive(!isVoiceAgentActive)} 
      />

      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait">
          {currentPath === '/talkmate' ? (
            <motion.div
              key="talkmate-page"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <Suspense fallback={null}>
                <TalkMatePage onNavigate={navigateTo} />
              </Suspense>
            </motion.div>
          ) : (
            <motion.div
              key="main-portfolio-pages"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <HomeSection onNavigate={navigateTo} />
              <AboutSection />
              <ProjectsSection onNavigate={navigateTo} />
              <ContactSection />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigateTo} />

      <Suspense fallback={null}>
        <GlobalAIVoiceWidget 
          isActive={isVoiceAgentActive} 
          onToggle={() => setIsVoiceAgentActive(!isVoiceAgentActive)} 
        />
      </Suspense>
    </div>
  );
}
