export interface Project {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  technologies: string[];
  link?: string;
  linkLabel?: string;
  accent: string;
}

export const profile = {
  name: 'Yogesh Kumar',
  firstName: 'Yogesh',
  lastName: 'Kumar',
  roles: ['Software Developer', 'AI Developer', 'Robotics Enthusiast'],
  identity: 'Software Developer | AI Developer | Agentic AI Enthusiast',
  tagline: 'Building intelligent systems.',
  tagline2: 'Creating meaningful technology.',
  location: 'Nainital, Uttarakhand, India',
  email: 'yogeskumar63979195@gmail.com',
  phone: '+91 8923145213',
  phoneHref: 'tel:+918923145213',
  linkedin: 'https://www.linkedin.com/in/yashuyogesh-572k',
  about:
    'I am an aspiring AI and Software Engineering professional with knowledge of Python, Machine Learning, Deep Learning, Data Science, Power BI, LLMs and Agentic AI.',
  about2:
    'I enjoy developing practical software applications, intelligent automation workflows and interactive robotics solutions.',
  about3:
    'My interests include AI development, software engineering, computer vision and emerging technologies.',
};

export const experience = {
  role: 'Software Developer & AI Trainer',
  company: 'RoboSiddhi',
  place: 'Jaipur, Rajasthan',
  period: 'July 2026 – Present',
  points: [
    'Developed the RoboSiddhi AI Verse website.',
    'Implemented user authentication, UI enhancements and interactive educational project sections.',
    'Built a custom ESP32 IDE using React.js, TypeScript, Blockly and Arduino CLI, enabling visual programming and code compilation.',
    'Integrated ESP32 with LEDs, ultrasonic sensors and servo motors.',
    'Worked with LLMs, Agentic AI and AI-powered automation workflows.',
    'Implemented features, debugging and application testing.',
    'Taught AI concepts to school students.',
  ],
};

export const education = [
  {
    degree: 'Artificial Intelligence Programming Assistant',
    school: 'National Skill Training Institute, Haldwani',
    period: '2025–2026',
    result: '92%',
  },
  {
    degree: 'Bachelor of Computer Applications (BCA)',
    school: 'Ch. Sughar Singh Educational Academy, Bareilly',
    period: '2026–2029',
    result: 'Currently Pursuing',
  },
  {
    degree: 'Class 12',
    school: 'G.I.C. Sundarkhal Mukteshwar, Nainital',
    period: '2024–2025',
    result: '63%',
  },
  {
    degree: 'Class 10',
    school: 'G.I.C. Sundarkhal Mukteshwar, Nainital',
    period: '2022–2023',
    result: '62%',
  },
];

export const certifications = [
  { title: 'Career Essentials in Cybersecurity', issuer: 'Microsoft and LinkedIn', date: '2025–2026' },
  { title: 'Career Essentials in Data Analysis', issuer: 'Microsoft and LinkedIn', date: '2025–2026' },
  { title: 'Career Essentials in Generative AI', issuer: 'Microsoft and LinkedIn', date: '2025–2026' },
  { title: 'Prepare Data for Analysis with Microsoft Copilot for Power BI', issuer: 'Microsoft Learn', date: '2025–2026' },
  { title: 'Microsoft Copilot for Productivity', issuer: 'Microsoft Learn', date: '2025–2026' },
];

export const skillGroups = [
  {
    label: 'Programming',
    tag: '01',
    skills: ['Python', 'C/C++ (Basic)', 'MySQL'],
  },
  {
    label: 'Artificial Intelligence',
    tag: '02',
    skills: ['Artificial Intelligence', 'Machine Learning', 'Deep Learning', 'Natural Language Processing', 'LLM', 'Agentic AI', 'Computer Vision'],
  },
  {
    label: 'Other',
    tag: '03',
    skills: ['Data Science', 'Power BI', 'Robotics', 'Communication', 'Presentation', 'Teaching'],
  },
];

export const projects: Project[] = [
  {
    id: 'drowsiness',
    index: '01',
    title: 'Sleepy Driver Drowsiness Detection System',
    subtitle: 'Real-time computer vision safety system',
    description:
      'Developed a real-time driver drowsiness detection system using Python and OpenCV. Implemented facial landmark detection to monitor eye movements and identify signs of fatigue. The application provides real-time alerts when drowsiness is detected.',
    technologies: ['Python', 'OpenCV', 'Computer Vision'],
    accent: '#7ea6c9',
  },
  {
    id: 'empire',
    index: '02',
    title: 'Empire Predictor',
    subtitle: 'AI-powered financial analysis platform',
    description:
      'An AI-powered financial analysis platform built using Python, Machine Learning, FastAPI and data visualization. Analyzes stock market data, identifies trends and generates predictive insights.',
    technologies: ['Python', 'Machine Learning', 'FastAPI', 'Data Visualization'],
    link: 'https://yashupredictor.vercel.app/',
    linkLabel: 'Visit live website',
    accent: '#9fb8d4',
  },
  {
    id: 'attendance',
    index: '03',
    title: 'Face Attendance System',
    subtitle: 'Automated biometric attendance',
    description:
      'Developed an automated face attendance application using Python, OpenCV and Face Recognition. Implemented face encoding, matching algorithms and CSV-based attendance management with date-wise records.',
    technologies: ['Python', 'OpenCV', 'Face Recognition', 'NumPy', 'Pandas'],
    accent: '#8fb0cf',
  },
  {
    id: 'resume',
    index: '04',
    title: 'AI Resume Analyzer & Job Fit Predictor',
    subtitle: 'NLP-driven talent intelligence',
    description:
      'Designed an AI-powered resume screening system to extract information, predict suitable job roles and identify potentially fake resumes using NLP techniques.',
    technologies: ['Python', 'NLP', 'Scikit-learn', 'Pandas', 'NumPy', 'Machine Learning'],
    accent: '#a9c2da',
  },
  {
    id: 'disaster',
    index: '05',
    title: 'Global Disaster News Scraper',
    subtitle: 'Web scraping & data analysis',
    description:
      'Built a Python web scraping application to collect disaster-related news from sources such as CNN and Al Jazeera. Used BeautifulSoup, Pandas and EDA to process and analyze collected data.',
    technologies: ['Python', 'BeautifulSoup', 'Pandas', 'EDA'],
    link: 'https://globaldisasternewsscraperbyr.streamlit.app/',
    linkLabel: 'Visit live website',
    accent: '#93aecb',
  },
];

export const scenes = [
  { id: 'intro', label: 'Introduction', num: '01' },
  { id: 'about', label: 'About Me', num: '02' },
  { id: 'experience', label: 'Experience', num: '03' },
  { id: 'projects', label: 'Projects', num: '04' },
  { id: 'skills', label: 'Technical Skills', num: '05' },
  { id: 'education', label: 'Education', num: '06' },
  { id: 'certifications', label: 'Certifications', num: '07' },
  { id: 'contact', label: 'Contact', num: '08' },
];

export const photoMap = {
  hero: '/photos/portrait-hero.jpg',
  about: '/photos/portrait-outdoor.jpg',
  speaking: '/photos/portrait-speaking.jpg',
  editorial: '/photos/portrait-editorial.jpg',
  outdoor: '/photos/portrait-outdoor.jpg',
  selfie: '/photos/portrait-selfie.jpg',
};
