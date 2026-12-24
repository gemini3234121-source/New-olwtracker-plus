import { useState } from "react";
import { currentTheme, DICE, setTheme, SHEETS } from "../themes";

export function ThemePicker() {
  const [theme, setState] = useState(currentTheme());
  const pick = (kind: "sheet" | "dice", id: string) => {
    setTheme(kind, id);
    setState(currentTheme());
  };
  const group = (kind: "sheet" | "dice", title: string, items: (readonly [string, string, string])[]) => (
    <>
      <h3>{title}</h3>
      <div className="theme-grid">
        {items.map(([id, name, color]) => (
          <button key={id} type="button" aria-pressed={theme[kind] === id} onClick={() => pick(kind, id)}>
            <i style={{ background: color }} />
            {name}
          </button>
        ))}
      </div>
    </>
  );
  return (
    <details className="themes">
      <summary>🎨 ธีม</summary>
      {group("sheet", "ธีมชีทและถาด", [...SHEETS])}
      {group("dice", "ลายเต๋า", Object.entries(DICE).map(([id, d]) => [id, d.name, d.body] as const))}
    </details>
  );
}
