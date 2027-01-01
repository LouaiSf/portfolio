"use client";

import { motion } from "framer-motion";

const items = [
  {
    title: "Computer Vision Engineering Intern at Holcim (CILAS)",
    date: "Sep 2026 to Oct 2026",
    points: [
      "Built an automated production CV system across 3 RTSP cameras tracking conveyor buckets using phase correlation odometry and dynamic programming slit scan unwrapping.",
      "Deployed an ONNX optimized ResNet 18 multi label ensemble via OpenCV DNN on CPU servers.",
    ],
  },
  {
    title: "Software Engineering Intern at Data Intuition",
    date: "Aug 2026 to Nov 2026",
    points: [
      "Built core mobile architecture in Flutter for VOYA CODE, integrating payment workflows, voucher validation, and client caching using BLoC.",
      "Optimized transaction and catalog state flows to ensure zero drop off checkout and responsive offline browsing across the GCC platform.",
    ],
  },
];

export default function Experience() {
  return (
    <section id="experience" className="relative py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true, margin: "-50px" }}
          className="mb-16"
        >
          <span className="text-xs font-mono text-primary/60 tracking-widest uppercase">
            03 / Experience
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-2 tracking-tight">
            Work{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              Experience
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
