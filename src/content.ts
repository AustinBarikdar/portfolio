// All site copy lives here. Edit this file to change text or links.

export const profile = {
  name: "Austin Barikdar",
  role: "Software Engineer",
  school: "Stony Brook University",
  degree: "B.S. Computer Science",
  grad: "May 2028",
  status: "Seeking Summer 2027 SWE internships",
  tagline:
    "I build developer tools for AI coding agents, testing infrastructure for Roblox games, and real-time apps at hackathons.",
  email: "austinbarikdar@gmail.com",
  github: "https://github.com/AustinBarikdar",
  // Optional: your personal site / custom domain. Leave "" to hide the link.
  website: "",
}

export type Project = {
  name: string
  blurb: string
  stack: string[]
  repo: string
  site?: string
  preview?: string // screenshot in public/previews, shown at the top of the card
  award?: string
  featured?: boolean
}

export const projects: Project[] = [
  {
    name: "LunaIDE",
    blurb:
      "A desktop IDE where teams of Claude Code and Codex agents work side by side. A planner agent splits a job into tasks and hands them to coder agents through a local MCP server I wrote — 10 tools for delegation, messaging and shared memory. Every change is explained line by line on the code itself.",
    stack: ["TypeScript", "React", "Electron", "MCP", "LSP"],
    repo: "https://github.com/AustinBarikdar/LunaIDE",
    site: "/lunaide",
    preview: "/previews/lunaide.webp",
    featured: true,
  },
  {
    name: "LuneTest",
    blurb:
      "Open-source testing framework for Roblox games, published on Wally. Runs ~6,000 unit tests in ~0.2s from one terminal command without opening Studio; a hybrid runner sends only engine-dependent tests to a background Studio session.",
    stack: ["Luau", "Lune", "GitHub Actions", "Open Cloud"],
    repo: "https://github.com/AustinBarikdar/LuneTest",
    site: "/lunetest",
    preview: "/previews/lunetest.png",
    featured: true,
  },
  {
    name: "Parrot",
    blurb:
      "Real-time video-call translator that speaks each person's words in 15 languages in their own cloned voice, about 1.9s end to end.",
    stack: ["Next.js", "Supabase", "WebRTC", "Gemini", "ElevenLabs"],
    repo: "https://github.com/shinhajun/parrot",
    award: "Best Use of ElevenLabs + Runner-up, Diversity & Inclusion — HopperHacks 2026",
  },
  {
    name: "Cobalt",
    blurb:
      "AI desktop browser where an LLM agent navigates, clicks and types on live pages while you watch. I led the macOS port of the 45,000-line Electron codebase.",
    stack: ["Electron", "Node.js", "JavaScript"],
    repo: "https://github.com/shinhajun/Cobalt",
    award: "Best Use of AI/ML — SBUHacks 2025",
  },
  {
    name: "Live Directory Tree",
    blurb:
      "Live sync of your Roblox Studio game tree into VS Code, so AI coding assistants always see the project's current structure.",
    stack: ["JavaScript", "VS Code", "Roblox Studio"],
    repo: "https://github.com/AustinBarikdar/Live-Directory-Tree-Plugin",
  },
  {
    name: "Moonlight",
    blurb:
      "Sell the models running on your own computer. One API for buyers, verified sellers, per-token payouts.",
    stack: ["JavaScript", "TypeScript", "Python"],
    repo: "https://github.com/shinhajun/moonlight",
    preview: "/previews/moonlight.jpg",
  },
  {
    name: "CodeGuardian",
    blurb:
      "GitHub App that reviews pull requests with an LLM and posts actionable feedback on the diff.",
    stack: ["Node.js", "Express", "Octokit", "OpenAI"],
    repo: "https://github.com/AustinBarikdar/CodeGuardian",
  },
]

export const skills = {
  Languages: ["TypeScript", "JavaScript", "Python", "Java", "C", "Luau", "SQL", "Bash"],
  Frameworks: ["React", "Next.js", "Node.js", "Express", "Electron", "Tailwind CSS", "Supabase", "WebRTC"],
  "AI & APIs": ["Model Context Protocol", "OpenAI", "Gemini", "ElevenLabs", "GitHub API"],
  Tools: ["Git", "GitHub Actions", "Rojo", "Roblox Studio", "VS Code", "Postman"],
}

export const now = [
  "Building LunaIDE and LuneTest",
  "Taking Systems Fundamentals II and Intro to Data Science",
  "Making Roblox games on the side",
]
