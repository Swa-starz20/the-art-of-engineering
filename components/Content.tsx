import { ExhibitVisual } from './ExhibitVisual';
import { Icon } from './Icon';
import { journey, owner, projects, repositoryUrl, skills, type Project } from '../lib/content';
import { stops } from '../lib/route';

export function SiteMark({ href = '/' }: { href?: string }) {
  return <a className="brand" href={href} aria-label="The Art of Engineering home">
    <span className="brand-icon"><Icon name="arch" /></span>
    <span>The Art of<br />Engineering</span>
  </a>;
}

export function ContactLinks() {
  return <div className="actions contact-actions">
    {owner.email && <a className="primary" href={'mailto:' + owner.email}>Email <Icon name="mail" /></a>}
    <a className="outline" href={owner.github} target="_blank" rel="noreferrer">GitHub <Icon name="diagonal" /></a>
    {owner.linkedin && <a className="outline" href={owner.linkedin} target="_blank" rel="noreferrer">LinkedIn <Icon name="diagonal" /></a>}
  </div>;
}

export function ProjectInfo({ project }: { project: Project }) {
  return <>
    <p>{project.summary}</p>
    <ul className="tags" aria-label="Technology stack">{project.stack.map(technology => <li key={technology}>{technology}</li>)}</ul>
    {project.highlight && <p className="project-highlight">{project.highlight}</p>}
    {project.private ? <p className="private-note">
      {owner.email ? <a href={'mailto:' + owner.email + '?subject=' + encodeURIComponent(project.name + ' repository access')}>Request repository access <Icon name="diagonal" /></a> : 'Repository access available upon request.'}
    </p> : <div className="actions">
      {project.repository && <a className="outline" href={repositoryUrl(project.repository)} target="_blank" rel="noreferrer">GitHub repository <Icon name="diagonal" /></a>}
      {project.demo && <a className="primary" href={project.demo} target="_blank" rel="noreferrer">Live demo <Icon name="diagonal" /></a>}
    </div>}
  </>;
}

export function Journey() {
  return <div className="journey-grid">
    <section className="paper-panel">
      <h3>Technical skills</h3>
      <dl>{skills.map(skill => <div className="timeline-item" key={skill.title}><dt>{skill.title}</dt><dd>{skill.detail}</dd></div>)}</dl>
    </section>
    {journey.filter(group => group.entries.length).map(group => <section className="paper-panel" key={group.title}>
      <h3>{group.title}</h3>
      <dl>{group.entries.map(entry => <div className="timeline-item" key={entry.name}>
        <dt>{entry.name}</dt>
        <dd>{entry.detail}</dd>
        {entry.date && <dd className="date">{entry.date}</dd>}
      </div>)}</dl>
    </section>)}
  </div>;
}

export function Portrait() {
  return <figure className="portrait">
    {owner.portrait
      ? <img src={owner.portrait} alt="Professional portrait of Swanand Buchake" width="600" height="750" />
      : <div className="portrait-placeholder"><Icon name="arch" width={50} height={50} />Portrait reserved</div>}
    <figcaption>{owner.name}</figcaption>
  </figure>;
}

export function Painting() {
  return owner.paintings.length
    ? <div className="paintings">{owner.paintings.map(painting => <figure className="portrait" key={painting.src}>
      <img src={painting.src} alt={painting.alt} loading="lazy" width="600" height="750" />
      <figcaption>{painting.title}</figcaption>
    </figure>)}</div>
    : <figure className="portrait"><div className="painting-placeholder"><span>Canvas reserved</span></div><figcaption>Painting collection</figcaption></figure>;
}

export function Directory({ onEnter, notice }: { onEnter?: () => void; notice?: string }) {
  return <div className="directory">
    <header className="masthead"><SiteMark /><div className="mast-actions">
      {onEnter ? <button className="plain" onClick={onEnter}><Icon name="enter" />3D gallery</button> : <a className="plain" href="/"><Icon name="enter" />3D gallery</a>}
      <a className="outline small" href="/resume/">Résumé <Icon name="diagonal" /></a>
    </div></header>
    <nav className="directory-nav" aria-label="Exhibition sections">
      {stops.map(stop => <a key={stop.id} href={'#' + stop.id}>{stop.short}</a>)}
    </nav>
    <main id="content" className="directory-main">
      {notice && <p role="status" className="notice">{notice}</p>}
      <section id="reception" className="directory-section directory-hero">
        <p className="eyebrow ruled">Portfolio · {owner.name}</p>
        <h1>The Art of <em>Engineering</em></h1>
        <p className="lede">{owner.statement}</p><p>{owner.introduction}</p>
        <div className="actions"><a className="primary" href="#projects">See projects <Icon name="arrow" /></a><a className="outline" href="/resume/">Read résumé <Icon name="diagonal" /></a></div>
      </section>
      <section id="courtyard" className="directory-section">
        <p className="eyebrow">The Courtyard</p><h2>Art and engineering</h2>
        <p className="section-copy">{owner.bio}</p><p className="section-copy">{owner.education}</p>
        <div className="portrait-grid"><Portrait /><Painting /></div>
      </section>
      <section id="projects" className="directory-section">
        <p className="eyebrow">Main Exhibition</p><h2>Selected projects</h2>
        <div className="directory-projects">
          {projects.map(project => <article className="directory-project" key={project.id}>
            <ExhibitVisual project={project} />
            <div className="directory-project-copy">
              <p className="eyebrow">{project.category}</p><h3>{project.name}</h3>
              <ProjectInfo project={project} />
            </div>
          </article>)}
        </div>
      </section>
      <section id="craft" className="directory-section">
        <p className="eyebrow">Craft Gallery</p><h2>Work and practice</h2><Journey />
      </section>
      <section id="departure" className="directory-section">
        <p className="eyebrow">Departure</p><h2>Thank you for visiting.</h2>
        <p className="section-copy">If you’re working on something at the intersection of software and art, I’d love to hear from you.</p>
        <ContactLinks />
      </section>
    </main>
    <footer className="directory-footer">{owner.name} · {owner.title}</footer>
  </div>;
}
