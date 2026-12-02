/**
 * Centralized Projects Configuration
 * ----------------------------------
 * Add screenshots (e.g. '/projects/cortex-pay.png' in public/),
 * GitHub repository URLs, and Live Demo URLs once available.
 * Leave null when not yet published — the UI handles missing links honestly.
 */

export const projectCategories = ['All', 'Full Stack', 'Backend', 'Frontend']

export const projectsData = [
  {
    id: 'cortex-pay',
    title: 'Cortex Pay',
    subtitle: 'Smart HR & Payroll Management System',
    category: 'Backend',
    filterTags: ['Full Stack', 'Backend'],
    role: 'Backend Development (Group Project)',
    status: 'Group Project',
    techStack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
    description:
      'Worked on backend server setup, database connection, API development and JWT authentication as part of a group project.',
    highlights: [
      'Configured the Node.js & Express.js backend server architecture',
      'Set up MongoDB database connectivity and data models',
      'Developed core REST API endpoints for HR & payroll workflows',
      'Implemented JWT-based authentication and route protection',
    ],
    screenshot: null,
    previewBlueprint: {
      badge: 'Backend & Auth Architecture',
      lines: [
        'POST /api/auth/login -> JWT Token Issued',
        'GET  /api/employees  -> Protected Middleware',
        'POST /api/payroll    -> MongoDB Persistence',
      ],
    },
    githubUrl: null,
    liveUrl: null,
  },
  {
    id: 'habit-tracker',
    title: 'Habit Tracker',
    subtitle: 'Daily Habit Management Web Application',
    category: 'Backend',
    filterTags: ['Backend', 'Full Stack'],
    role: 'Backend & API Development',
    status: 'Web Application',
    techStack: ['Node.js', 'Express.js', 'MongoDB', 'JWT'],
    description:
      'A web application for managing daily habits with authenticated user accounts, structured API routes, and persistent habit tracking in MongoDB.',
    highlights: [
      'Built Express.js REST APIs for creating, updating, and tracking daily habits',
      'Integrated MongoDB for storing user habit records',
      'Secured user sessions and routes with JSON Web Tokens (JWT)',
      'Designed clean request validation and modular backend structure',
    ],
    screenshot: null,
    previewBlueprint: {
      badge: 'API & Habit Loop Blueprint',
      lines: [
        'POST /api/habits      -> Create Daily Routine',
        'PATCH /api/habits/:id -> Mark Habit Complete',
        'JWT Auth Guard        -> Per-User Data Scope',
      ],
    },
    githubUrl: 'https://github.com/DTARSARIYA/hebit_treker',
    liveUrl: null,
  },
  {
    id: 'mini-book-shop',
    title: 'Mini Book Shop',
    subtitle: 'Responsive E-Commerce Book Storefront',
    category: 'Frontend',
    filterTags: ['Frontend'],
    role: 'Frontend Development',
    status: 'Live on GitHub Pages',
    techStack: ['HTML5', 'CSS3', 'JavaScript'],
    description:
      'Developed a responsive and user-friendly mini book shop website where users can browse books by category, view details, and add them to their cart.',
    highlights: [
      'Interactive book listing with search and category filtering functionality',
      'Responsive layout tailored for both desktop and mobile viewports',
      'Simple client-side cart system for adding and removing books',
    ],
    screenshot: null,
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
  },
  {
    id: 'balls-game',
    title: 'Balls Game',
    subtitle: 'Interactive JavaScript Browser Game',
    category: 'Frontend',
    filterTags: ['Frontend'],
    role: 'Frontend & Game Logic',
    status: 'Live on GitHub Pages',
    techStack: ['HTML5', 'CSS3', 'JavaScript'],
    description:
      'Developed a web-based interactive game using HTML, CSS, and JavaScript with animated ball movement, basic collision handling, and user interaction.',
    highlights: [
      'Smooth browser-based ball animation loop in vanilla JavaScript',
      'Basic collision detection and responsive user interaction handling',
      'Deployed publicly using GitHub Pages',
    ],
    screenshot: null,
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
  },
  {
    id: 'personal-landing-page',
    title: 'Personal Landing Page',
    subtitle: 'Responsive Personal Website',
    category: 'Frontend',
    filterTags: ['Frontend'],
    role: 'Frontend Design & Development',
    status: 'Live on GitHub Pages',
    techStack: ['HTML5', 'CSS3', 'JavaScript'],
    description:
      'A responsive personal website focused on clean visual hierarchy, mobile-friendly layouts, and clear presentation of personal profile and web links.',
    highlights: [
      'Crafted semantic HTML5 structure for accessibility and clarity',
      'Styled responsive layouts adapting cleanly across mobile, tablet, and desktop',
      'Focused on readable typography, spacing, and smooth user navigation',
    ],
    screenshot: null,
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
  },
]
