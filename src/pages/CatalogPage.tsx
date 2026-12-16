import { useState, type FormEvent } from "react";
import { newId } from "../planDefaults";
import { useStore } from "../store";

const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/** A row of removable chips with an inline "add" box. */
function ChipList({
  items,
  placeholder,
  onAdd,
  onRemove,
}: {
  items: string[];
  placeholder: string;
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = draft.trim();
    if (!value) return;
    if (items.some((i) => same(i, value))) {
      setError(`"${value}" is already in the list`);
      return;
    }
    onAdd(value);
    setDraft("");
    setError("");
  };

  return (
    <div>
      <div className="chip-row">
        {items.map((item) => (
          <span key={item} className="cat-chip">
            {item}
            <button
              type="button"
              className="icon-btn"
              aria-label={`Remove ${item}`}
              onClick={() => onRemove(item)}
            >
              ×
            </button>
          </span>
        ))}
        {items.length === 0 && <span className="muted small">None yet</span>}
      </div>
      <form className="add-row" onSubmit={submit}>
        <input
          value={draft}
          placeholder={placeholder}
          onChange={(e) => {
            setDraft(e.target.value);
            setError("");
          }}
        />
        <button className="btn btn-sm">Add</button>
      </form>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export function CatalogPage() {
  const { catalog, submittedPlans: plans, updateCatalog } = useStore();

  // Removing an option never changes existing plans; it only hides it from new picks.
  const confirmRemove = (label: string, uses: number) =>
    confirm(
      uses > 0
        ? `"${label}" is used by ${uses} submitted unit plan${uses === 1 ? "" : "s"}. Those plans keep it, but it can no longer be picked. Remove?`
        : `Remove "${label}"?`,
    );

  const addList = (key: "semesters" | "levels") => (value: string) =>
    void updateCatalog((c) => ({ ...c, [key]: [...c[key], value] }));

  const removeList =
    (key: "semesters" | "levels", field: "semester" | "level") =>
    (value: string) => {
      if (
        confirmRemove(value, plans.filter((p) => p[field] === value).length)
      ) {
        updateCatalog((c) => ({
          ...c,
          [key]: c[key].filter((v) => v !== value),
        }));
      }
    };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Catalogue</h1>
          <p className="muted">
            The departments, programs, semesters and levels faculty can pick
            from.
          </p>
        </div>
      </div>

      <section className="panel">
        <h2 className="section-title">Departments &amp; programs</h2>
        <div className="dept-grid">
          {catalog.departments.map((dept) => (
            <article key={dept.id} className="dept-card">
              <div className="dept-head">
                <h3>{dept.name}</h3>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    if (
                      confirmRemove(
                        dept.name,
                        plans.filter((p) => p.department === dept.name).length,
                      )
                    ) {
                      updateCatalog((c) => ({
                        ...c,
                        departments: c.departments.filter(
                          (d) => d.id !== dept.id,
                        ),
                      }));
                    }
                  }}
                >
                  Remove
                </button>
              </div>
              <p className="label">Programs</p>
              <ChipList
                items={dept.programs}
                placeholder="Add program, e.g. M.Ed."
                onAdd={(value) =>
                  updateCatalog((c) => ({
                    ...c,
                    departments: c.departments.map((d) =>
                      d.id === dept.id
                        ? { ...d, programs: [...d.programs, value] }
                        : d,
                    ),
                  }))
                }
                onRemove={(value) => {
                  const uses = plans.filter(
                    (p) => p.department === dept.name && p.program === value,
                  ).length;
                  if (confirmRemove(value, uses)) {
                    updateCatalog((c) => ({
                      ...c,
                      departments: c.departments.map((d) =>
                        d.id === dept.id
                          ? {
                              ...d,
                              programs: d.programs.filter((p) => p !== value),
                            }
                          : d,
                      ),
                    }));
                  }
                }}
              />
            </article>
          ))}
          <article className="dept-card dept-new">
            <h3>New department</h3>
            <ChipList
              items={[]}
              placeholder="Department name"
              onAdd={(value) => {
                if (catalog.departments.some((d) => same(d.name, value))) {
                  alert(`"${value}" already exists`);
                  return;
                }
                updateCatalog((c) => ({
                  ...c,
                  departments: [
                    ...c.departments,
                    { id: newId(), name: value, programs: [] },
                  ],
                }));
              }}
              onRemove={() => {}}
            />
          </article>
        </div>
      </section>

      <div className="grid-2">
        <section className="panel">
          <h2 className="section-title">Semesters</h2>
          <ChipList
            items={catalog.semesters}
            placeholder="e.g. 1,2,3,4,5,6"
            onAdd={addList("semesters")}
            onRemove={removeList("semesters", "semester")}
          />
        </section>
        <section className="panel">
          <h2 className="section-title">Levels</h2>
          <ChipList
            items={catalog.levels}
            placeholder="e.g. 7"
            onAdd={addList("levels")}
            onRemove={removeList("levels", "level")}
          />
        </section>
      </div>
    </>
  );
}
