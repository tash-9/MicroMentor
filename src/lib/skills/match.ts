const ALIASES: Record<string, string> = {
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  react: "React",
  reactjs: "React",
  "react.js": "React",
  nextjs: "Next.js",
  "next.js": "Next.js",
  nodejs: "Node.js",
  "node.js": "Node.js",
  postgres: "PostgreSQL",
  postgresql: "PostgreSQL",
  html: "HTML",
  html5: "HTML",
  css: "CSS",
  css3: "CSS",
  tailwind: "Tailwind CSS",
  tailwindcss: "Tailwind CSS",
  "tailwind css": "Tailwind CSS",
  "react native": "React Native",
  "react-native": "React Native",
  docker: "Docker",
  git: "Git",
  github: "Git",
  cicd: "CI/CD",
  "ci/cd": "CI/CD",
  "continuous integration": "CI/CD",
  linux: "Linux",
  sql: "SQL",
  python: "Python",
  testing: "Testing",
  jest: "Testing",
  pytest: "Testing",
  "system design": "System Design",
  authentication: "Authentication",
  "rest api": "REST APIs",
  "rest apis": "REST APIs",
  "data modeling": "Data Modeling",
  "data modelling": "Data Modeling",
};

const SKIP_IN_PROSE = new Set(["github"]);

function aliasKey(value: string) {
  return value.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();
}

export function canonicalSkillName(raw: string, catalog: string[]): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const alias = ALIASES[aliasKey(trimmed)] ?? ALIASES[trimmed.toLowerCase()];
  const target = (alias ?? trimmed).toLowerCase();
  return catalog.find((name) => name.toLowerCase() === target) ?? null;
}

function mentioned(text: string, phrase: string) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(text);
}

export function skillsMentionedInText(text: string, catalog: string[]): string[] {
  const found = new Set<string>();
  for (const name of catalog) {
    if (mentioned(text, name)) found.add(name);
  }
  for (const [alias, canonical] of Object.entries(ALIASES)) {
    if (SKIP_IN_PROSE.has(alias) || !catalog.includes(canonical)) continue;
    if (mentioned(text, alias)) found.add(canonical);
  }
  return [...found];
}

export function inferProficiency(text: string, skill: string): number {
  const lower = text.toLowerCase();
  const needle = skill.toLowerCase();
  const index = lower.indexOf(needle);
  if (index < 0) return 3;
  const boundaries = [lower.lastIndexOf("\n", index - 1), lower.lastIndexOf(".", index - 1), lower.lastIndexOf(";", index - 1)];
  const start = Math.max(0, ...boundaries) + 1;
  const window = lower.slice(start, index + needle.length);
  const skillAt = index - start;
  const cues: { pattern: RegExp; level: number }[] = [
    { pattern: /\b(expert|advanced)\b/g, level: 5 },
    { pattern: /\b(proficient|experienced|strong)\b/g, level: 4 },
    { pattern: /\b(familiar|beginner|learning|exposure)\b/g, level: 2 },
  ];
  let best = { distance: Number.POSITIVE_INFINITY, level: 3 };
  for (const cue of cues) {
    for (const match of window.matchAll(cue.pattern)) {
      const distance = Math.abs((match.index ?? 0) - skillAt);
      if (distance < best.distance) best = { distance, level: cue.level };
    }
  }
  return best.level;
}
