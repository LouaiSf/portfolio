import Image from "next/image";
import { about, awards, experience, skills, EMAIL, GITHUB, LINKEDIN, type Project } from "@/data/site";
import ContactForm from "./ContactForm";

export function ProjectView({ p, picture = true }: { p: Project; picture?: boolean }) {
  return (
    <>
      {picture && <Image className="shot" src={`/projects/${p.image}.jpg`} alt={`${p.title} preview`} width={800} height={450} sizes="(max-width: 820px) 92vw, 400px" />}
      <h2 tabIndex={-1}>{p.title}</h2>
      <p>{p.longDescription ?? p.description}</p>
      <ul className="tags" aria-label="Built with">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      {p.link ? <a className="btn" href={p.link} target="_blank" rel="noopener noreferrer">{p.linkLabel}</a> : p.linkLabel && <p className="note">{p.linkLabel}</p>}
    </>
  );
}

export const AboutView = () => (
  <>
    <div className="me"><Image src="/louai.jpg" alt="Louai Soufi" width={120} height={120} /><h2 tabIndex={-1}>About me</h2></div>
    {about.map((a) => <p key={a}>{a}</p>)}
    <h3>What I work with</h3>
    <dl className="skills">{skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <a className="btn" href="/louai_soufi_cv.pdf" target="_blank">Open my CV</a>
  </>
);

export const ExperienceView = () => (
  <>
    <h2 tabIndex={-1}>Experience</h2>
    {experience.map((e) => (
      <article className="entry" key={e.place}><h3>{e.place}</h3><p className="role">{e.title}<br />{e.date}</p><ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul></article>
    ))}
  </>
);

export const AwardsView = () => (
  <>
    <h2 tabIndex={-1}>Three first places</h2>
    {awards.map((a) => (
      <article className="entry" key={a.title}><h3>{a.title}</h3><p className="role">1st place, {a.date}</p>{a.points.map((p) => <p key={p}>{p}</p>)}</article>
    ))}
  </>
);

export const ContactView = () => (
  <>
    <h2 tabIndex={-1}>Write to me</h2>
    <ContactForm />
    <ul className="links">
      <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
      <li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
      <li><a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a></li>
    </ul>
  </>
);
