import { domainOf, WEF_DOMAINS } from '../wefDomains'

function SkillChip({ skill, onRemove }: { skill: string; onRemove?: () => void }) {
  const domain = domainOf(skill)
  return (
    <span
      className="wef-chip"
      style={{ background: domain?.color ?? 'var(--chip)', color: domain?.text ?? 'inherit' }}
      title={domain?.label}
    >
      {skill}
      {onRemove && (
        <button type="button" className="wef-chip-x" aria-label={`Remove ${skill}`} onClick={onRemove}>
          ×
        </button>
      )}
    </span>
  )
}

/** Read-only list of WEF skills, each in its domain colour. */
export function WefSkillChips({ skills }: { skills: string[] }) {
  return (
    <span className="wef-chips">
      {skills.map((s) => (
        <SkillChip key={s} skill={s} />
      ))}
    </span>
  )
}

/** Pick skills from the WEF domains list, grouped by domain. */
export function WefSkillPicker({ value, onChange }: { value: string[]; onChange: (skills: string[]) => void }) {
  const picked = new Set(value)
  return (
    <>
      {value.length > 0 && (
        <span className="wef-chips">
          {value.map((s) => (
            <SkillChip key={s} skill={s} onRemove={() => onChange(value.filter((v) => v !== s))} />
          ))}
        </span>
      )}
      <select value="" onChange={(e) => e.target.value && onChange([...value, e.target.value])}>
        <option value="">Add a WEF skill…</option>
        {WEF_DOMAINS.map((d) => (
          <optgroup key={d.key} label={d.label}>
            {d.skills
              .filter((s) => !picked.has(s))
              .map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </>
  )
}
