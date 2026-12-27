export const palette = {
  sandstone: '#E8D7BB',
  terracotta: '#B65338',
  indigo: '#283B75',
  turmeric: '#DCA52F',
  teal: '#176B70',
  lotus: '#C47C91',
  brass: '#B29A62',
  ivory: '#F8F4E9',
} as const;

export const owner = {
  name: 'Swanand Buchake',
  title: 'The Art of Engineering',
  statement: 'I paint on canvas. I build in code.',
  introduction: 'Software engineer, computer engineering graduate and artist.',
  bio: 'I’m drawn to both the precision of engineering and the freedom of painting. In software, that curiosity takes me into full-stack development, applied AI and cloud engineering. In the studio, it takes me back to colour, composition and the feel of paint on canvas.',
  education: 'B.E. in Computer Engineering, with Honours in Cyber Security · Savitribai Phule Pune University',
  github: 'https://github.com/Swa-starz20',
  linkedin: 'https://www.linkedin.com/in/swanand-buchake-269480259/',
  email: 'swanandbuchake@gmail.com',
  portrait: '/portrait.webp',
};

export const artwork = [
  { src: '/artwork/ganesha-painting.webp', title: 'Lord Ganesha', alt: 'Lord Ganesha with a gold crown against vermilion', description: 'Framed painting in vermilion and gold.', width: 1254, height: 1254 },
  { src: '/artwork/krishna-painting.webp', title: 'Lord Krishna', alt: 'Lord Krishna in blue with a flute, peacock feather and pink lotus', description: 'Framed painting with a flute, peacock feather and lotus.', width: 1080, height: 1350 },
  { src: '/artwork/shiva-framed.webp', title: 'Lord Shiva', alt: 'Signed indigo painting of Lord Shiva in meditation in its original walnut frame', description: 'Indigo painting in its original walnut frame.', width: 1119, height: 1405 },
  { src: '/artwork/mural-green.webp', title: 'Sant Tukaram Maharaj', alt: 'Sant Tukaram Maharaj seated with string and percussion instruments against green', description: 'Green wall mural with string and percussion instruments.', width: 1254, height: 1254 },
  { src: '/artwork/mural-lavender.webp', title: 'Sant Dnyaneshwar Maharaj', alt: 'Sant Dnyaneshwar Maharaj seated with a manuscript against lavender', description: 'Lavender wall mural with a manuscript.', width: 1013, height: 1350 },
] as const;

export const skills = [
  { icon: 'code', title: 'Programming languages', detail: 'Java, Python, C++, TypeScript and JavaScript', description: 'Object-oriented application code, embedded robotics and data processing.' },
  { icon: 'window', title: 'Frontend engineering', detail: 'React, Angular, HTML and CSS', description: 'Responsive interfaces, reusable components and API integration.' },
  { icon: 'server', title: 'Backend engineering', detail: 'Spring Boot, Node.js, Express and FastAPI', description: 'REST services and transactional application logic.' },
  { icon: 'database', title: 'Databases', detail: 'PostgreSQL, MongoDB and Prisma', description: 'Relational and document data modelling, persistence and query design.' },
  { icon: 'network', title: 'AI & machine learning', detail: 'Gemini, Pandas and content-based recommendation', description: 'Structured document extraction, learning recommendations and data analysis.' },
  { icon: 'cloud', title: 'Cloud & DevOps', detail: 'Cloudflare Workers, Docker, AWS and Google Cloud', description: 'Edge deployment, containers and cloud fundamentals.' },
  { icon: 'shield', title: 'Cybersecurity', detail: 'B.E. honours, access control and security training', description: 'Academic study of cyber security and application access controls.' },
  { icon: 'terminal', title: 'Development tools', detail: 'Git, n8n, Pytest and Selenium', description: 'Version control, workflow automation and software testing.' },
] as const;

export const journey: { title: string; entries: { name: string; detail: string; date?: string }[] }[] = [
  { title: 'Education', entries: [{ name: 'B.E. in Computer Engineering', detail: 'Savitribai Phule Pune University. Honours in Cyber Security.', date: '2022–2026' }] },
  { title: 'Experience', entries: [
    { name: 'Frontend Development Intern · Virtunexa', detail: 'Built responsive frontend applications, including an Angular recipe app, and integrated a translation API.', date: 'January 2025' },
    { name: 'RoboHawk-PCCOER Robotics Club', detail: 'Contributed C++ to Arduino robotics projects and coordinated workshops for the national-level RoboRashtra-2K24 robotics event.', date: 'October 2023–April 2025' },
    { name: 'National Service Scheme volunteer', detail: 'Participated in community welfare and outreach, including two NSS Special Campaigns.', date: 'January 2024–June 2026' },
  ] },
  { title: 'Certifications', entries: [
    { name: 'Google AI Essentials Specialization', detail: 'Google · Coursera', date: 'November 2026' },
    { name: 'Ultimate AWS Bootcamp', detail: 'School of DevOps · Udemy', date: 'November 2026' },
    { name: 'Ultimate Advanced Kubernetes Bootcamp', detail: 'Supercourse · Udemy', date: 'August 2026' },
    { name: 'Ethical Hacking: Red Team & Penetration Testing', detail: 'Udemy', date: 'September 2025' },
  ] },
  { title: 'Achievements & events', entries: [
    { name: 'LearnPath copyright registration', detail: 'Registered in India under LD-45891/2025-CO.', date: '2025' },
    { name: 'RoboRashtra-2K24', detail: 'Technical workshop coordination at a national-level robotics event.', date: '2024' },
  ] },
];

export type Project = {
  id: string;
  name: string;
  category: string;
  color: string;
  summary: string;
  stack: readonly string[];
  highlight?: string;
  repository?: string;
  demo?: string;
  private?: boolean;
  image?: string;
};

export const projects: readonly Project[] = [
  {
    id: 'learnpath', name: 'LearnPath', category: 'Applied AI', color: palette.indigo,
    summary: 'A personalized learning and career guidance platform for engineering students. Assessments and skill tracking inform learning roadmaps and AI mentorship.',
    stack: ['React', 'TypeScript', 'Spring Boot', 'PostgreSQL', 'FastAPI', 'Gemini'],
    highlight: 'The recommender uses skill similarity to suggest course modules. Registered in India under LD-45891/2025-CO.',
    repository: 'learnpath',
  },
  {
    id: 'krikbuzz', name: 'Krikbuzz Live', category: 'Real-time web', color: palette.teal,
    summary: 'A mobile-first cricket match centre following a continuously running fictional T20. View the live score, catch up on missed deliveries and take part in over predictions.',
    stack: ['React', 'TypeScript', 'Cloudflare Workers', 'Durable Objects', 'WebSockets'],
    highlight: 'Replays missed ball events after a connection drops, using the last sequence received.',
    repository: 'krikbuzz-live',
    image: '/exhibits/krikbuzz.webp',
    demo: 'https://krikbuzz-live.swa-starz20.workers.dev/',
  },
  {
    id: 'udyamsetu', name: 'UdyamSetu AI', category: 'Applied AI', color: palette.terracotta,
    summary: 'A multilingual generative AI assistant for entrepreneurship guidance.',
    stack: ['Generative AI'], private: true,
  },
  {
    id: 'pointcloud', name: 'PointCloud Studio', category: 'Spatial computing', color: palette.indigo,
    summary: 'An application for exploring and visualizing three-dimensional point clouds.',
    stack: ['3D point-cloud visualization'], private: true,
  },
  {
    id: 'gatherly', name: 'Gatherly', category: 'Full-stack applications', color: palette.terracotta,
    summary: 'An event discovery and ticket booking application with inventory controls for booking, cancellation and event administration.',
    stack: ['React', 'TypeScript', 'Express', 'Prisma', 'PostgreSQL'],
    highlight: 'Booking and inventory updates commit together. Cancellation restores seats once.',
    repository: 'gatherly-event-booking',
    image: '/exhibits/gatherly.webp',
  },
  {
    id: 'cvverify', name: 'CVVerify', category: 'Workflow automation', color: palette.teal,
    summary: 'A workflow that extracts structured information from a résumé PDF and compares it against an optional LinkedIn-exported profile.',
    stack: ['n8n', 'JavaScript', 'Gemini', 'PostgreSQL', 'Docker Compose'],
    highlight: 'Records comparable evidence and distinguishes missing information from discrepancies.',
    repository: 'cvverify-n8n',
    image: '/exhibits/cvverify-workflow.webp',
  },
  {
    id: 'gigflow', name: 'GigFlow', category: 'Full-stack applications', color: palette.indigo,
    summary: 'A sales leads dashboard with role-based access, combined search and filters, and filtered CSV export.',
    stack: ['React', 'TypeScript', 'Express', 'MongoDB', 'Docker'],
    repository: 'gigflow-smart-leads-dashboard',
  },
  {
    id: 'aeropulse', name: 'AeroPulse AI', category: 'Spatial computing', color: palette.teal,
    summary: 'A flight recorder for reviewing simulated autonomous-system incidents. Replay synthetic telemetry and compare how faults change the recorded mission.',
    stack: ['Node.js', 'TypeScript', 'SVG', 'Zod', 'WebSockets'],
    highlight: 'The mission timeline synchronizes route, instrument readings and the comparison view.',
    repository: 'aeropulse-ai',
    image: '/exhibits/aeropulse.webp',
  },
  {
    id: 'mdcomputers', name: 'MDComputers Scraper', category: 'Workflow automation', color: palette.terracotta,
    summary: 'A Python command-line tool that captures product search results and exports product names, prices and availability to CSV.',
    stack: ['Python', 'Requests', 'Beautiful Soup', 'Selenium'],
    highlight: 'Uses a lightweight HTML fetch first and falls back to a headless browser for JavaScript-rendered pages.',
    repository: 'mdcomputers-scraper',
  },
  {
    id: 'primetrade', name: 'PrimeTrade', category: 'Data analysis', color: palette.indigo,
    summary: 'An exploratory analysis of the relationship between Bitcoin market sentiment and historical trading behaviour.',
    stack: ['Python', 'Pandas', 'NumPy', 'SciPy', 'Matplotlib', 'Jupyter'],
    repository: 'PrimeTrade',
  },
];

export const repositoryUrl = (slug: string) => owner.github + '/' + slug;
