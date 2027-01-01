"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { places, projects, tour, type PlaceId } from "@/data/site";
import type { City } from "@/city/engine";
import { AboutView, AwardsView, ContactView, ExperienceView, ProjectView } from "./Content";

type Phase = "loading" | "welcome" | "explore" | "place" | "failed";
const MENU: PlaceId[] = ["projects", "experience", "awards", "about", "contact"];
const isPlace = (s: string): s is PlaceId => places.some((p) => p.id === s);

export default function CityApp({ font }: { font: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), city = useRef<City | null>(null), pins = useRef(new Map<PlaceId, HTMLElement>());
  const panel = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [load, setLoad] = useState(0);
  const [place, setPlace] = useState<PlaceId | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const [hover, setHover] = useState<PlaceId | null>(null);
  const [current, setCurrent] = useState(0);
  const [hint, setHint] = useState(true);
  const [menu, setMenu] = useState(false);

  const visit = useCallback((id: PlaceId, tourStep: number | null = null) => {
    setPlace(id); setStep(tourStep); setPhase("place"); setMenu(false);
    city.current?.visit(id);
    history.replaceState(null, "", `#${id}`);
  }, []);
  const explore = useCallback(() => {
    setPlace(null); setStep(null); setPhase("explore"); setMenu(false);
    city.current?.explore();
    history.replaceState(null, "", location.pathname);
  }, []);

  useEffect(() => {
    let gone = false;
    const timer = setTimeout(async () => {
      try {
        const { createCity } = await import("@/city/engine");
        await document.fonts.load(`800 40px ${font}`).catch(() => null);
        if (gone || !canvas.current) return;
        const c = await createCity(canvas.current, pins.current, projects.map((p) => p.image), font, {
          progress: (p) => !gone && setLoad(p),
          ready: () => null,
          select: (id) => visit(id),
          hover: setHover,
          project: setCurrent,
          moved: () => setHint(false),
        });
        if (gone) return c.dispose();
        city.current = c;
        if (process.env.NODE_ENV !== "production") (window as unknown as { city: City }).city = c;
        const want = location.hash.slice(1);
        if (isPlace(want)) visit(want);
        else { setPhase("welcome"); c.hello(); }
      } catch (e) {
        console.error(e);
        if (!gone) setPhase("failed");
      }
    }, 0);
    return () => { gone = true; clearTimeout(timer); city.current?.dispose(); city.current = null; };
  }, [font, visit]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea")) return;
      if (e.key === "Escape" && phase === "place") explore();
      if (place === "projects" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) turn(e.key === "ArrowRight" ? 1 : -1);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });
  useEffect(() => {
    if (phase !== "place") return;
    panel.current?.scrollTo(0, 0);
    panel.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  }, [place, phase]);

  const turn = (d: number) => { const i = (current + d + projects.length) % projects.length; setCurrent(i); city.current?.project(i); };
  const pick = (i: number) => { setCurrent(i); city.current?.project(i); panel.current?.scrollTo({ top: 0, behavior: "smooth" }); };

  const named = places.find((p) => p.id === place)?.project;
  const project = projects.find((p) => p.title === named);
  const ready = phase !== "loading" && phase !== "failed";

  return (
    <main className={`city is-${phase}`}>
      <canvas ref={canvas} aria-label="A small 3D city where each place shows a part of Louai's work" />

      <div className="pins" inert={phase !== "explore"}>
        {places.map((p) => (
          <button key={p.id} ref={(el) => { if (el) pins.current.set(p.id, el); else pins.current.delete(p.id); }} className={`pin${p.main ? " main" : ""}${hover === p.id ? " hot" : ""}`} onClick={() => visit(p.id)}>
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <header className="bar">
        <button className="name" onClick={() => ready && explore()}>Louai Soufi</button>
        <button className="menu-toggle" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>{menu ? "Close" : "Menu"}</button>
        <nav id="menu" className={menu ? "open" : ""} aria-label="Main">
          {MENU.map((id) => <button key={id} disabled={!ready} aria-current={place === id ? "page" : undefined} onClick={() => visit(id)}>{id[0].toUpperCase() + id.slice(1)}</button>)}
          <a href="/louai_soufi_cv.pdf" target="_blank">CV</a>
          <Link href="/simple">Simple version</Link>
        </nav>
      </header>

      {phase === "loading" && (
        <div className="loading" role="status">
          <h1>Louai Soufi</h1>
          <p>AI engineer and full stack developer</p>
          <div className="track"><i style={{ transform: `scaleX(${load})` }} /></div>
          <p className="note">Building the city</p>
        </div>
      )}
      {phase === "failed" && (
        <div className="loading"><h1>Louai Soufi</h1><p>The 3D city cannot run in this browser. Everything is also on one simple page.</p><Link className="btn" href="/simple">Open the simple version</Link></div>
      )}

      {phase === "welcome" && (
        <section className="welcome" aria-labelledby="hi">
          <h1 id="hi">Hi, I&apos;m Louai. I build AI systems and the apps around them.</h1>
          <p>This city is my work. Bit, my robot, can show you the main places in six short stops.</p>
          <div className="row">
            <button className="btn" onClick={() => visit(tour[0].id, 0)}>Show me around</button>
            <button className="btn plain" onClick={explore}>I&apos;ll explore</button>
          </div>
        </section>
      )}

      {phase === "explore" && (
        <div className="dock">
          <p className={hint ? "" : "off"}><span className="mouse">Drag to turn the city, scroll to zoom, click a place to enter.</span><span className="touch">Drag to turn the city, pinch to zoom, tap a place to enter.</span></p>
          <button className="btn" onClick={() => visit(tour[0].id, 0)}>Take the tour</button>
        </div>
      )}

      {phase === "place" && place && (
        <>
          <aside ref={panel} className="panel" aria-label="Details">
            <button className="close" onClick={explore}>Back to the city</button>
            {place === "about" && <AboutView />}
            {place === "experience" && <ExperienceView />}
            {place === "awards" && <AwardsView />}
            {place === "contact" && <ContactView />}
            {project && <><ProjectView p={project} /><button className="text" onClick={() => visit("projects")}>See all {projects.length} projects</button></>}
            {place === "projects" && (
              <>
                <div aria-live="polite"><ProjectView p={projects[current]} picture={false} /></div>
                <div className="turn"><button onClick={() => turn(-1)}>Previous</button><span>{current + 1} of {projects.length}</span><button onClick={() => turn(1)}>Next</button></div>
                <h3>All projects</h3>
                <ol className="all">{projects.map((p, i) => <li key={p.title}><button aria-current={i === current ? "true" : undefined} onClick={() => pick(i)}>{p.title}</button></li>)}</ol>
              </>
            )}
          </aside>
          {step !== null && (
            <section className="guide" aria-live="polite">
              <p>{tour[step].say}</p>
              <div className="row">
                {step > 0 && <button className="btn plain" onClick={() => visit(tour[step - 1].id, step - 1)}>Back</button>}
                {step < tour.length - 1 ? <button className="btn" onClick={() => visit(tour[step + 1].id, step + 1)}>Next stop</button> : <button className="btn" onClick={explore}>Explore the city</button>}
                {step < tour.length - 1 && <button className="text" onClick={explore}>End tour</button>}
                <span className="count">{step + 1} of {tour.length}</span>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
