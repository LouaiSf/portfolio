export interface Project {
  title: string;
  description: string;
  /** Two or three lines for the main page. Keep them all about the same length. */
  short: string;
  longDescription?: string;
  tags: string[];
  /** File name in /public/projects (jpg) and /public/city/p (webp). */
  image: string;
  link?: string;
  linkLabel?: string;
}

export const projects: Project[] = [
  {
    title: "Radiolo-Json",
    short: "Reads French radiology reports and extracts every finding, linked to RadLex and ICD 10 codes. It got 94.5% of findings fully correct, ahead of GPT 6 and Gemini Helium.",
    description:
      "A fine tuned Qwen 3.5 9B that reads French radiology reports and extracts every finding, linked to RadLex and ICD 10 codes, with a web app where doctors validate each record.",
    longDescription:
      "Fine tuned Qwen 3.5 9B with LoRA to read French radiology reports and extract every finding with its status, side, site, and measurements, linked to RadLex and ICD 10 codes. Reached 94.5% fully correct findings on 125 validated test reports, outperforming GPT 6 and Gemini Helium. Built with a team of five a bilingual FastAPI and React app where doctors review, correct, and validate each record.",
    tags: ["PyTorch", "LoRA", "Qwen", "NLP", "FastAPI", "React"],
    image: "radiolo_json",
  },
  {
    title: "Clinker Vision",
    short: "Fault detection for a cement plant elevator, built at Holcim. It follows each steel bucket on live cameras and raises an alert only when the evidence holds.",
    description:
      "Fault detection for a cement plant elevator, built during my internship at Holcim. It follows each steel bucket on live cameras and raises an alert only when the evidence holds.",
    tags: ["Go", "Python", "gRPC", "ONNX", "OpenCV", "Docker"],
    image: "clinker_vision_illustration",
    link: "https://github.com/RedhaIWNL/clinker-vision",
    linkLabel: "View on GitHub",
  },
  {
    title: "FootLink",
    short: "A mobile app for football players. They organize matches and discover new players based on skill, all from their phone.",
    description:
      "Flutter based mobile platform enabling match organization and skill based player discovery.",
    tags: ["Flutter", "Firebase"],
    image: "footlink",
    link: "https://footlink-ochre.vercel.app/",
    linkLabel: "View live",
  },
  {
    title: "StreetWatch",
    short: "Citizens photograph road damage and the app classifies it on the device. Reports appear on a public map, and administrators manage the repairs.",
    description:
      "Citizens report road damage from a Flutter app that classifies the photo on the device. Everyone can follow the reports on a public map, and administrators manage the repairs.",
    tags: ["Flutter", "CNN", "FastAPI", "PostgreSQL", "React"],
    image: "streetwatch",
    linkLabel: "Link coming soon",
  },
  {
    title: "AI Ecommerce Platform",
    short: "A cash on delivery shop for Algeria that I built alone. AI drafts listings, answers chats and captures orders.",
    description:
      "A cash on delivery shop for Algeria that I built alone. AI drafts listings, answers chats and captures orders, and the operator chooses how much it does by itself.",
    tags: ["NestJS", "Next.js", "PostgreSQL", "Redis", "Docker"],
    image: "ai_ecommerce_platform",
    linkLabel: "Private repository",
  },
  {
    title: "VOYA",
    short: "A travel app built during my internship at Data Intuition, with hotels, gifts and online payments.",
    description:
      "The Flutter app of a travel platform, built during my internship at Data Intuition, with hotels, memberships, gifts and online payments.",
    tags: ["Flutter", "BLoC", "Supabase", "Tap Payments"],
    image: "voya",
    linkLabel: "Private repository",
  },
  {
    title: "FPL Predictor",
    short: "Predicts player points from ten seasons of data. Its teams beat a five match average in 29 of 33 gameweeks.",
    description:
      "Predicts player points from ten seasons of data. Its teams beat a five match average in 29 of 33 gameweeks.",
    tags: ["Python", "LightGBM"],
    image: "fpl_predictor",
    link: "https://github.com/LouaiSf/Fantasy-premier-league-points-prediction",
    linkLabel: "View on GitHub",
  },
  {
    title: "SomaTrack",
    short: "You describe your habits in the app, and it estimates your risk of developing pain related to studying.",
    description:
      "Estimates the risk of study related pain from a description of your habits.",
    tags: ["FastAPI", "React"],
    image: "somatrack",
    link: "https://github.com/mohameddddt/SomaTrack-Predicting-Study-Related-Physical-Ailments",
    linkLabel: "View on GitHub",
  },
  {
    title: "Federated Face Recognition",
    short: "Face recognition trained across many devices. Photos never leave the device, only model weights do.",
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
    image: "federated_face_recognition",
    linkLabel: "View on GitHub",
    link: "https://github.com/akrambel2115/Privacy-Preserving-Face-Recognition-using-Federated-Learning",
  },
  {
    title: "MediConnect",
    short: "Patients book their medical appointments online, then meet the doctor in a video consultation.",
    description:
      "Medical appointments with video consultations.",
    tags: ["Next.js", "Supabase", "Prisma", "Twilio"],
    image: "mediconnect",
    link: "https://medi-connect-amber.vercel.app/home",
    linkLabel: "View live",
  },

  {
    title: "Speech Emotion Recognition",
    short: "Recognizes six emotions from a person's voice, with 77.9% accuracy on speakers it never heard before.",
    image: "speech_emotion_recognition",
    description:
      "Recognizes six emotions from voice, with 77.9% accuracy on speakers it never heard.",
    tags: ["Python", "WavLM"],
    link: "https://emotion-speach-recognition.netlify.app",
    linkLabel: "Live demo",
  },
  {
    title: "AI File Renamer",
    short: "A Windows app that renames files based on their content, using a local or cloud model, with full undo.",
    image: "ai_file_renamer",
    description:
      "A Windows app that renames files from their content, with a local or cloud model and full undo.",
    tags: ["Python", "Ollama"],
    link: "https://github.com/LouaiSf/AI-File-Renamer",
    linkLabel: "GitHub",
  },
  {
    title: "GoGet",
    short: "Connects workers in Oran with verified companies for short paid missions. I work mainly on the Flutter app.",
    image: "goget",
    description:
      "A platform for short paid missions in Oran, connecting workers with verified companies. I work mainly on the Flutter app, built with a team.",
    tags: ["Flutter", "BLoC", "Laravel", "Next.js", "Firebase"],
  },
  {
    title: "Radio Signal Classification",
    short: "Recognizes 11 types of radio modulation, with 93.4% accuracy on clear signals and 63.5% across all noise levels.",
    image: "radio_signal_illustration",
    description:
      "Deep learning that recognizes 11 types of radio modulation. Our best model reaches 63.5% across all noise levels, against 54.4% for the baseline, and 93.4% on clear signals.",
    tags: ["PyTorch", "CNN", "LSTM", "Transformer"],
  },
  {
    title: "Job Matcher AI",
    short: "Matches people with jobs through optimization, using A*, genetic algorithms and constraint satisfaction.",
    image: "job_matcher_ai",
    description:
      "Optimization based matching system using A*, Genetic Algorithms, and Constraint Satisfaction.",
    tags: ["Python", "A*", "CSP"],
    link: "https://github.com/HassaneAitAhmed/Job-Matching-AI-Platform",
    linkLabel: "GitHub",
  },
  {
    title: "PC Controller",
    short: "Turns your phone into a trackpad and keyboard for your Windows PC, connected over your own WiFi.",
    image: "pc_controller",
    description:
      "Turns a phone into a trackpad and keyboard for a Windows PC over WiFi.",
    tags: ["Python", "JavaScript"],
  },
];

export const experience = [
  {
    title: "Computer Vision Engineering Intern",
    place: "Holcim (CILAS)",
    date: "Sep 2026 to Oct 2026",
    points: [
      "Built an automated production CV system across 3 RTSP cameras tracking conveyor buckets using phase correlation odometry and dynamic programming slit scan unwrapping.",
      "Deployed an ONNX optimized ResNet 18 multi label ensemble via OpenCV DNN on CPU servers.",
    ],
  },
  {
    title: "Software Engineering Intern",
    place: "Data Intuition",
    date: "Aug 2026 to Nov 2026",
    points: [
      "Built core mobile architecture in Flutter for VOYA CODE, integrating payment workflows, voucher validation, and client caching using BLoC.",
      "Optimized transaction and catalog state flows to ensure zero drop off checkout and responsive offline browsing across the GCC platform.",
    ],
  },
];

export const awards = [
  {
    title: "EXAI National AI Datathon",
    date: "Dec 2026",
    points: [
      "Won one of the biggest national AI competitions in Algeria, hosted by Sonatrach and the Algerian Petroleum Institute (IAP) in Boumerdes, against teams from schools and universities across the country.",
      "Ranked first on both the public and private leaderboards after four days and seven AI challenges, in a team of four.",
    ],
  },
  {
    title: "SynapsON RadarML Datathon",
    date: "Oct 2026",
    points: ["Radar signal classification with machine learning."],
  },
  {
    title: "Odyssea Datathon",
    date: "Oct 2026",
    points: ["First in all three challenges, on both the public and private leaderboards."],
  },
];

export const about = [
  "I am a fourth year Artificial Intelligence student at ENSIA, in Algiers.",
  "I build complete systems, from data pipelines and optimization algorithms to production ready applications.",
];

export const skills: [string, string][] = [
  ["AI and ML", "PyTorch, Hugging Face, LoRA fine tuning, Computer Vision, NLP, Scikit Learn, LightGBM, OpenCV, ONNX"],
  ["Web and backend", "FastAPI, Node.js, NestJS, Express, React, Next.js, gRPC"],
  ["Mobile", "Flutter, BLoC, Firebase, On Device ML"],
  ["Languages", "Python, C++, Dart, TypeScript, JavaScript, Go, SQL, PHP, Bash"],
  ["Data and tools", "PostgreSQL, PostGIS, MySQL, Supabase, Redis, Oracle SQL, Docker, Git, Linux, Jupyter"],
];

export const EMAIL = "louai.nasrellah.soufi@ensia.edu.dz";
export const LINKEDIN = "https://www.linkedin.com/in/louai-nasrellah-soufi-8940a1298";
export const GITHUB = "https://github.com/LouaiSf";

export type PlaceId =
  | "about" | "projects" | "experience" | "awards" | "contact"
  | "radiolo" | "footlink" | "street" | "shop" | "voya" | "radio";

/** Places in the city. `project` is the title of the project shown there. */
export const places: { id: PlaceId; label: string; main?: boolean; project?: string }[] = [
  { id: "about", label: "About me", main: true },
  { id: "projects", label: "All projects", main: true },
  { id: "radiolo", label: "Radiolo-Json", project: "Radiolo-Json" },
  { id: "experience", label: "Experience", main: true },
  { id: "awards", label: "Awards", main: true },
  { id: "contact", label: "Contact", main: true },
  { id: "footlink", label: "FootLink", project: "FootLink" },
  { id: "street", label: "StreetWatch", project: "StreetWatch" },
  { id: "shop", label: "AI Ecommerce", project: "AI Ecommerce Platform" },
  { id: "voya", label: "VOYA", project: "VOYA" },
  { id: "radio", label: "Radio Signals", project: "Radio Signal Classification" },
];

export const tour: { id: PlaceId; say: string }[] = [
  { id: "about", say: "This is Louai's studio. He studies AI at ENSIA and builds the apps around his models too." },
  { id: "projects", say: "Every project he made rides on this carousel. Drag it to spin it." },
  { id: "radiolo", say: "At the hospital, his model reads French radiology reports and doctors check the result." },
  { id: "experience", say: "He worked at a real cement plant. His cameras watch those buckets for damage." },
  { id: "awards", say: "Three datathons, three first places. Yes, I am proud of him." },
  { id: "contact", say: "Last stop. Leave him a message and he will write back." },
];
