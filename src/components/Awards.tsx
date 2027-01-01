"use client";

import { motion } from "framer-motion";

const items = [
  {
    title: "1st Place, EXAI National AI Datathon",
    date: "Dec 2026",
    points: [
      "Won one of the biggest national AI competitions in Algeria, hosted by Sonatrach and the Algerian Petroleum Institute (IAP) in Boumerdes, against teams from schools and universities across the country.",
      "Ranked first on both the public and private leaderboards after four days and seven AI challenges, in a team of four.",
    ],
  },
  {
    title: "1st Place, SynapsON RadarML Datathon",
    date: "Oct 2026",
    points: [
      "Radar signal classification with machine learning.",
    ],
  },
  {
    title: "1st Place, Odyssea Datathon",
    date: "Oct 2026",
    points: [
      "First in all three challenges, on both the public and private leaderboards.",
    ],
  },
];

export default function Awards() {
  return (
    <section id="awards" className="relative py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true, margin: "-50px" }}
          className="mb-16"
        >
          <span className="text-xs font-mono text-primary/60 tracking-widest uppercase">
            05 / Awards
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-2 tracking-tight">
            Datathon{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              Wins
            </span>
          </h2>
        </motion.div>

        <div className="space-y-6">
          {items.map((item) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true, margin: "-50px" }}
              className="p-6 md:p-8 rounded-2xl border border-primary/10 bg-surface/40"
            >
              <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-1 mb-4">
                <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                <span className="text-sm text-primary/80 shrink-0">{item.date}</span>
              </div>
              <ul className="list-disc pl-5 space-y-2 text-sm md:text-base text-muted leading-relaxed">
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
