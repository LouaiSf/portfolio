"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";

interface Project {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
  /** Shown in the modal; falls back to the description. */
  longDescription?: string;
  tags: string[];
  gradient: string;
  /** Optional screenshot in /public (e.g. "/projects/streetwatch.png"). Falls back to a branded monogram header when absent. */
  image?: string;
  link?: string;
  linkLabel?: string;
}

/** Derive a 1–2 letter monogram from a project title for the fallback header. */
function getMonogram(title: string): string {
  const caps = title.match(/[A-Z]/g);
  if (caps && caps.length >= 2) return caps.slice(0, 2).join("");
  return title.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
}

const projects: Project[] = [
  {
    id: 7,
    title: "Radiolo-Json: LLM for French Radiology Reports",
    shortTitle: "Radiolo-Json",
    description:
      "A fine tuned Qwen 3.5 9B that reads French radiology reports and extracts every finding, linked to RadLex and ICD 10 codes, with a web app where doctors validate each record.",
    longDescription:
      "Fine tuned Qwen 3.5 9B with LoRA to read French radiology reports and extract every finding with its status, side, site, and measurements, linked to RadLex and ICD 10 codes. Reached 94.5% fully correct findings on 125 validated test reports, outperforming GPT 6 and Gemini Helium. Built with a team of five a bilingual FastAPI and React app where doctors review, correct, and validate each record.",
    tags: ["PyTorch", "LoRA", "Qwen", "NLP", "FastAPI", "React"],
    gradient: "from-sky-500/20 to-indigo-500/20",
    image: "/projects/radiolo_json.jpg",
  },
  {
    id: 8,
    title: "Clinker Vision",
    shortTitle: "Clinker Vision",
    description:
      "Fault detection for a cement plant elevator, built during my internship at Holcim. It follows each steel bucket on live cameras and raises an alert only when the evidence holds.",
    tags: ["Go", "Python", "gRPC", "ONNX", "OpenCV", "Docker"],
    gradient: "from-orange-500/20 to-red-500/20",
    image: "/projects/clinker_vision.jpg",
    link: "https://github.com/RedhaIWNL/clinker-vision",
    linkLabel: "View on GitHub",
  },
  {
    id: 3,
    title: "FootLink: Amateur Football App",
    shortTitle: "FootLink",
    description:
      "Flutter based mobile platform enabling match organization and skill based player discovery.",
    tags: ["Flutter", "Firebase"],
    gradient: "from-emerald-500/20 to-teal-500/20",
    image: "/projects/footlink.jpg",
    link: "https://footlink-ochre.vercel.app/",
    linkLabel: "View live",
  },
  {
    id: 5,
    title: "StreetWatch: AI Powered Road Damage Reporter",
    shortTitle: "StreetWatch",
    description:
      "Citizens report road damage from a Flutter app that classifies the photo on the device. Everyone can follow the reports on a public map, and administrators manage the repairs.",
    tags: ["Flutter", "CNN", "FastAPI", "PostgreSQL", "React"],
    gradient: "from-amber-500/20 to-orange-500/20",
    image: "/projects/streetwatch.jpg",
    linkLabel: "Link coming soon",
  },
  {
    id: 10,
    title: "AI Ecommerce Platform",
    shortTitle: "AI Ecommerce Platform",
    description:
      "A cash on delivery shop for Algeria that I built alone. AI drafts listings, answers chats and captures orders, and the operator chooses how much it does by itself.",
    tags: ["NestJS", "Next.js", "PostgreSQL", "Redis", "Docker"],
    gradient: "from-emerald-500/20 to-teal-500/20",
    image: "/projects/ai_ecommerce_platform.jpg",
    linkLabel: "Private repository",
  },
  {
    id: 11,
    title: "VOYA",
    shortTitle: "VOYA",
    description:
      "The Flutter app of a travel platform, built during my internship at Data Intuition, with hotels, memberships, gifts and online payments.",
    tags: ["Flutter", "BLoC", "Supabase", "Tap Payments"],
    gradient: "from-blue-500/20 to-cyan-500/20",
    image: "/projects/voya.jpg",
    linkLabel: "Private repository",
  },
  {
    id: 12,
    title: "Radio Signal Classification",
    shortTitle: "Radio Signal Classification",
    description:
      "Deep learning that recognizes 11 types of radio modulation. Our best model reaches 63.5% across all noise levels, against 54.4% for the baseline, and 93.4% on clear signals.",
    tags: ["PyTorch", "CNN", "LSTM", "Transformer"],
    gradient: "from-violet-500/20 to-fuchsia-500/20",
    image: "/projects/radio_signal_classification.jpg",
    link: "https://github.com/mohameddddt/amc-wireless-communication",
    linkLabel: "View on GitHub",
  },
  {
    id: 9,
    title: "GoGet",
    shortTitle: "GoGet",
    description:
      "A platform for short paid missions in Oran, connecting workers with verified companies. I work mainly on the Flutter app, built with a team.",
    tags: ["Flutter", "BLoC", "Laravel", "Next.js", "Firebase"],
    gradient: "from-teal-500/20 to-cyan-500/20",
    image: "/projects/goget.jpg",
    linkLabel: "Private repository",
  },
  {
    id: 6,
    title: "Privacy Preserving Face Recognition (Federated Learning)",
    shortTitle: "Federated Face Recognition",
    description:
      "Face recognition models trained across client devices using federated learning. No raw image ever leaves the device.",
    longDescription:
      "A privacy preserving face recognition system trained with federated learning, so no single face image is ever sent to a central server. Training starts from a model pretrained on public celebrity faces. Each round, every client device fine tunes the shared baseline locally using only its own positive class images, then sends just the updated weights (never the images) to the central server. The server applies spread out regularization to keep identity embeddings well separated, averages the client updates into a new global model, and redistributes it to the clients. This loop repeats for several iterations, progressively improving recognition while keeping all biometric data on the device.",
    tags: [
      "PyTorch",
      "Federated Learning",
      "Privacy Preserving ML",
      "Face Recognition",
      "Computer Vision",
    ],
    gradient: "from-cyan-500/20 to-blue-500/20",
    image: "/projects/federated_face_recognition.jpg",
    linkLabel: "View on GitHub",
    link: "https://github.com/akrambel2115/Privacy-Preserving-Face-Recognition-using-Federated-Learning",
  },
  {
    id: 4,
    title: "MediConnect",
    shortTitle: "MediConnect",
    description:
      "Medical appointments with video consultations.",
    tags: ["Next.js", "Supabase", "Prisma", "Twilio"],
    gradient: "from-blue-500/20 to-cyan-500/20",
    image: "/projects/mediconnect.jpg",
    link: "https://medi-connect-amber.vercel.app/home",
    linkLabel: "View live",
  },
];

interface SmallProject {
  title: string;
  image: string;
  description: string;
  tags: string[];
  link?: string;
  linkLabel?: string;
}

const moreProjects: SmallProject[] = [
  {
    title: "Speech Emotion Recognition",
    image: "/projects/speech_emotion_recognition.jpg",
    description:
      "Recognizes six emotions from voice, with 77.9% accuracy on speakers it never heard.",
    tags: ["Python", "WavLM"],
    link: "https://emotion-speach-recognition.netlify.app",
    linkLabel: "Live demo",
  },
  {
    title: "AI File Renamer",
    image: "/projects/ai_file_renamer.jpg",
    description:
      "A Windows app that renames files from their content, with a local or cloud model and full undo.",
    tags: ["Python", "Ollama"],
    link: "https://github.com/LouaiSf/AI-File-Renamer",
    linkLabel: "GitHub",
  },
  {
    title: "FPL Predictor",
    image: "/projects/fpl_predictor.jpg",
    description:
      "Predicts player points from ten seasons of data. Its teams beat a five match average in 29 of 33 gameweeks.",
    tags: ["Python", "LightGBM"],
    link: "https://github.com/LouaiSf/Fantasy-premier-league-points-prediction",
    linkLabel: "GitHub",
  },
  {
    title: "SomaTrack",
    image: "/projects/somatrack.jpg",
    description:
      "Estimates the risk of study related pain from a description of your habits.",
    tags: ["FastAPI", "React"],
    link: "https://github.com/mohameddddt/SomaTrack-Predicting-Study-Related-Physical-Ailments",
    linkLabel: "GitHub",
  },
  {
    title: "Job Matcher AI",
    image: "/projects/job_matcher_ai.jpg",
    description:
      "Optimization based matching system using A*, Genetic Algorithms, and Constraint Satisfaction.",
    tags: ["Python", "A*", "CSP"],
    link: "https://github.com/HassaneAitAhmed/Job-Matching-AI-Platform",
    linkLabel: "GitHub",
  },
  {
    title: "PC Controller",
    image: "/projects/pc_controller.jpg",
    description:
      "Turns a phone into a trackpad and keyboard for a Windows PC over WiFi.",
    tags: ["Python", "JavaScript"],
  },
  {
    title: "BookIT",
    image: "/projects/bookit.jpg",
    description: "A platform to rent and reserve homes and cars.",
    tags: ["PHP", "MySQL"],
  },
];

/* ───────────────────────────────────────────
   Static card (no per-card scroll tracking)
   ─────────────────────────────────────────── */
function StaticCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: () => void;
}) {
  return (
    <div
      onClick={onOpen}
      className="group relative cursor-pointer rounded-2xl border border-primary/10 bg-surface/40 overflow-hidden hover:border-primary/30 transition-all duration-500 hover:shadow-[0_0_60px_rgba(99,102,241,0.1)]"
    >
      {/* Project visual header */}
      <div
        className={`relative aspect-[16/9] overflow-hidden bg-gradient-to-br ${project.gradient}`}
      >
        {project.image ? (
          <Image
            src={project.image}
            alt={project.shortTitle}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <>
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
                `,
                backgroundSize: "40px 40px",
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl md:text-7xl font-bold tracking-tight text-white/15 group-hover:text-white/25 transition-colors duration-500">
                {getMonogram(project.shortTitle)}
              </span>
            </div>
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
          <span className="text-sm font-medium text-primary">
            Click to explore →
          </span>
        </div>
      </div>
      {/* Content */}
      <div className="p-6">
        <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
          {project.shortTitle}
        </h3>
        <p className="text-sm text-muted leading-relaxed mb-4">
          {project.description}
        </p>
        <div className="flex flex-wrap gap-2">
          {project.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary/70 border border-primary/10"
            >
              {tag}
            </span>
          ))}
          {project.tags.length > 3 && (
            <span className="text-xs px-3 py-1 rounded-full bg-surface-light text-muted">
              +{project.tags.length - 3}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────
   Modal
   ─────────────────────────────────────────── */
function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  // Lock body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/90 backdrop-blur-md overflow-hidden"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 50 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-2xl w-full max-h-[90vh] rounded-3xl border border-primary/20 bg-surface overflow-y-auto shadow-2xl shadow-primary/10"
      >
        <div
          className={`relative aspect-[16/9] overflow-hidden flex items-center justify-center bg-gradient-to-br ${project.gradient}`}
        >
          {project.image ? (
            <Image
              src={project.image}
              alt={project.shortTitle}
              fill
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-cover"
            />
          ) : (
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
              className="text-7xl font-bold tracking-tight text-white/20"
            >
              {getMonogram(project.shortTitle)}
            </motion.span>
          )}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/50 backdrop-blur-sm border border-white/10 flex items-center justify-center text-foreground/70 hover:text-foreground hover:bg-background/80 transition-all"
          >
            ✕
          </button>
        </div>
        <div className="p-8">
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-2xl font-bold text-foreground mb-2"
          >
            {project.title}
          </motion.h3>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-muted leading-relaxed mb-6"
          >
            {project.longDescription ?? project.description}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap gap-2 mb-6"
          >
            {project.tags.map((tag, i) => (
              <motion.span
                key={tag}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.05 }}
                className="text-sm px-4 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20"
              >
                {tag}
              </motion.span>
            ))}
          </motion.div>
          {project.link ? (
            <motion.a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary/10 border border-primary/20 text-primary font-medium text-sm hover:bg-primary/20 hover:border-primary/40 transition-all duration-300"
            >
              {project.linkLabel ?? "View project"}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </motion.a>
          ) : (
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-light/60 border border-primary/10 text-muted font-medium text-sm"
            >
              {project.linkLabel ?? "Link coming soon"}
            </motion.span>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ───────────────────────────────────────────
   Main Projects section — normal scroll layout
   with per-card whileInView animations
   ─────────────────────────────────────────── */
export default function Projects() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative py-32 overflow-hidden"
    >
      {/* Background blobs */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 pointer-events-none"
      >
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] rounded-full bg-accent/[0.03] blur-3xl" />
        <div className="absolute bottom-1/4 left-0 w-[400px] h-[400px] rounded-full bg-primary/[0.03] blur-3xl" />
      </motion.div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ margin: "-50px" }}
          className="mb-16"
        >
          <span className="text-xs font-mono text-primary/60 tracking-widest uppercase">
            04 / Projects
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-2 tracking-tight">
            Featured{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              Work
            </span>
          </h2>
          <p className="text-muted mt-4 max-w-xl">
            A selection of projects showcasing my expertise in AI, optimization,
            and full stack development.
          </p>
        </motion.div>

        {/* Projects grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 80 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: i % 2 === 0 ? 0 : 0.15,
                ease: [0.22, 1, 0.36, 1],
              }}
              viewport={{ margin: "-50px" }}
            >
              <StaticCard
                project={project}
                onOpen={() => setSelectedProject(project)}
              />
            </motion.div>
          ))}
        </div>

        {/* More projects */}
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight mt-24 mb-8">
          More projects
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {moreProjects.map((project, i) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
              viewport={{ once: true, margin: "-50px" }}
              className="flex flex-col overflow-hidden rounded-2xl border border-primary/10 bg-surface/40 hover:border-primary/25 hover:bg-surface/80 transition-colors duration-300"
            >
              <div className="relative aspect-[16/9]">
                <Image
                  src={project.image}
                  alt={`${project.title} screenshot`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
              <h4 className="px-6 pt-6 text-base font-semibold text-foreground mb-2">
                {project.title}
              </h4>
              <p className="px-6 text-sm text-muted leading-relaxed mb-4 flex-1">
                {project.description}
              </p>
              <div className="px-6 pb-6 flex flex-wrap items-center gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary/70 border border-primary/10"
                  >
                    {tag}
                  </span>
                ))}
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title}: ${project.linkLabel}`}
                    className="ml-auto text-sm font-medium text-primary hover:underline"
                  >
                    {project.linkLabel} →
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
