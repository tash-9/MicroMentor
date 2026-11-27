"use client";

import type { SkillChoice } from "@/types/career";

const LEVELS = [
  { value: 1, label: "1 Novice" },
  { value: 2, label: "2 Familiar" },
  { value: 3, label: "3 Working" },
  { value: 4, label: "4 Strong" },
  { value: 5, label: "5 Expert" },
];

export function SkillPicker({
  catalog,
  selected,
  onChange,
}: {
  catalog: { name: string; category: string | null }[];
  selected: SkillChoice[];
  onChange: (skills: SkillChoice[]) => void;
}) {
  const selectedMap = new Map(selected.map((skill) => [skill.name, skill.proficiency]));
  const categories = [...new Set(catalog.map((skill) => skill.category || "Other"))];

  function toggle(name: string) {
    if (selectedMap.has(name)) {
      onChange(selected.filter((skill) => skill.name !== name));
      return;
    }
    onChange([...selected, { name, proficiency: 3 }]);
  }

  function setProficiency(name: string, proficiency: number) {
    onChange(selected.map((skill) => (skill.name === name ? { ...skill, proficiency } : skill)));
  }

  return (
    <div className="space-y-5">
      {categories.map((category) => (
        <fieldset key={category}>
          <legend className="text-sm font-semibold text-ink">{category}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {catalog
              .filter((skill) => (skill.category || "Other") === category)
              .map((skill) => {
                const checked = selectedMap.has(skill.name);
                return (
                  <label key={skill.name} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card px-3 py-2 text-sm">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(skill.name)}
                        className="h-4 w-4 accent-indigo-600"
                      />
                      {skill.name}
                    </span>
                    {checked ? (
                      <select
                        aria-label={`${skill.name} proficiency`}
                        value={selectedMap.get(skill.name)}
                        onChange={(event) => setProficiency(skill.name, Number(event.target.value))}
                        className="h-8 rounded-lg border border-line bg-background px-2 text-xs"
                      >
                        {LEVELS.map((level) => (
                          <option key={level.value} value={level.value}>
                            {level.label}
                          </option>
                        ))}
                      </select>
                    ) : null}
                  </label>
                );
              })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
