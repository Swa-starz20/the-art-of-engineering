'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { owner, projects, type Project } from '../lib/content';
import { distanceAt, exhibitView, stopAt, stops, tourLength, type StopId, type TourInput } from '../lib/route';
import { Icon } from './Icon';
import { ContactLinks, Directory, Journey, Painting, Portrait, ProjectInfo, SiteMark } from './Content';
import { ExhibitVisual } from './ExhibitVisual';
import type { CardName } from './scene/Reception';

const Exhibition = dynamic(() => import('./scene/Exhibition'), { ssr: false });
type Overlay = { kind: 'plan' | 'index' | 'journey' | 'about' } | { kind: 'project'; project: Project };
type View = 'pending' | 'gallery' | 'directory';
const bounded = (value: number, max: number) => Math.max(0, Math.min(max, value));

function LookPad({ input, mobile }: { input: React.RefObject<TourInput>; mobile: boolean }) {
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  return <div className="look-tools">
    <p>{mobile ? 'Drag the Look pad. Swipe the gallery to walk.' : 'Hold right mouse and drag to look around.'}</p>
    <div className="look-actions">
      <button type="button" className="look-pad" aria-label="Look around with arrow keys or drag" onPointerDown={event => {
        if (event.button !== 0) return;
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerMove={event => {
        const drag = pointer.current;
        if (!drag || drag.id !== event.pointerId) return;
        input.current.look?.(event.clientX - drag.x, event.clientY - drag.y);
        drag.x = event.clientX;
        drag.y = event.clientY;
      }} onLostPointerCapture={() => { pointer.current = null; }}
      onKeyDown={event => {
        const vectors: Record<string, [number, number]> = {
          ArrowLeft: [-36, 0], ArrowRight: [36, 0], ArrowUp: [0, -26], ArrowDown: [0, 26],
        };
        const vector = vectors[event.key];
        if (!vector) return;
        event.preventDefault();
        event.stopPropagation();
        input.current.look?.(...vector);
      }}>⤢ <span>Look</span></button>
      <button className="look-reset" onClick={() => input.current.recenter?.()}>Centre view</button>
    </div>
  </div>;
}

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
      <path className="plan-rooms" d="M45 20H280V241H45Z M45 95H94 M109 95H165 M45 165H94 M109 165H165 M165 20V74 M165 88V192 M165 209V241" />
      <path className="plan-route" d="M102 216V62Q102 37 124 37H130Q147 37 147 56V80H195Q221 80 221 109V175Q221 200 196 200H121" />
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
  const input = useRef<TourInput>({ distance: 0, actual: 0, paused: false, jump: null, look: null, recenter: null, wake: null });
  const activeRef = useRef(0);
  const focusReturn = useRef<HTMLElement | null>(null);
  const route = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const restoreStop = useRef<number | null>(null);

  const unavailable = useCallback((reason: 'graphics' | 'performance') => {
    const requestedStop = findStop();
    restoreStop.current = requestedStop >= 0 ? requestedStop : activeRef.current;
    input.current.paused = false;
    setOverlay(null);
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

  const visit = useCallback((distance: number, yaw?: number) => {
    const path = route.current;
    if (!path) return;
    input.current.distance = distance;
    input.current.jump = { distance, yaw };
    input.current.paused = false;
    window.scrollTo({ top: path.offsetTop + (path.offsetHeight - window.innerHeight) * distance / tourLength, behavior: 'instant' });
    input.current.wake?.();
  }, []);

  const go = useCallback((index: number) => visit(distanceAt(stops[bounded(index, stops.length - 1)].time)), [visit]);

  const onTravel = useCallback((distance: number, time: number) => {
    bar.current?.style.setProperty('--progress', String(distance / tourLength));
    const next = stopAt(time);
    if (next === activeRef.current) return;
    activeRef.current = next;
    setActive(next);
    history.replaceState(history.state, '', '#' + stops[next].id);
  }, []);

  useEffect(() => {
    if (view === 'directory') {
      const target = restoreStop.current ?? findStop();
      if (target > 0) document.getElementById(stops[target].id)?.scrollIntoView();
      else if (target === 0) window.scrollTo(0, 0);
      return;
    }
    if (view !== 'gallery') return;
    const path = route.current;
    if (!path) return;
    const update = () => {
      const length = path.offsetHeight - window.innerHeight;
      const controls = input.current;
      if (length <= 0 || controls.paused || controls.jump) return;
      const target = bounded((window.scrollY - path.offsetTop) * tourLength / length, tourLength);
      // Native scroll offsets are rounded to pixels. Keep the exact pose after an explicit visit.
      if (Math.abs(target - controls.distance) < tourLength / length) return;
      controls.distance = target;
      controls.wake?.();
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || !event.cancelable || input.current.paused) return;
      const scale = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? window.innerHeight : 1;
      const delta = event.deltaY * scale;
      if (!delta) return;
      event.preventDefault();
      const length = path.offsetHeight - window.innerHeight;
      const pixelsPerMetre = length / tourLength;
      const maxLead = 4.5 * pixelsPerMetre;
      const current = window.scrollY - path.offsetTop;
      const lead = current - input.current.actual * pixelsPerMetre;
      const stride = Math.sign(delta) * Math.min(Math.abs(delta), 160);
      if (!reduced && lead * stride > 0 && Math.abs(lead) > maxLead) return;
      window.scrollTo({ top: path.offsetTop + current + stride, behavior: 'instant' });
    };
    const hashChange = () => {
      const index = findStop();
      if (index >= 0) go(index);
    };
    const initial = restoreStop.current ?? findStop();
    restoreStop.current = null;
    if (initial >= 0) go(initial);
    else update();
    path.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', hashChange);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', hashChange);
      path.removeEventListener('wheel', wheel);
    };
  }, [go, reduced, view]);

  useEffect(() => {
    if (view !== 'gallery' || ready) return;
    const timer = window.setTimeout(() => unavailable('graphics'), 16000);
    return () => window.clearTimeout(timer);
  }, [view, ready, unavailable]);

  const open = (content: Overlay) => {
    if (!overlay) {
      focusReturn.current = document.activeElement as HTMLElement;
      input.current.paused = true;
      input.current.distance = input.current.actual;
      input.current.wake?.();
    }
    setOverlay(content);
  };
  const closeOverlay = () => {
    input.current.paused = false;
    setOverlay(null);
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
    <div className="tour-scroll" ref={route} style={{ '--walk-metres': tourLength } as CSSProperties}>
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
            <button className="plain mast-index" aria-label="Project index" onClick={() => open({ kind: 'index' })}><Icon name="grid" /><span>Project index</span></button>
            <button className="plain" onClick={() => open({ kind: 'plan' })}><Icon name="plan" /><span>Floor plan</span></button>
            <a className="plain view-switch" aria-label="Text view" href="/directory/" onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); showDirectory(); } }}><Icon name="list" /><span>Text view</span></a>
            <a className="outline small mast-resume" href="/resume/">Résumé <Icon name="diagonal" /></a>
          </div>
        </header>
        <main className="stage" id="content">
          {active > 0 && <h1 className="visually-hidden">{owner.title}</h1>}
          <span className="visually-hidden" role="status">{stop.name}, stop {active + 1} of {stops.length}</span>
          <div className="room">
            {view === 'gallery' && <Exhibition input={input} mobile={mobile} reduced={reduced} onReady={galleryReady} onTravel={onTravel}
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
          <details className="chapter-panel" key={stop.id} open={active === 0 || active === 4}>
            <summary><span>{active === 0 ? 'Swanand Buchake' : stop.name}</span><span className="panel-indicator" aria-hidden="true" /></summary>
            <div className="chapter-content"><Chapter id={stop.id} go={go} open={open} /></div>
          </details>
          {ready && active === 2 && <LookPad input={input} mobile={mobile} />}
          {ready && active === 0 && <div className="walk-hint"><Icon name="down" />Scroll to walk</div>}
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
    {overlay && <ExhibitDialog title={dialogTitle} close={closeOverlay} previousFocus={focusReturn.current}>
      {overlay.kind === 'plan' && <FloorPlan active={active} go={index => { closeOverlay(); requestAnimationFrame(() => go(index)); }} />}
      {overlay.kind === 'index' && <div className="project-index">{projects.map((project, index) =>
        <button key={project.id} className="index-row" onClick={() => showProject(project)}>
          <span className="index-number">{String(index + 1).padStart(2, '0')}</span>
          <span><strong>{project.name}</strong><small>{project.category}</small></span><Icon name="arrow" />
        </button>)}</div>}
      {overlay.kind === 'project' && <div className="project-detail">
        <ExhibitVisual project={overlay.project} loading="eager" />
        <div><p className="eyebrow">{overlay.project.category}</p><ProjectInfo project={overlay.project} />
          <button className="outline locate-exhibit" onClick={() => {
            const view = exhibitView(projects.indexOf(overlay.project));
            closeOverlay();
            requestAnimationFrame(() => visit(view.distance, view.yaw));
          }}>Find this frame <Icon name="arrow" /></button>
          <button className="plain back-index" onClick={() => open({ kind: 'index' })}><Icon name="left" />Exhibition index</button>
        </div>
      </div>}
      {overlay.kind === 'about' && <div className="about-detail">
        <div className="biography"><Portrait /><div><p>{owner.bio}</p><p>{owner.education}</p></div></div>
        <Painting />
      </div>}
      {overlay.kind === 'journey' && <Journey />}
    </ExhibitDialog>}
  </>;
}

function Chapter({ id, go, open }: {
  id: StopId; go: (index: number) => void; open: (overlay: Overlay) => void;
}) {
  switch (id) {
    case 'reception': return <>
      <h1>The Art of <em>Engineering</em></h1>
      <p className="lede">{owner.statement}</p>
      <p className="intro-copy">{owner.introduction} I’m interested in full-stack development, AI and cloud engineering.</p>
      <div className="actions">
        <button className="primary" onClick={() => go(1)}>Begin the tour <Icon name="arrow" /></button>
        <button className="outline" onClick={() => open({ kind: 'index' })}>View projects</button>
      </div>
    </>;
    case 'courtyard': return <>
      <h2>Art and <em>engineering</em></h2>
      <p className="intro-copy">{owner.bio}</p>
      <p className="education-note">{owner.education}</p>
      <div className="actions"><button className="primary" onClick={() => open({ kind: 'about' })}>About Swanand <Icon name="arrow" /></button></div>
    </>;
    case 'projects': return <>
      <h2>Selected <em>projects</em></h2>
      <p className="intro-copy">Explore ten exhibits spanning applied AI, real-time systems, spatial computing and automation.</p>
      <div className="actions"><button className="primary" onClick={() => open({ kind: 'index' })}>Browse all projects <Icon name="grid" /></button></div>
    </>;
    case 'craft': return <>
      <h2>Work and <em>practice</em></h2>
      <p className="intro-copy">An engineering education, frontend development experience and the tools behind the exhibits.</p>
      <div className="actions">
        <button className="primary" onClick={() => open({ kind: 'journey' })}>Professional journey <Icon name="arrow" /></button>
        <a className="outline" href="/resume/">Read résumé</a>
      </div>
    </>;
    case 'departure': return <>
      <h2 className="departure-title">Thank you <em>for visiting.</em></h2>
      <p className="intro-copy">If you’re working on something at the intersection of software and art, I’d love to hear from you.</p>
      <ContactLinks />
    </>;
  }
}
