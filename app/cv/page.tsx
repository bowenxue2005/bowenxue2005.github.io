import type { Metadata } from 'next';
import ProfileLinks from '../components/ProfileLinks';
import StructuredData from '../components/StructuredData';
import { Credit, keepTail } from '../components/WorkEntry';
import { StarCount } from '../components/Stars';
import { experience, papers, people, type Position, type Work } from '../content';
import { repoFromUrl } from '../github';
import { profile } from '../profile';
import { siteUrl } from '../site';

export const metadata: Metadata = {
  title: 'CV',
  alternates: { canonical: '/cv' },
};

const NB = '‑';
const FREEVIDEO = 'https://github.com/FlashML-org/FreeVideo';
const NUNCHAKU = 'https://github.com/nunchux-ai/nunchaku';
const COMFYUI_NUNCHAKU = 'https://github.com/nunchux-ai/ComfyUI-nunchaku';

/** A piece of work named inside a sentence: bold, linked, with its venue after it. */
function Named({ name, href, venue }: { name: string; href: string; venue?: string }) {
  const external = href.startsWith('http');
  return (
    <>
      <strong>
        <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{name}</a>
      </strong>
      {venue && <> (<span className="cv-venue">{venue}</span>)</>}
    </>
  );
}

/** What was done at each position in `experience`, keyed by organisation. The wording is the PDF CV's. */
const workAt: Record<string, React.ReactNode[]> = {
  'UC Berkeley': [
    <>Author and maintainer of <Named name="FreeVideo" href={FREEVIDEO} /><StarCount repo="FlashML-org/FreeVideo" />, which runs MiniMax&nbsp;H3, a 33{NB}billion{NB}parameter video and image model, on a single consumer GPU with as little as 8&nbsp;GB of&nbsp;VRAM. Its adaptive execution planner streams the int8{NB}quantized model block by block across VRAM, system memory and&nbsp;disk.</>,
  ],
  'Stanford University': [
    <>Proposed <Named name="UniAction" href="#pub-uniaction" venue="ICLR 2027" />, a unified action{NB}conditioning framework for world models: one model learns force, camera, hand and robot actions together and outperforms experts trained on each action&nbsp;alone.</>,
  ],
  ByteDance: [
    <>Proposed <Named name="Ring Forcing" href="#pub-ring-forcing" venue="ECCV 2026" />, ring{NB}structured training that teaches an autoregressive video diffusion model to retrieve distant history, so an object keeps its identity after leaving the frame for up to a&nbsp;minute.</>,
  ],
  'MIT HAN Lab': [
    <>Designed <Named name="FourTune" href="#pub-fourtune" venue="ICML 2026" />, the first training framework for diffusion models with 4{NB}bit weights, activations and gradients. It matches full{NB}precision quality in customization, reinforcement learning and distillation with 2.25× lower memory and 2.27× higher throughput than BF16 LoRA on&nbsp;FLUX.1{NB}dev.</>,
    <>Core contributor to <Named name="Nunchaku" href={NUNCHAKU} /><StarCount repo="nunchux-ai/nunchaku" /> and <Named name={`ComfyUI${NB}Nunchaku`} href={COMFYUI_NUNCHAKU} /><StarCount repo="nunchux-ai/ComfyUI-nunchaku" />, the lab’s 4{NB}bit inference engine for diffusion models; integrated PuLID identity customization and built its ComfyUI&nbsp;nodes.</>,
  ],
  Tencent: [
    <>Proposed <Named name="Stand-In" href="#pub-stand-in" venue="CVPR 2026" /><StarCount repo="WeChatCV/Stand-In" />, a lightweight, plug{NB}and{NB}play identity control for video generation with state{NB}of{NB}the{NB}art face similarity, training only 1% extra&nbsp;parameters.</>,
    <>Designed an identity{NB}preserving image generation algorithm that outperforms IP{NB}Adapter and InstantID with 4× faster inference; deployed a fine{NB}tuned SDXL pipeline in&nbsp;<strong>WeChat&nbsp;Channels</strong>.</>,
  ],
};

/** Links as text, the way a CV reads; a repository carries its star count. */
function TextLinks({ links, venue }: { links: Work['links']; venue?: string }) {
  const items = [
    { label: 'Project', href: links.project },
    { label: 'Paper', href: links.paper },
    { label: 'Code', href: links.code },
    { label: 'Models', href: links.models },
    ...(links.more ?? []),
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));
  return (
    <p className="cv-links">
      {venue && <span className="venue">{venue}</span>}
      {items.map(({ label, href }) => {
        const repo = repoFromUrl(href);
        return (
          <span key={label}>
            <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
            {repo && <StarCount repo={repo} />}
          </span>
        );
      })}
    </p>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section className="section" aria-labelledby={id}>
      <h2 id={id} className="section-title">{title}</h2>
      {children}
    </section>
  );
}

/** An entry's heading, with its dates flush right as on a printed CV. */
function Entry({ title, when, id, children }: { title: string; when?: string; id?: string; children: React.ReactNode }) {
  return (
    <article className="cv-entry" id={id}>
      <div className="cv-entry-head">
        <h3 className="cv-title">{title}</h3>
        {when && <span className="cv-when">{when}</span>}
      </div>
      {children}
    </article>
  );
}

/** The line under a position: the advisors, each linked, or the title held. */
function Role({ item }: { item: Position }) {
  if (!item.advisors) return <>{item.role}</>;
  const last = item.advisors.length - 1;
  return (
    <>
      With{' '}
      {item.advisors.map(({ name, at }, index) => (
        <span key={name}>
          <span className="nowrap">
            <a className="person" href={people[name]} target="_blank" rel="noopener noreferrer">Prof. {name}</a>
            {at && <> ({at})</>}
          </span>
          {index < last - 1 && ', '}
          {index === last - 1 && ' and '}
        </span>
      ))}
    </>
  );
}

export default function CVPage() {
  return (
    <main id="main-content" className="page">
      <StructuredData path="/cv" title={`CV · ${profile.name}`} />
      <header className="cv-head">
        <h1>{profile.name}<span lang="zh">{profile.nameZh}</span></h1>
        <p className="cv-field">I work on visual generation, with a focus on controllability and&nbsp;efficiency.</p>
        <div className="cv-contact">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={siteUrl}>{new URL(siteUrl).host}</a>
          <ProfileLinks />
        </div>
      </header>

      <Section id="publications" title="Publications">
        <ol className="cv-pubs">
          {papers.map((paper, index) => (
            <li className="cv-pub" id={`pub-${paper.id}`} key={paper.id}>
              <span className="cv-num">[{index + 1}]</span>
              <div>
                <h3 className="cv-title">{paper.title}: {keepTail(paper.subtitle, 2)}</h3>
                <p className="cv-authors"><Credit text={paper.credit} /></p>
                <TextLinks links={paper.links} venue={paper.venue} />
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="experience" title="Research Experience">
        <div className="cv-list">
          {experience.map((item) => (
            <Entry key={item.org} title={item.org} when={item.when}>
              <p className="cv-sub"><Role item={item} /></p>
              <ul className="cv-bullets">
                {workAt[item.org].map((work, index) => <li key={index}>{work}</li>)}
              </ul>
            </Entry>
          ))}
        </div>
      </Section>

      <Section id="education" title="Education">
        <div className="cv-list">
          <Entry title={`${profile.education.school} (${profile.education.short})`} when={profile.education.when}>
            <p className="cv-sub">{profile.education.degree}</p>
          </Entry>
        </div>
      </Section>
    </main>
  );
}
