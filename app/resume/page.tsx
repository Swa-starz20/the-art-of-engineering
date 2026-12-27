import type { Metadata } from 'next';
import { ContactLinks, Journey, SiteMark } from '../../components/Content';
import { Icon } from '../../components/Icon';
import { owner } from '../../lib/content';
import { PrintButton } from './print-button';

export const metadata: Metadata = { title: 'Résumé | Swanand Buchake' };

export default function ResumePage() {
  return <div className="directory resume">
    <header className="masthead"><SiteMark /><div className="mast-actions"><a className="plain" href="/directory/#projects">Projects <Icon name="diagonal" /></a><PrintButton /></div></header>
    <main className="directory-main">
      <section className="directory-section resume-hero"><p className="eyebrow ruled">Résumé</p>
        <h1>{owner.name}</h1><p className="lede">Software Engineer</p>
        <p className="section-copy">Project experience in full-stack applications, Java Spring Boot, REST APIs and Python automation. Interested in applied AI and cloud engineering.</p>
        <ContactLinks />
      </section>
      <section className="directory-section"><Journey /></section>
    </main>
  </div>;
}
