'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { owner, projects, type Project } from '../lib/content';
import { stops, type StopId } from '../lib/route';
import { Icon } from './Icon';
import { ContactLinks, Directory, Journey, Painting, Portrait, ProjectInfo, SiteMark } from './Content';
import { ExhibitVisual } from './ExhibitVisual';
import type { CardName } from './scene/Reception';

const Exhibition = dynamic(() => import('./scene/Exhibition'), { ssr: false });
type Overlay = { kind: 'plan' | 'index' | 'journey' | 'about' } | { kind: 'project'; project: Project };
type View = 'pending' | 'gallery' | 'directory';
const bounded = (value: number, max: number) => Math.max(0, Math.min(max, value));

function findStop() {
  const hash = window.location.hash.slice(1);
  return stops.findIndex(stop => stop.id === hash);
}

function supportsGallery() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function FloorPlan({ active, go }: { active: number; go: (index: number) => void }) {
  return <div className="floor-plan">
    <svg className="plan-image" viewBox="0 0 320 270" role="img" aria-label="Floor plan showing the loop from Reception through the Courtyard, Main Exhibition and Craft Gallery, back to Reception">
      <path className="plan-rooms" d="M45 20H280V241H45Z M45 95H165 M45 165H165 M165 20V241" />
      <path className="plan-route" d="M102 216V58H221V200H121" />
      <circle cx="102" cy="216" r="6" /><circle cx="102" cy="128" r="6" /><circle cx="102" cy="58" r="6" />
      <circle cx="221" cy="128" r="6" /><circle cx="121" cy="200" r="6" />
      <g className="plan-text"><text x="75" y="199">01</text><text x="75" y="131">02</text><text x="75" y="61">03</text><text x="233" y="132">04</text><text x="123" y="187">05</text></g>
    </svg>
    <ol className="plan-nav">{stops.map((stop, index) => <li key={stop.id}>
      <button className="index-row" onClick={() => go(index)} aria-current={active === index ? 'step' : undefined}>
        <span className="index-number">0{index + 1}</span><span>{stop.name}</span><Icon name="arrow" />
      </button>
    </li>)}</ol>
  </div>;
}

function ExhibitDialog({ children, title, close, previousFocus }: {
  children: ReactNode; title: string; close: () => void; previousFocus: HTMLElement | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.documentElement.style.overflow = overflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [previousFocus]);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.scrollTop = 0;
    dialog.querySelector<HTMLButtonElement>('.icon-button')?.focus({ preventScroll: true });
  }, [title]);
  return <dialog ref={ref} className="exhibit-dialog" aria-labelledby="dialog-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="dialog-inner">
      <header className="dialog-header"><h2 id="dialog-title">{title}</h2>
        <button className="icon-button" aria-label="Close overlay" onClick={close} autoFocus><Icon name="close" /></button>
      </header>
      {children}
    </div>
  </dialog>;
}

export function Portfolio() {
  const [view, setView] = useState<View>('pending');
  const [notice, setNotice] = useState('');
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState(0);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const progress = useRef(0);
  const activeRef = useRef(0);
  const focusReturn = useRef<HTMLElement | null>(null);
  const route = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const restoreStop = useRef<number | null>(null);
  const sectionTitle = useRef<HTMLHeadingElement>(null);

  const unavailable = useCallback((reason: 'graphics' | 'performance') => {
    const requestedStop = findStop();
    restoreStop.current = requestedStop >= 0 ? requestedStop : activeRef.current;
    setNotice(reason === 'performance'
      ? 'The exhibition switched to text view to keep browsing responsive.'
      : '3D graphics are unavailable. The full exhibition is available in text view.');
    setView('directory');
  }, []);

  const enter = useCallback((keepPlace = false) => {
    if (keepPlace) {
      const current = stops.findLastIndex(stop => (document.getElementById(stop.id)?.getBoundingClientRect().top ?? Infinity) < 160);
      restoreStop.current = current >= 0 ? current : 0;
    }
    if (!supportsGallery()) {
      unavailable('graphics');
      return;
    }
    setReady(false);
    setNotice('');
    setView('gallery');
  }, [unavailable]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const small = window.matchMedia('(max-width: 760px), (pointer: coarse)');
    const update = () => { setReduced(motion.matches); setMobile(small.matches); };
    update();
    motion.addEventListener('change', update);
    small.addEventListener('change', update);
    enter();
    return () => { motion.removeEventListener('change', update); small.removeEventListener('change', update); };
  }, [enter]);

  const go = useCallback((index: number, behavior?: ScrollBehavior) => {
    if (!route.current) return;
    const stop = bounded(index, stops.length - 1);
    const room = (route.current.offsetHeight - window.innerHeight) / 4;
    window.scrollTo({ top: route.current.offsetTop + room * stop, behavior: behavior ?? (reduced ? 'instant' : 'smooth') });
  }, [reduced]);

  useEffect(() => {
    if (view === 'directory') {
      const target = restoreStop.current ?? findStop();
      if (target > 0) document.getElementById(stops[target].id)?.scrollIntoView();
      else if (target === 0) window.scrollTo(0, 0);
      return;
    }
    if (view !== 'gallery') return;
    const update = () => {
      const path = route.current;
      if (!path) return;
      const distance = path.offsetHeight - window.innerHeight;
      const current = distance > 0 ? bounded((window.scrollY - path.offsetTop) * 4 / distance, 4) : 0;
      progress.current = current;
      bar.current?.style.setProperty('--progress', String(current / 4));
      // Preserve the current chapter until the bulk of the next room is in view.
      const next = bounded(Math.floor(current + 0.43), 4);
      if (next !== activeRef.current) {
        activeRef.current = next;
        setActive(next);
        history.replaceState(history.state, '', '#' + stops[next].id);
      }
    };
    const hashChange = () => {
      const index = findStop();
      if (index >= 0) go(index, 'instant');
    };
    const initial = restoreStop.current ?? findStop();
    restoreStop.current = null;
    if (initial >= 0) go(initial, 'instant');
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', hashChange);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', hashChange);
    };
  }, [go, view]);

  useEffect(() => {
    if (view !== 'gallery' || ready) return;
    const timer = window.setTimeout(() => unavailable('graphics'), 16000);
    return () => window.clearTimeout(timer);
  }, [view, ready, unavailable]);

  const open = (content: Overlay) => {
    if (!overlay) focusReturn.current = document.activeElement as HTMLElement;
    setOverlay(content);
  };
  const showProject = (project: Project) => open({ kind: 'project', project });
  const showDirectory = () => { restoreStop.current = activeRef.current; setView('directory'); };

  function activateCard(card: CardName) {
    if (card === 'Résumé') window.location.assign('/resume/');
    if (card === 'Email' && owner.email) window.location.assign('mailto:' + owner.email);
    if (card === 'GitHub') window.open(owner.github, '_blank', 'noopener,noreferrer');
    if (card === 'LinkedIn' && owner.linkedin) window.open(owner.linkedin, '_blank', 'noopener,noreferrer');
  }

  function onNav(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(index);
  }

  const galleryReady = useCallback(() => setReady(true), []);
  if (view === 'directory') return <Directory notice={notice} onEnter={notice ? undefined : () => enter(true)} />;

  const stop = stops[active];
  const dialogTitle = overlay?.kind === 'project' ? overlay.project.name : {
    plan: 'Floor plan', index: 'Exhibition index', journey: 'Work and practice', about: 'Art and engineering',
  }[overlay?.kind ?? 'plan'];

  return <>
    <a className="skip-link" href="/directory/">Skip to portfolio content</a>
    <div className="tour-scroll" ref={route}>
      <div className="shell" onKeyDown={event => {
        if (overlay || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          go(active + (event.key === 'ArrowRight' ? 1 : -1));
        }
      }}>
        <header className="masthead">
          <SiteMark />
          <div className="mast-actions">
            <button className="plain" onClick={() => open({ kind: 'plan' })}><Icon name="plan" /><span>Floor plan</span></button>
            <a className="plain view-switch" href="/directory/" onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); showDirectory(); } }}><Icon name="list" /><span>Text view</span></a>
            <a className="outline small mast-resume" href="/resume/">Résumé <Icon name="diagonal" /></a>
          </div>
        </header>
        <main className="stage" id="content">
          <div className="chapter-panel" key={stop.id}>
            <p className="eyebrow chapter-kicker"><span className="kicker-line" />{active === 0 ? 'Portfolio · Swanand Buchake' : stop.name}</p>
            <Chapter id={stop.id} headingRef={sectionTitle} go={go} open={open} />
          </div>
          <div className="room">
            {view === 'gallery' && <Exhibition progress={progress} mobile={mobile} reduced={reduced} onReady={galleryReady}
              onUnavailable={unavailable} onProject={showProject} onCard={activateCard} />}
            {!ready && <div className="loading-room" role="status">
              <Icon name="arch" width="44" height="44" /><span>Opening the gallery…</span><a href="/directory/">Browse in text view</a>
            </div>}
            <div className="room-label"><span className="live-dot" />{stop.name}<span className="room-count">0{active + 1} / 05</span></div>
            {ready && active === 0 && <div className="desk-links" aria-label="Reception cards">
              <a href="/resume/"><Icon name="paper" />Résumé</a>
              <a href={owner.github} target="_blank" rel="noreferrer">GitHub <Icon name="diagonal" /></a>
              {owner.linkedin && <a href={owner.linkedin} target="_blank" rel="noreferrer">LinkedIn <Icon name="diagonal" /></a>}
            </div>}
          </div>
        </main>
        <footer className="tour-footer">
          <div ref={bar} className="progress-line" role="presentation"><span /></div>
          <nav className="stops" aria-label="Exhibition route">
            {stops.map((item, index) => <a href={'#' + item.id} onClick={event => onNav(event, index)} key={item.id}
              aria-current={active === index ? 'step' : undefined}>
              <span className="stop-index">0{index + 1}</span><span>{item.short}</span>
            </a>)}
          </nav>
          <div className="tour-controls">
            <button className="icon-button" aria-label="Previous section" disabled={active === 0} onClick={() => go(active - 1)}><Icon name="left" /></button>
            <button className="icon-button" aria-label="Next section" disabled={active === 4} onClick={() => go(active + 1)}><Icon name="arrow" /></button>
          </div>
        </footer>
      </div>
    </div>
    {overlay && <ExhibitDialog title={dialogTitle} close={() => setOverlay(null)} previousFocus={focusReturn.current}>
      {overlay.kind === 'plan' && <FloorPlan active={active} go={index => { setOverlay(null); requestAnimationFrame(() => go(index)); }} />}
      {overlay.kind === 'index' && <div className="project-index">{projects.map((project, index) =>
        <button key={project.id} className="index-row" onClick={() => showProject(project)}>
          <span className="index-number">{String(index + 1).padStart(2, '0')}</span>
          <span><strong>{project.name}</strong><small>{project.category}</small></span><Icon name="arrow" />
        </button>)}</div>}
      {overlay.kind === 'project' && <div className="project-detail">
        <ExhibitVisual project={overlay.project} loading="eager" />
        <div><p className="eyebrow">{overlay.project.category}</p><ProjectInfo project={overlay.project} />
          <button className="plain back-index" onClick={() => open({ kind: 'index' })}><Icon name="left" />Exhibition index</button>
        </div>
      </div>}
      {overlay.kind === 'about' && <div className="about-detail">
        <p>{owner.bio}</p><p>{owner.education}</p><div className="portrait-grid"><Portrait /><Painting /></div>
      </div>}
      {overlay.kind === 'journey' && <Journey />}
    </ExhibitDialog>}
  </>;
}

function Chapter({ id, go, open, headingRef }: {
  id: StopId; go: (index: number) => void; open: (overlay: Overlay) => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  switch (id) {
    case 'reception': return <>
      <h1 ref={headingRef}>The Art of <em>Engineering</em></h1>
      <p className="lede">{owner.statement}</p>
      <p className="intro-copy">{owner.introduction} I’m interested in full-stack development, AI and cloud engineering.</p>
      <div className="actions">
        <button className="primary" onClick={() => go(1)}>Begin the tour <Icon name="arrow" /></button>
        <button className="outline" onClick={() => open({ kind: 'index' })}>View projects</button>
      </div>
      <div className="scroll-cue"><Icon name="down" />Scroll to walk through the gallery</div>
    </>;
    case 'courtyard': return <>
      <h2 ref={headingRef}>Art and <em>engineering</em></h2>
      <p className="intro-copy">{owner.bio}</p>
      <p className="education-note">{owner.education}</p>
      <div className="actions"><button className="primary" onClick={() => open({ kind: 'about' })}>About Swanand <Icon name="arrow" /></button></div>
    </>;
    case 'projects': return <>
      <h2 ref={headingRef}>Selected <em>projects</em></h2>
      <p className="intro-copy">Explore ten exhibits spanning applied AI, real-time systems, spatial computing and automation.</p>
      <div className="featured-projects">{[projects[0], projects[1], projects[7]].map(project =>
        <button key={project.id} className="index-row" onClick={() => open({ kind: 'project', project })}>{project.name}<Icon name="arrow" /></button>)}</div>
      <div className="actions"><button className="primary" onClick={() => open({ kind: 'index' })}>Browse all projects <Icon name="grid" /></button></div>
    </>;
    case 'craft': return <>
      <h2 ref={headingRef}>Work and <em>practice</em></h2>
      <p className="intro-copy">An engineering education, frontend development experience and the tools behind the exhibits.</p>
      <div className="actions">
        <button className="primary" onClick={() => open({ kind: 'journey' })}>Professional journey <Icon name="arrow" /></button>
        <a className="outline" href="/resume/">Read résumé</a>
      </div>
    </>;
    case 'departure': return <>
      <h2 ref={headingRef}>Thank you <em>for visiting.</em></h2>
      <p className="intro-copy">If you’re working on something at the intersection of software and art, I’d love to hear from you.</p>
      <ContactLinks />
    </>;
  }
}
