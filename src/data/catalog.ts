export const SKILL_CATALOG = [
  { name: "JavaScript", category: "Languages" },
  { name: "TypeScript", category: "Languages" },
  { name: "Python", category: "Languages" },
  { name: "HTML", category: "Frontend" },
  { name: "CSS", category: "Frontend" },
  { name: "React", category: "Frontend" },
  { name: "Next.js", category: "Frontend" },
  { name: "Tailwind CSS", category: "Frontend" },
  { name: "React Native", category: "Frontend" },
  { name: "Node.js", category: "Backend" },
  { name: "REST APIs", category: "Backend" },
  { name: "PostgreSQL", category: "Backend" },
  { name: "SQL", category: "Data" },
  { name: "Authentication", category: "Backend" },
  { name: "Docker", category: "DevOps" },
  { name: "Git", category: "DevOps" },
  { name: "CI/CD", category: "DevOps" },
  { name: "Linux", category: "DevOps" },
  { name: "Testing", category: "Practices" },
  { name: "System Design", category: "Practices" },
  { name: "Data Modeling", category: "Data" },
] as const;

export type CatalogSkillName = (typeof SKILL_CATALOG)[number]["name"];

type Requirement = {
  skill: CatalogSkillName;
  importance: number;
  requiredProficiency: number;
};

export const JOB_ROLES: {
  title: string;
  description: string;
  requirements: Requirement[];
}[] = [
  {
    title: "Full Stack Developer",
    description: "Builds product features across the interface, the API, and the database.",
    requirements: [
      { skill: "JavaScript", importance: 5, requiredProficiency: 4 },
      { skill: "TypeScript", importance: 4, requiredProficiency: 4 },
      { skill: "HTML", importance: 3, requiredProficiency: 4 },
      { skill: "CSS", importance: 3, requiredProficiency: 3 },
      { skill: "React", importance: 5, requiredProficiency: 4 },
      { skill: "Node.js", importance: 5, requiredProficiency: 4 },
      { skill: "REST APIs", importance: 4, requiredProficiency: 4 },
      { skill: "PostgreSQL", importance: 5, requiredProficiency: 3 },
      { skill: "Git", importance: 3, requiredProficiency: 3 },
      { skill: "Docker", importance: 3, requiredProficiency: 2 },
      { skill: "Testing", importance: 3, requiredProficiency: 3 },
    ],
  },
  {
    title: "Frontend Engineer",
    description: "Owns accessible interfaces, component design, and the client side of web products.",
    requirements: [
      { skill: "HTML", importance: 5, requiredProficiency: 5 },
      { skill: "CSS", importance: 5, requiredProficiency: 4 },
      { skill: "JavaScript", importance: 5, requiredProficiency: 4 },
      { skill: "TypeScript", importance: 4, requiredProficiency: 4 },
      { skill: "React", importance: 5, requiredProficiency: 4 },
      { skill: "Next.js", importance: 4, requiredProficiency: 3 },
      { skill: "Tailwind CSS", importance: 3, requiredProficiency: 3 },
      { skill: "Testing", importance: 3, requiredProficiency: 3 },
      { skill: "Git", importance: 3, requiredProficiency: 3 },
      { skill: "REST APIs", importance: 3, requiredProficiency: 3 },
    ],
  },
  {
    title: "Backend Engineer",
    description: "Designs APIs, data models, and the services other products depend on.",
    requirements: [
      { skill: "Node.js", importance: 5, requiredProficiency: 4 },
      { skill: "Python", importance: 3, requiredProficiency: 3 },
      { skill: "PostgreSQL", importance: 5, requiredProficiency: 4 },
      { skill: "SQL", importance: 5, requiredProficiency: 4 },
      { skill: "REST APIs", importance: 5, requiredProficiency: 4 },
      { skill: "Authentication", importance: 4, requiredProficiency: 3 },
      { skill: "Docker", importance: 4, requiredProficiency: 3 },
      { skill: "Testing", importance: 4, requiredProficiency: 3 },
      { skill: "Git", importance: 3, requiredProficiency: 3 },
      { skill: "System Design", importance: 3, requiredProficiency: 3 },
    ],
  },
  {
    title: "DevOps Engineer",
    description: "Keeps delivery, environments, and runtime operations reliable.",
    requirements: [
      { skill: "Linux", importance: 5, requiredProficiency: 4 },
      { skill: "Docker", importance: 5, requiredProficiency: 4 },
      { skill: "CI/CD", importance: 5, requiredProficiency: 4 },
      { skill: "Git", importance: 4, requiredProficiency: 4 },
      { skill: "Python", importance: 3, requiredProficiency: 3 },
      { skill: "PostgreSQL", importance: 3, requiredProficiency: 2 },
      { skill: "System Design", importance: 3, requiredProficiency: 3 },
      { skill: "Testing", importance: 2, requiredProficiency: 2 },
    ],
  },
  {
    title: "Data Engineer",
    description: "Models data and builds the queries teams trust.",
    requirements: [
      { skill: "SQL", importance: 5, requiredProficiency: 4 },
      { skill: "PostgreSQL", importance: 5, requiredProficiency: 4 },
      { skill: "Python", importance: 5, requiredProficiency: 4 },
      { skill: "Data Modeling", importance: 5, requiredProficiency: 4 },
      { skill: "Git", importance: 3, requiredProficiency: 3 },
      { skill: "Docker", importance: 2, requiredProficiency: 2 },
    ],
  },
  {
    title: "Mobile Engineer",
    description: "Ships mobile product features on top of shared API contracts.",
    requirements: [
      { skill: "JavaScript", importance: 4, requiredProficiency: 4 },
      { skill: "TypeScript", importance: 4, requiredProficiency: 4 },
      { skill: "React", importance: 4, requiredProficiency: 3 },
      { skill: "React Native", importance: 5, requiredProficiency: 4 },
      { skill: "REST APIs", importance: 4, requiredProficiency: 3 },
      { skill: "Git", importance: 3, requiredProficiency: 3 },
      { skill: "Testing", importance: 3, requiredProficiency: 3 },
    ],
  },
];

export const LEARNING_RESOURCES: Record<string, { title: string; url: string }> = {
  JavaScript: { title: "MDN JavaScript guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide" },
  TypeScript: { title: "TypeScript handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html" },
  Python: { title: "Python tutorial", url: "https://docs.python.org/3/tutorial/" },
  HTML: { title: "MDN Learn HTML", url: "https://developer.mozilla.org/en-US/docs/Learn/HTML" },
  CSS: { title: "MDN Learn CSS", url: "https://developer.mozilla.org/en-US/docs/Learn/CSS" },
  React: { title: "React learn", url: "https://react.dev/learn" },
  "Next.js": { title: "Next.js documentation", url: "https://nextjs.org/docs" },
  "Tailwind CSS": { title: "Tailwind CSS docs", url: "https://tailwindcss.com/docs" },
  "React Native": { title: "React Native docs", url: "https://reactnative.dev/docs/getting-started" },
  "Node.js": { title: "Node.js learn", url: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs" },
  "REST APIs": { title: "MDN HTTP overview", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview" },
  PostgreSQL: { title: "PostgreSQL tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html" },
  SQL: { title: "PostgreSQL SQL tutorial", url: "https://www.postgresql.org/docs/current/tutorial-sql.html" },
  Authentication: {
    title: "OWASP authentication cheat sheet",
    url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html",
  },
  Docker: { title: "Docker get started", url: "https://docs.docker.com/get-started/" },
  Git: { title: "Git reference", url: "https://git-scm.com/docs" },
  "CI/CD": { title: "GitHub Actions", url: "https://docs.github.com/en/actions/learn-github-actions" },
  Linux: { title: "Ubuntu command line for beginners", url: "https://ubuntu.com/tutorials/command-line-for-beginners" },
  Testing: { title: "Testing Library", url: "https://testing-library.com/docs/" },
  "System Design": { title: "System design primer", url: "https://github.com/donnemartin/system-design-primer" },
  "Data Modeling": { title: "PostgreSQL data definition", url: "https://www.postgresql.org/docs/current/ddl.html" },
};

export const PROJECT_BRIEFS: Record<
  string,
  { title: string; summary: string; requirements: string[]; technologies: string[] }
> = {
  JavaScript: {
    title: "Browser utilities without a framework",
    summary: "Build a small task board that stores state in the browser and has no UI framework.",
    requirements: ["Add, complete, and filter tasks", "Persist state in localStorage", "Cover the main actions with a short test plan"],
    technologies: ["JavaScript", "HTML", "CSS"],
  },
  TypeScript: {
    title: "Typed API client",
    summary: "Wrap three HTTP endpoints in a typed client and reject malformed responses.",
    requirements: ["Define the response types", "Validate the payload before returning it", "Show a useful error when the shape is wrong"],
    technologies: ["TypeScript"],
  },
  Python: {
    title: "CSV skill importer",
    summary: "Read a CSV of skills and print a normalized catalog with duplicates removed.",
    requirements: ["Accept a file path argument", "Normalize names and categories", "Write the result as JSON"],
    technologies: ["Python"],
  },
  HTML: {
    title: "Accessible profile page",
    summary: "Publish a one-page developer profile that is readable without custom styling.",
    requirements: ["Use landmarks and headings in order", "Include a skills list and two projects", "Every form control has a label"],
    technologies: ["HTML"],
  },
  CSS: {
    title: "Responsive project cards",
    summary: "Lay out project cards that work on a phone and a laptop.",
    requirements: ["Use a layout that wraps", "Keep text readable at 200% zoom", "Do not rely on color alone for status"],
    technologies: ["CSS", "HTML"],
  },
  React: {
    title: "Skill gap board",
    summary: "Render required skills and let the user set a proficiency from 1 to 5.",
    requirements: ["Show the gap between current and required", "Sort by the largest gap", "Keep the interaction usable on a phone"],
    technologies: ["React", "TypeScript"],
  },
  "Next.js": {
    title: "Two-route career notes app",
    summary: "Create a list page and a detail page that share one data source.",
    requirements: ["Load the list on the server", "Link each item to its own route", "Show an empty state when there are no notes"],
    technologies: ["Next.js", "React", "TypeScript"],
  },
  "Tailwind CSS": {
    title: "Dashboard card system",
    summary: "Rebuild three dashboard cards with one spacing and type scale.",
    requirements: ["Use one card pattern", "Include a metric, a label, and a short explanation", "Check the layout at 375px and 1280px"],
    technologies: ["Tailwind CSS", "React"],
  },
  "React Native": {
    title: "Weekly learning checklist",
    summary: "A mobile screen that lists this week's learning tasks and marks them done.",
    requirements: ["Render the list from local data", "Persist completion on the device", "Keep tap targets comfortable"],
    technologies: ["React Native", "TypeScript"],
  },
  "Node.js": {
    title: "JSON skills API",
    summary: "Serve a catalog of skills and a user's proficiency from memory.",
    requirements: ["GET the catalog", "PUT a user's skill list", "Reject proficiency values outside 1 to 5"],
    technologies: ["Node.js"],
  },
  "REST APIs": {
    title: "Role requirements API",
    summary: "Design three resources: roles, skills, and the requirements that join them.",
    requirements: ["Document the status codes", "Return a stable JSON shape", "Include one error example"],
    technologies: ["REST APIs", "JSON"],
  },
  PostgreSQL: {
    title: "Career tracker schema",
    summary: "Model people, skills, and target roles, then query the skills a role still needs.",
    requirements: ["Add primary keys and foreign keys", "Prevent duplicate user skills", "Write the gap query and explain the indexes"],
    technologies: ["PostgreSQL", "SQL"],
  },
  SQL: {
    title: "Reporting queries",
    summary: "Answer five questions about a sample skills dataset using SQL only.",
    requirements: ["Filter, join, and aggregate", "Rank skills by how often they are missing", "Save the queries in one file with comments"],
    technologies: ["SQL"],
  },
  Authentication: {
    title: "Session login",
    summary: "Add email and password sign-in that stores a hashed session token.",
    requirements: ["Hash passwords", "Set an httpOnly cookie", "Reject expired sessions"],
    technologies: ["Node.js", "Authentication"],
  },
  Docker: {
    title: "One-command local database",
    summary: "Run PostgreSQL in a container and connect an app to it.",
    requirements: ["Write a compose file", "Document the port and credentials for local use", "Show the command that stops the container"],
    technologies: ["Docker", "PostgreSQL"],
  },
  Git: {
    title: "Feature branch workflow",
    summary: "Ship a small change through a branch and a commit history someone else can read.",
    requirements: ["Keep commits focused", "Write a summary of why the change exists", "Avoid committing secrets"],
    technologies: ["Git"],
  },
  "CI/CD": {
    title: "Test workflow",
    summary: "Run the unit tests on every push with a hosted CI workflow.",
    requirements: ["Install dependencies", "Run the test command", "Fail the workflow when tests fail"],
    technologies: ["CI/CD", "Git"],
  },
  Linux: {
    title: "Log and process notes",
    summary: "Use the shell to inspect a running process and a log.",
    requirements: ["Find the process", "Show the last 50 log lines", "Write the commands you used"],
    technologies: ["Linux"],
  },
  Testing: {
    title: "Coverage calculator tests",
    summary: "Test a pure function that scores skill coverage, including empty input and a partial gap.",
    requirements: ["Cover the zero-weight case", "Cover a skill that exceeds the requirement", "Name the behavior in the test title"],
    technologies: ["Testing"],
  },
  "System Design": {
    title: "Readiness service sketch",
    summary: "Draw how a profile, a role catalog, and a roadmap generator talk to each other.",
    requirements: ["Show the data each step needs", "Mark which step is deterministic", "Note what you would cache"],
    technologies: ["System Design"],
  },
  "Data Modeling": {
    title: "Skill catalog model",
    summary: "Model a shared skill catalog instead of free-text skill names on every user.",
    requirements: ["Explain why the catalog is shared", "Show the join from a person to a skill", "Call out one uniqueness rule"],
    technologies: ["Data Modeling", "PostgreSQL"],
  },
};
