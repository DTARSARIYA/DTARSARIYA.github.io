import bcrypt from 'bcryptjs'
import Admin from '../models/admin.js'
import Profile from '../models/Profile.js'
import Education from '../models/Education.js'
import Project from '../models/Project.js'
import Skill from '../models/Skill.js'
import Experience from '../models/Experience.js'
import SiteSettings from '../models/SiteSettings.js'

/**
 * Ensures the single Admin account exists on fresh production databases
 * using environment variables, without ever overwriting an existing admin.
 */
export const ensureInitialAdmin = async () => {
  const totalAdmins = await Admin.countDocuments()
  if (totalAdmins > 0) return

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 6) {
    return
  }

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12)
  await Admin.create({
    name: ADMIN_NAME.trim(),
    email: ADMIN_EMAIL.trim().toLowerCase(),
    password: hashedPassword,
  })
  console.log('Initial Admin account created from environment variables.')
}

/**
 * Seeds MongoDB with Darshan's verified existing portfolio content
 * ONLY when a collection is currently empty (never overwrites Admin edits).
 */
export const seedPortfolioIfEmpty = async () => {
  const [
    profileCount,
    educationCount,
    projectCount,
    skillCount,
    experienceCount,
    settingsCount,
  ] = await Promise.all([
    Profile.countDocuments(),
    Education.countDocuments(),
    Project.countDocuments(),
    Skill.countDocuments(),
    Experience.countDocuments(),
    SiteSettings.countDocuments(),
  ])

  if (profileCount === 0) {
    await Profile.create({
      singletonKey: 'primary',
      brandLogo: 'DT.',
      name: 'Darshan Tarsariya',
      shortName: 'Darshan',
      profileImage: '/images/darshan-profile.jpg',
      title: 'Aspiring Full Stack Web Developer',
      animatedRoles: [
        'Aspiring Full Stack Developer',
        'React.js Developer',
        'Backend Developer',
        'Creative Problem Solver',
      ],
      location: 'Surat, Gujarat, India',
      heroIntro:
        'Building modern, responsive, and user-friendly web applications while growing across the JavaScript, React.js, Node.js, Express.js, and MongoDB stack.',
      aboutMe:
        'I am an aspiring web developer passionate about building modern, responsive, and user-friendly web applications. I enjoy learning new technologies, solving problems, and turning ideas into functional digital experiences.',
      careerGoals:
        'To grow into a well-rounded Full Stack Web Developer capable of architecting clean frontend interfaces, reliable REST APIs, and scalable database-backed applications.',
      availability: {
        active: true,
        label: 'Web Developer Intern @ Firevy.co • Open to Connect',
      },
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
      spokenLanguages: ['Gujarati', 'Hindi', 'English'],
      socials: {
        githubUsername: 'DTARSARIYA',
        githubUrl: 'https://github.com/DTARSARIYA',
        linkedinUrl: 'https://www.linkedin.com/in/darshan-tarsariya-36a656395',
        email: 'darshantarsariya4@gmail.com',
        phone: '+91 9313401260',
        websiteUrl: 'https://dtarsariya.github.io/',
        twitterUrl: '',
        otherLinks: [],
      },
      resume: {
        resumeUrl: '/Darshan_Tarsariya_Resume.pdf',
        fileName: 'Darshan_Tarsariya_Resume.pdf',
        showResumeButton: true,
      },
    })
  }

  if (educationCount === 0) {
    await Education.insertMany([
      {
        degree: 'Bachelor of Computer Applications (BCA) — 2nd Year (Running)',
        institution: 'Sutex Bank College of Computer Applications & Science',
        location: 'Surat, Gujarat, India',
        period: '2024–25',
        score: 'CGPA: 7.50',
        description: 'Pursuing BCA with focus on web development, databases, and software fundamentals.',
        order: 0,
        published: true,
      },
      {
        degree: '12th (HSC)',
        institution: 'BAPS Swaminarayan Vidhyamandir',
        location: 'Surat, Gujarat, India',
        period: '2024',
        score: '81.07%',
        description: 'Higher Secondary Certificate.',
        order: 1,
        published: true,
      },
      {
        degree: '10th (SSC)',
        institution: 'BAPS Swaminarayan Vidhyamandir',
        location: 'Surat, Gujarat, India',
        period: '2022',
        score: '83.17%',
        description: 'Secondary School Certificate.',
        order: 2,
        published: true,
      },
    ])
  }

  if (projectCount === 0) {
    await Project.insertMany([
      {
        title: 'Cortex Pay',
        subtitle: 'Smart HR & Payroll Management System',
        category: 'Backend',
        filterTags: ['Full Stack', 'Backend'],
        role: 'Backend Development (Group Project)',
        status: 'Group Project',
        description:
          'Worked on backend server setup, database connection, API development and JWT authentication as part of a group project.',
        highlights: [
          'Configured the Node.js & Express.js backend server architecture',
          'Set up MongoDB database connectivity and data models',
          'Developed core REST API endpoints for HR & payroll workflows',
          'Implemented JWT-based authentication and route protection',
        ],
        techStack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
        screenshot: '',
        previewBlueprint: {
          badge: 'Backend & Auth Architecture',
          lines: [
            'POST /api/auth/login -> JWT Token Issued',
            'GET  /api/employees  -> Protected Middleware',
            'POST /api/payroll    -> MongoDB Persistence',
          ],
        },
        githubUrl: '',
        liveUrl: '',
        featured: true,
        published: true,
        order: 0,
      },
      {
        title: 'Habit Tracker',
        subtitle: 'Daily Habit Management Web Application',
        category: 'Backend',
        filterTags: ['Backend', 'Full Stack'],
        role: 'Backend & API Development',
        status: 'Web Application',
        description:
          'A web application for managing daily habits with authenticated user accounts, structured API routes, and persistent habit tracking in MongoDB.',
        highlights: [
          'Built Express.js REST APIs for creating, updating, and tracking daily habits',
          'Integrated MongoDB for storing user habit records',
          'Secured user sessions and routes with JSON Web Tokens (JWT)',
          'Designed clean request validation and modular backend structure',
        ],
        techStack: ['Node.js', 'Express.js', 'MongoDB', 'JWT'],
        screenshot: '',
        previewBlueprint: {
          badge: 'API & Habit Loop Blueprint',
          lines: [
            'POST /api/habits      -> Create Daily Routine',
            'PATCH /api/habits/:id -> Mark Habit Complete',
            'JWT Auth Guard        -> Per-User Data Scope',
          ],
        },
        githubUrl: 'https://github.com/DTARSARIYA/hebit_treker',
        liveUrl: '',
        featured: true,
        published: true,
        order: 1,
      },
      {
        title: 'Mini Book Shop',
        subtitle: 'Responsive E-Commerce Book Storefront',
        category: 'Frontend',
        filterTags: ['Frontend'],
        role: 'Frontend Development',
        status: 'Live on GitHub Pages',
        description:
          'Developed a responsive and user-friendly mini book shop website where users can browse books by category, view details, and add them to their cart.',
        highlights: [
          'Interactive book listing with search and category filtering functionality',
          'Responsive layout tailored for both desktop and mobile viewports',
          'Simple client-side cart system for adding and removing books',
        ],
        techStack: ['HTML5', 'CSS3', 'JavaScript'],
        screenshot: '',
        previewBlueprint: {
          badge: 'Frontend Storefront Live',
          lines: [
            'Filter Books  -> Category & Search Query',
            'Book Details  -> Clean UI Card Inspection',
            'Cart System   -> Add / Remove Items Live',
          ],
        },
        githubUrl: 'https://github.com/DTARSARIYA/MINI-BOOK-SHOP',
        liveUrl: 'https://dtarsariya.github.io/MINI-BOOK-SHOP/',
        featured: true,
        published: true,
        order: 2,
      },
      {
        title: 'Balls Game',
        subtitle: 'Interactive JavaScript Browser Game',
        category: 'Frontend',
        filterTags: ['Frontend'],
        role: 'Frontend & Game Logic',
        status: 'Live on GitHub Pages',
        description:
          'Developed a web-based interactive game using HTML, CSS, and JavaScript with animated ball movement, basic collision handling, and user interaction.',
        highlights: [
          'Smooth browser-based ball animation loop in vanilla JavaScript',
          'Basic collision detection and responsive user interaction handling',
          'Deployed publicly using GitHub Pages',
        ],
        techStack: ['HTML5', 'CSS3', 'JavaScript'],
        screenshot: '',
        previewBlueprint: {
          badge: 'Interactive Game Loop',
          lines: [
            'requestAnimationFrame -> Velocity & Position',
            'Collision Handler     -> Boundary & Target Hit',
            'Deployed              -> GitHub Pages',
          ],
        },
        githubUrl: 'https://github.com/DTARSARIYA/Balls_game',
        liveUrl: 'https://dtarsariya.github.io/Balls_game/',
        featured: false,
        published: true,
        order: 3,
      },
      {
        title: 'Personal Landing Page',
        subtitle: 'Responsive Personal Website',
        category: 'Frontend',
        filterTags: ['Frontend'],
        role: 'Frontend Design & Development',
        status: 'Live on GitHub Pages',
        description:
          'A responsive personal website focused on clean visual hierarchy, mobile-friendly layouts, and clear presentation of personal profile and web links.',
        highlights: [
          'Crafted semantic HTML5 structure for accessibility and clarity',
          'Styled responsive layouts adapting cleanly across mobile, tablet, and desktop',
          'Focused on readable typography, spacing, and smooth user navigation',
        ],
        techStack: ['HTML5', 'CSS3', 'JavaScript'],
        screenshot: '',
        previewBlueprint: {
          badge: 'Responsive Layout Preview',
          lines: [
            'Mobile  (375px)  -> Stacked Single Column',
            'Tablet  (768px)  -> Balanced 2-Col Grid',
            'Desktop (1280px) -> Full Hero & Section Flow',
          ],
        },
        githubUrl: 'https://github.com/DTARSARIYA/my-landing-page',
        liveUrl: 'https://dtarsariya.github.io/my-landing-page/',
        featured: false,
        published: true,
        order: 4,
      },
    ])
  }

  if (skillCount === 0) {
    await Skill.insertMany([
      { name: 'HTML5', category: 'Frontend', stage: 'Familiar', stageLevel: 3, icon: 'Code', note: 'Semantic markup, accessible document structure & forms', order: 0, published: true },
      { name: 'CSS3', category: 'Frontend', stage: 'Familiar', stageLevel: 3, icon: 'Palette', note: 'Flexbox, Grid, responsive layouts & keyframe animations', order: 1, published: true },
      { name: 'JavaScript', category: 'Frontend', stage: 'Familiar', stageLevel: 3, icon: 'Braces', note: 'ES6+, async/await, DOM manipulation & API integration', order: 2, published: true },
      { name: 'React.js', category: 'Frontend', stage: 'Learning', stageLevel: 2, icon: 'Atom', note: 'Reusable components, hooks, state management & UI flows', order: 3, published: true },
      { name: 'jQuery', category: 'Frontend', stage: 'Familiar', stageLevel: 3, icon: 'Code', note: 'DOM selection, event handling & lightweight UI scripting', order: 4, published: true },

      { name: 'Node.js', category: 'Backend', stage: 'Practical Experience', stageLevel: 4, icon: 'Server', note: 'Runtime environment used across backend projects & internship tasks', order: 5, published: true },
      { name: 'Express.js', category: 'Backend', stage: 'Practical Experience', stageLevel: 4, icon: 'Server', note: 'RESTful routing, middleware, error handling & JWT auth flows', order: 6, published: true },
      { name: 'REST APIs', category: 'Backend', stage: 'Practical Experience', stageLevel: 4, icon: 'Globe', note: 'Endpoint design, CRUD operations & structured JSON responses', order: 7, published: true },

      { name: 'MongoDB', category: 'Database', stage: 'Practical Experience', stageLevel: 4, icon: 'Database', note: 'Document schemas, collections & CRUD integration with Express', order: 8, published: true },
      { name: 'SQL', category: 'Database', stage: 'Familiar', stageLevel: 3, icon: 'Database', note: 'Relational tables, core queries & academic BCA coursework', order: 9, published: true },
      { name: 'SQLite', category: 'Database', stage: 'Beginner', stageLevel: 1, icon: 'Database', note: 'Lightweight embedded SQL database fundamentals', order: 10, published: true },

      { name: 'Git', category: 'Tools', stage: 'Familiar', stageLevel: 3, icon: 'GitBranch', note: 'Branching, commits, merging & collaborative project workflows', order: 11, published: true },
      { name: 'GitHub', category: 'Tools', stage: 'Familiar', stageLevel: 3, icon: 'Github', note: 'Repositories, GitHub Pages deployments & code hosting', order: 12, published: true },
      { name: 'VS Code', category: 'Tools', stage: 'Familiar', stageLevel: 3, icon: 'Terminal', note: 'Primary editor, extensions, debugging & integrated terminal', order: 13, published: true },
      { name: 'C / C++ / Java / Python', category: 'Tools', stage: 'Familiar', stageLevel: 3, icon: 'Cpu', note: 'Academic programming foundations & problem solving', order: 14, published: true },
    ])
  }

  if (experienceCount === 0) {
    await Experience.create({
      role: 'Web Developer Intern',
      company: 'Firevy.co',
      companyUrl: '',
      startDate: 'December 2026',
      endDate: '',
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
      order: 0,
      published: true,
    })
  }

  if (settingsCount === 0) {
    await SiteSettings.create({
      singletonKey: 'primary',
      siteTitle: 'Darshan Tarsariya | Aspiring Full Stack Web Developer',
      logoText: 'DT.',
      defaultTheme: 'dark',
      primaryColor: '#a855f7',
      secondaryColor: '#3b82f6',
      accentColor: '#22d3ee',
      fontFamily: 'Space Grotesk',
      borderRadius: 'rounded',
      sectionSpacing: 'normal',
      animationsEnabled: true,
      sections: [
        { id: 'home', label: 'Home', visible: true, order: 0 },
        { id: 'about', label: 'About', visible: true, order: 1 },
        { id: 'skills', label: 'Skills', visible: true, order: 2 },
        { id: 'projects', label: 'Projects', visible: true, order: 3 },
        { id: 'experience', label: 'Experience', visible: true, order: 4 },
        { id: 'github', label: 'GitHub', visible: true, order: 5 },
        { id: 'contact', label: 'Contact', visible: true, order: 6 },
      ],
    })
  }
}
