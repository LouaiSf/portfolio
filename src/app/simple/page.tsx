import type { Metadata } from "next";
import Link from "next/link";
import { AboutView, AwardsView, ContactView, ExperienceView, ProjectView } from "@/components/Content";
import { projects } from "@/data/site";

export const metadata: Metadata = {
  title: "Louai Soufi, AI engineer: simple version",
  description: "Projects, experience, awards and contact details of Louai Soufi on one page.",
};

export default function Simple() {
  return (
    <div className="simple">
      <header>
        <h1>Louai Soufi</h1>
        <p>AI engineer and full stack developer in Algiers.</p>
        <nav aria-label="Main"><a href="#projects">Projects</a><a href="#experience">Experience</a><a href="#awards">Awards</a><a href="#about">About</a><a href="#contact">Contact</a><a href="/louai_soufi_cv.pdf" target="_blank">CV</a><Link href="/">Visit the 3D city</Link></nav>
      </header>
      <main>
        <section id="projects"><h2>Projects</h2><div className="grid">{projects.map((p) => <article key={p.title}><ProjectView p={p} /></article>)}</div></section>
        <section id="experience" className="narrow"><ExperienceView /></section>
        <section id="awards" className="narrow"><AwardsView /></section>
        <section id="about" className="narrow"><AboutView /></section>
        <section id="contact" className="narrow"><ContactView /></section>
      </main>
    </div>
  );
}
