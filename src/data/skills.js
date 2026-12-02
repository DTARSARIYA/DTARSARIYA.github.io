/**
 * Centralized Skills Configuration
 * --------------------------------
 * Honest stage labels only (no fabricated percentages):
 * - "Practical Experience"
 * - "Familiar"
 * - "Learning"
 * - "Beginner"
 */

export const SKILL_STAGES = [
  'Beginner',
  'Learning',
  'Familiar',
  'Practical Experience',
]

export const skillCategories = [
  {
    id: 'frontend',
    title: 'Frontend',
    subtitle: 'Responsive interfaces, component architecture & modern styling',
    accent: 'purple',
    skills: [
      {
        name: 'HTML5',
        stage: 'Familiar',
        stageLevel: 3,
        note: 'Semantic markup, accessible document structure & forms',
      },
      {
        name: 'CSS3',
        stage: 'Familiar',
        stageLevel: 3,
        note: 'Flexbox, Grid, responsive layouts & keyframe animations',
      },
      {
        name: 'JavaScript',
        stage: 'Familiar',
        stageLevel: 3,
        note: 'ES6+, async/await, DOM manipulation & API integration',
      },
      {
        name: 'React.js',
        stage: 'Learning',
        stageLevel: 2,
        note: 'Reusable components, hooks, state management & UI flows',
      },
      {
        name: 'jQuery',
        stage: 'Familiar',
        stageLevel: 3,
        note: 'DOM selection, event handling & lightweight UI scripting',
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    subtitle: 'Server setup, routing, authentication & API design',
    accent: 'blue',
    skills: [
      {
        name: 'Node.js',
        stage: 'Practical Experience',
        stageLevel: 4,
        note: 'Runtime environment used across backend projects & internship tasks',
      },
      {
        name: 'Express.js',
        stage: 'Practical Experience',
        stageLevel: 4,
        note: 'RESTful routing, middleware, error handling & JWT auth flows',
      },
      {
        name: 'REST APIs',
        stage: 'Practical Experience',
        stageLevel: 4,
        note: 'Endpoint design, CRUD operations & structured JSON responses',
      },
    ],
  },
  {
    id: 'database',
    title: 'Database',
    subtitle: 'Data modeling, persistence & query fundamentals',
    accent: 'cyan',
    skills: [
      {
        name: 'MongoDB',
        stage: 'Practical Experience',
        stageLevel: 4,
        note: 'Document schemas, collections & CRUD integration with Express',
      },
      {
        name: 'SQL',
        stage: 'Familiar',
        stageLevel: 3,
        note: 'Relational tables, core queries & academic BCA coursework',
      },
      {
        name: 'SQLite',
        stage: 'Beginner',
        stageLevel: 1,
        note: 'Lightweight embedded SQL database fundamentals',
      },
    ],
  },
  {
    id: 'tools',
    title: 'Tools & Languages',
    subtitle: 'Version control, daily workflow & core programming languages',
    accent: 'emerald',
    skills: [
      {
        name: 'Git',
        stage: 'Familiar',
        stageLevel: 3,
        note: 'Branching, commits, merging & collaborative project workflows',
      },
      {
        name: 'GitHub',
        stage: 'Familiar',
        stageLevel: 3,
        note: 'Repositories, GitHub Pages deployments & code hosting',
      },
      {
        name: 'VS Code',
        stage: 'Familiar',
        stageLevel: 3,
        note: 'Primary editor, extensions, debugging & integrated terminal',
      },
      {
        name: 'C / C++ / Java / Python',
        stage: 'Familiar',
        stageLevel: 3,
        note: 'Academic programming foundations & problem solving',
      },
    ],
  },
]
