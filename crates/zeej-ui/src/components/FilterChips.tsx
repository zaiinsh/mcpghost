export interface FilterChip {
  id: string;
  label: string;
}

export interface FilterChipsProps {
  chips: FilterChip[];
  active: string[];
  onToggle: (id: string) => void;
  /** single-select mode: toggling one clears the others */
  single?: boolean;
}

/** Pill filter chips (Type / Risk / Date / Status …). Active = solid blue. */
export function FilterChips({ chips, active, onToggle, single = false }: FilterChipsProps) {
  return (
    <div className="zeej-chips" role="group" aria-label="Filters">
      {chips.map((chip) => {
        const isActive = active.includes(chip.id);
        return (
          <button
            key={chip.id}
            type="button"
            className={`zeej-chip ${isActive ? "zeej-chip-active" : ""}`}
            aria-pressed={isActive}
            onClick={() => onToggle(chip.id)}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}

/** Small helper for single-select chip state (used by the demo + apps). */
export function toggleChip(active: string[], id: string, single = false): string[] {
  if (single) return active.includes(id) ? [] : [id];
  return active.includes(id) ? active.filter((a) => a !== id) : [...active, id];
}
