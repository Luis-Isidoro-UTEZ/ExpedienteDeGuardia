export type Unit = 1 | 2 | 3 | 4;
export interface Source {
  title: string;
  publisher: string;
  jurisdiction: string;
  locator: string;
  url: string;
  consulted: string;
}
export interface Evidence {
  id: string;
  label: string;
  finding: string;
}
export interface Choice {
  id: string;
  action: string;
  line: string;
  reply: string;
  defensible: boolean;
  consequence: string;
  rationale: string;
}
export interface Question {
  id: `U${Unit}-${string}`;
  unit: Unit;
  title: string;
  topics: string[];
  facts: string;
  leadIn: string;
  testimony: string;
  evidence?: Evidence;
  prompt: string;
  choices: Choice[];
  sources: Source[];
  review:
    | { status: "pending" }
    | { status: "reviewed"; reviewer: string; date: string };
}
