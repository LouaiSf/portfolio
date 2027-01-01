import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { about, awards, experience, projects, skills, EMAIL, GITHUB, LINKEDIN, type Project } from "@/data/site";
import "./home.css";

const CV = "/louai_soufi_cv.pdf";
const out = { target: "_blank", rel: "noopener noreferrer" };
/** The pictures are already small webp stills, so they are served as they are. */
const Pic = ({ src, alt, w = 768, h = 432 }: { src: string; alt: string; w?: number; h?: number }) => (
  <Image src={src} alt={alt} width={w} height={h} unoptimized />
);

/** As many tags as fit on one line of the card. */
const fit = (tags: string[], room: number) => tags.filter((t) => (room -= t.length + 3) > 0);
const linkText = (p: Project) => (p.link?.includes("github.com") ? "GitHub" : "Try it live");

function Card({ p, big }: { p: Project; big?: boolean }) {
  return (
    <article className={big ? "card big" : "card"}>
      <div className="pic">
        <Pic src={`/city/p/${p.image}.webp`} alt="" />
        {p.link ? <span className="tag go">{linkText(p)}</span> : p.linkLabel && <span className="tag">{p.linkLabel}</span>}
      </div>
      <h3>{p.link ? <a href={p.link} {...out}>{p.title}</a> : p.title}</h3>
      <p>{p.short}</p>
      <ul aria-label="Built with">{fit(p.tags, big ? 60 : 32).map((t) => <li key={t}>{t}</li>)}</ul>
    </article>
  );
}

export default function Home() {
  const [first, ...others] = awards;
  return (
    <div className="home">
      <nav className="top" aria-label="Main">
        <div>
          <a href="#projects">Projects</a><a href="#experience">Experience</a><a href="#awards">Awards</a><a href="#about">About</a><a href="#contact">Contact</a><a href={CV} {...out}>CV</a><Link className="go" href="/explore" prefetch={false}>3D city</Link>
        </div>
      </nav>

      <header className="hero">
        <picture>
          <source media="(max-width: 820px)" srcSet="/city/s/island.webp" />
          <img src="/city/s/hero.webp" alt="The small 3D city you can explore, at golden hour" fetchPriority="high" />
        </picture>
        <div className="hello">
          <h1>Louai Soufi</h1>
          <p>AI engineer and full stack developer in Algiers. I build AI systems and the apps around them.</p>
          <div className="row"><Link className="btn" href="/explore" prefetch={false}>Explore me in my city</Link><a className="btn light" href={CV} {...out}>Open my CV</a></div>
        </div>
        <a className="cue" href="#projects">
          Scroll down to see my work
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v15M5 12.5l7 7 7-7" /></svg>
        </a>
      </header>

      <main>
        <section id="projects">
          <h2>Projects</h2>
          <div className="cards">{projects.map((p, i) => <Card key={p.title} p={p} big={i < 4} />)}</div>
        </section>

        <section id="experience" className="split">
          <div className="still"><Pic src="/city/s/works.webp" alt="The cement works in the 3D city" w={900} h={819} /></div>
          <div>
            <h2>Experience</h2>
            {experience.map((e) => (
              <article className="job" key={e.place}>
                <h3>{e.place}</h3>
                <p className="meta">{e.title}<br />{e.date}</p>
                <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>

        <section id="awards" className="band">
          <div className="split">
            <div>
              <h2>Three first places</h2>
              <article className="lead"><h3>{first.title}</h3><p className="meta">{first.date}</p>{first.points.map((p) => <p key={p}>{p}</p>)}</article>
              <div className="pair">{others.map((a) => <article key={a.title}><h3>{a.title}</h3><p className="meta">{a.date}</p>{a.points.map((p) => <p key={p}>{p}</p>)}</article>)}</div>
            </div>
            <div className="still"><Pic src="/city/s/awards.webp" alt="Three gold cups on a podium in the 3D city" w={900} h={847} /></div>
          </div>
        </section>

        <section id="about">
          <div className="who">
            <Image src="/louai.jpg" alt="Louai Soufi" width={220} height={220} />
            <div><h2>About me</h2>{about.map((a) => <p key={a}>{a}</p>)}<a className="btn" href={CV} {...out}>Open my CV</a></div>
          </div>
          <dl>{skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.split(", ").map((s) => <span key={s}>{s}</span>)}</dd></div>)}</dl>
        </section>
      </main>

      <section id="contact" className="end">
        <Pic src="/city/s/light.webp" alt="The lighthouse and the mailbox in the 3D city" w={1700} h={928} />
        <div className="letter">
          <h2>Write to me</h2>
          <ContactForm />
          <ul><li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li><li><a href={LINKEDIN} {...out}>LinkedIn</a></li><li><a href={GITHUB} {...out}>GitHub</a></li></ul>
        </div>
      </section>
    </div>
  );
}
