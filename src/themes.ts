import "./themes.css";

export const SHEETS = [
  ["owlbear", "Owlbear", "#3d4153"],
  ["night", "ราตรีดาว", "#151a3a"],
  ["grimoire", "คัมภีร์", "#2b1d16"],
  ["forest", "พงไพร", "#10261d"],
  ["abyss", "ห้วงสมุทร", "#08222e"],
  ["ember", "ถ่านเพลิง", "#2a1110"],
  ["sakura", "ซากุระ", "#321a2a"],
] as const;

export type Pattern = "none" | "stars" | "marble" | "scales" | "rings" | "stripes";
export const DICE = {
  classic: { name: "คลาสสิก", body: "#3b4156", tens: "#4b3d5e", ink: "#eef1fb", edge: "#c8d0eb", pattern: "none" },
  galaxy: { name: "กาแล็กซี", body: "#251b57", tens: "#511b57", ink: "#fff6c9", edge: "#9d8cff", pattern: "stars" },
  marble: { name: "หินอ่อน", body: "#e9e4dc", tens: "#d5d9e4", ink: "#2a2530", edge: "#8d8579", pattern: "marble" },
  dragon: { name: "เกล็ดมังกร", body: "#7a1f1b", tens: "#5c1a33", ink: "#ffe1a3", edge: "#e8a04c", pattern: "scales" },
  jade: { name: "หยกอาคม", body: "#14604a", tens: "#145360", ink: "#eafff4", edge: "#7fe0b8", pattern: "rings" },
  gold: { name: "ทองคำ", body: "#b98a2e", tens: "#9d6a2a", ink: "#231600", edge: "#fff0b8", pattern: "stripes" },
} satisfies Record<string, { name: string; body: string; tens: string; ink: string; edge: string; pattern: Pattern }>;

export type DiceId = keyof typeof DICE;
export const THEME_EVENT = "owl-theme";
const KEYS = { sheet: "owltracker.sheet", dice: "owltracker.dice" };

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
let chosen = { sheet: read(KEYS.sheet) ?? "owlbear", dice: read(KEYS.dice) ?? "classic" };

export const currentTheme = () => chosen;
export const diceSkin = () => DICE[chosen.dice as DiceId] ?? DICE.classic;

function apply(): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = chosen.sheet;
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function setTheme(kind: "sheet" | "dice", id: string): void {
  chosen = { ...chosen, [kind]: id };
  try { localStorage.setItem(KEYS[kind], id); } catch { /* kept for this window only */ }
  apply();
}

if (typeof window !== "undefined") {
  // the panel, token menu and corner display are separate frames: follow each other's choice
  window.addEventListener("storage", (e) => {
    if (e.key !== KEYS.sheet && e.key !== KEYS.dice) return;
    chosen = { sheet: read(KEYS.sheet) ?? "owlbear", dice: read(KEYS.dice) ?? "classic" };
    apply();
  });
  apply();
}
