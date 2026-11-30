// Static copy. Every string here comes from the build prompt's Content section;
// do not add numbers or claims that are not in GitHub data or the prompt.

export const EMAIL = "m.ayan@students.htl-leonding.ac.at";
export const GITHUB_URL = "https://github.com/ayan2310";

export const hero = {
  kicker: "ayan2310 · Linz, Austria",
  title: "Muhammad Ayan",
  line: "19 · studying IT at HTL Leonding. Full-stack web apps, developer tools and games.",
  ask: "Looking for a software dev internship, summer 2027",
  primary: { label: "See projects", href: "#projects" },
  secondary: { label: "GitHub", href: GITHUB_URL },
  winsLine: "1st YEW 2026 · 1st of 12, MLH × YAIL HackDay · 2nd AI Hackathon, Ars Electronica",
} as const;

export const codeLayer = {
  kicker: "// underneath",
  heading: "git log --now",
  // Row order as listed in the prompt.
  rows: ["LeoWay", "ByteBrawl", "auspex"],
  wins: hero.winsLine,
} as const;

export type Achievement = { placing: string; event: string; full: string };

export const achievements: Achievement[] = [
  {
    placing: "1st",
    event: "Youth Entrepreneurship Week (YEW) 2026",
    full: "1st place, Youth Entrepreneurship Week (YEW) 2026",
  },
  {
    placing: "1st of 12",
    event: "MLH × YAIL Hacktoberfest HackDay 2026",
    full: "1st place overall of 12 teams, MLH × YAIL Hacktoberfest HackDay 2026",
  },
  {
    placing: "2nd",
    event: "AI Hackathon, Ars Electronica Festival 2026",
    full: "2nd place, AI Hackathon, Ars Electronica Festival 2026",
  },
  {
    placing: "2nd",
    event: "Cloudflight Coding Contest 2026, School Track",
    full: "2nd place, Cloudflight Coding Contest 2026, School Track",
  },
];

/** Old-site copy for the two current projects; GitHub only supplies stars, language and archived. */
export const nowCopy: Record<string, { description: string; tags: string[] }> = {
  "LPuehringerStudent/LeoWay": {
    description:
      "A commute assistant for HTL Leonding students. It reads your WebUntis timetable, checks live public transport and tells you exactly when to leave. If the bus is late anyway, it drafts the excuse to your form teacher.",
    tags: ["Quarkus", "Java 25", "Angular", "PostgreSQL", "Docker"],
  },
  "LPuehringerStudent/ByteBrawl": {
    description:
      "A local 1v1 platform fighter made in Godot 4 with C#. Two players share one keyboard and one stage. It has frame-data moves, hitlag, stocks, a training mode and glitchy generated sound effects.",
    tags: ["Godot 4.7", "C#", ".NET"],
  },
};

/** Extra text badges per repo (text, never colour alone). */
export const repoBadges: Record<string, string> = {
  "LPuehringerStudent/stadttopia": "Hackathon project",
};

export const about = {
  copy: "I'm a student in the IT department at HTL Leonding. I learn best by building things, usually with friends, usually a bit too ambitious, and almost always finished. At school I work with databases, networks, object-oriented programming and the web. Outside of school I go to hackathons, contribute to open source and enter coding contests.",
  facts: [
    { label: "School", value: "HTL Leonding, IT department" },
    { label: "Based in", value: "Linz, Austria" },
    { label: "Looking for", value: "software development internship, summer 2027" },
    { label: "Right now", value: "Building LeoWay and ByteBrawl" },
  ],
  stack: [
    "Java",
    "C#",
    "C99",
    "TypeScript",
    "Angular",
    "Quarkus",
    "Godot",
    "PostgreSQL",
    "SQLite",
    "Docker",
    "Express",
    "JavaFX",
    "Linux",
    "Git",
  ],
} as const;

export const contact = {
  heading: "Say hi!",
  line: "I'm happy to hear from you about projects, hackathon teams or internships.",
} as const;

export const nav = [
  { label: "Projects", href: "#projects" },
  { label: "Wins", href: "#wins" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;
