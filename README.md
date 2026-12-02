# Darshan Tarsariya — Developer Portfolio

A modern, responsive developer portfolio built with **React.js**, **Vite**, **Tailwind CSS**, **Framer Motion**, **GSAP**, and **Lucide Icons**.

## Features

- **Hero & 3D Interactive Developer Card**: Typing animation, availability status badge, and mouse-reactive 3D tilt profile card.
- **About & Experience Timeline**: Education (BCA at Sutex Bank College of Computer Applications & Science), career goals, development interests, and Web Developer Intern timeline at Firevy.co.
- **Interactive Skills Section**: Categorized skills (Frontend, Backend, Database, Tools) with transparent stage labels (*Beginner*, *Learning*, *Familiar*, *Practical Experience*)—no fabricated percentages.
- **Featured Projects**: Filterable and searchable project cards (Cortex Pay, Habit Tracker, Personal Landing Page) with architecture previews and detail modals.
- **Live GitHub Integration**: Fetches public profile, repositories, and recent activity via the GitHub REST API with skeletons and fallback handling.
- **Developer Terminal**: Interactive CLI supporting `help`, `about`, `skills`, `projects`, `experience`, `github`, `contact`, and `clear`.
- **Ask Darshan Assistant**: Local knowledge-base assistant designed with an async resolver ready for a future AI API.
- **Command Palette (`Ctrl + K` / `Cmd + K`)**: Keyboard-accessible navigation, theme switching, resume access, and quick actions.
- **Additional Polish**: Dark/Light theme toggle, custom desktop cursor, scroll progress bar, loading screen, reduced-motion support, 404 route, and Easter egg interactions.

## Configuration

All personal information, links, and projects are centralized:

- `src/data/portfolio.js` — Personal info, availability status, Firevy.co internship timeline, GitHub username, LinkedIn URL, email, and resume URL.
- `src/data/projects.js` — Project descriptions, tech stack, screenshots, GitHub repo URLs, and live demo URLs.
- `src/data/skills.js` — Categorized skills and honest experience stage labels.
- `.env` (copied from `.env.example`) — EmailJS credentials (`VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`).

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
