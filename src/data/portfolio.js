/**
 * Centralized Portfolio Configuration
 * -----------------------------------
 * Edit any personal details, social links, GitHub username,
 * EmailJS credentials, resume path, or availability status here.
 */

const BASE_URL = import.meta.env.BASE_URL || '/'

export const portfolioData = {
  brandLogo: 'DT.',
  profileImage: `${BASE_URL}images/darshan-profile.jpg`,
  name: 'Darshan Tarsariya',
  shortName: 'Darshan',
  title: 'Aspiring Full Stack Web Developer',
  animatedRoles: [
    'Aspiring Full Stack Developer',
    'React.js Developer',
    'Backend Developer',
    'Creative Problem Solver',
  ],
  location: 'Surat, Gujarat, India',

  availability: {
    active: true,
    label: 'Web Developer Intern @ Firevy.co • Open to Connect',
  },

  heroIntro:
    'Building modern, responsive, and user-friendly web applications while growing across the JavaScript, React.js, Node.js, Express.js, and MongoDB stack.',

  aboutMe:
    'I am an aspiring web developer passionate about building modern, responsive, and user-friendly web applications. I enjoy learning new technologies, solving problems, and turning ideas into functional digital experiences.',

  education: {
    degree: 'Bachelor of Computer Applications (BCA) — 2nd Year',
    college: 'Sutex Bank College of Computer Applications & Science',
    location: 'Surat, Gujarat, India',
    cgpa: '2024–25 | CGPA: 7.50',
    history: [
      {
        level: 'Bachelor of Computer Applications (BCA) — 2nd Year (Running)',
        institution: 'Sutex Bank College of Computer Applications & Science',
        period: '2024–25',
        score: 'CGPA: 7.50',
      },
      {
        level: '12th (HSC)',
        institution: 'BAPS Swaminarayan Vidhyamandir',
        period: '2024',
        score: '81.07%',
      },
      {
        level: '10th (SSC)',
        institution: 'BAPS Swaminarayan Vidhyamandir',
        period: '2022',
        score: '83.17%',
      },
    ],
  },

  spokenLanguages: ['Gujarati', 'Hindi', 'English'],

  careerGoals:
    'To grow into a well-rounded Full Stack Web Developer capable of architecting clean frontend interfaces, reliable REST APIs, and scalable database-backed applications.',

  interests: [
    'Frontend Development',
    'Backend Development',
    'Full Stack Development',
    'JavaScript',
    'React.js',
    'Node.js',
    'Express.js',
    'MongoDB',
  ],

  experience: [
    {
      id: 'firevy-intern',
      role: 'Web Developer Intern',
      company: 'Firevy.co',
      companyUrl: null, // Optional: add Firevy.co URL if desired
      startDate: 'December 2026',
      duration: '6 Months',
      type: 'Internship',
      location: 'Surat, Gujarat, India',
      current: true,
      description:
        'Learning and contributing to frontend and backend web development through practical development tasks.',
      focusAreas: [
        'Frontend UI implementation',
        'Backend API & server workflows',
        'Practical full-stack development tasks',
        'Clean, maintainable code practices',
      ],
    },
  ],

  // Replace placeholders with your actual live profile URLs and contact details.
  // Leave a field as null or empty string if you do not want it linked externally yet.
  socials: {
    githubUsername: 'DTARSARIYA',
    githubUrl: 'https://github.com/DTARSARIYA',
    linkedinUrl: 'https://www.linkedin.com/in/darshan-tarsariya-36a656395',
    email: 'darshantarsariya4@gmail.com',
    phone: '+91 9313401260',
  },

  // Resume configuration:
  // Place your PDF in /public/Darshan_Tarsariya_Resume.pdf and set resumeUrl to '/Darshan_Tarsariya_Resume.pdf',
  // or provide an external Google Drive / portfolio link.
  // When resumeUrl is empty, the Resume button opens an interactive Resume Summary & Setup Modal.
  resume: {
    resumeUrl: `${BASE_URL}Darshan_Tarsariya_Resume.pdf`,
    fileName: 'Darshan_Tarsariya_Resume.pdf',
  },

  // EmailJS configuration for the Contact Form.
  // Sign up at https://www.emailjs.com/, create a service + template, and fill in these IDs (or use .env variables).
  emailConfig: {
    serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
    templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
  },

  // Navigation items
  navLinks: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'contact', label: 'Contact' },
  ],
}
