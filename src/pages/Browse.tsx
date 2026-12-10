import { useState } from "react";
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useOutletContext,
  useParams,
} from "react-router-dom";
import { Brand } from "../components/Brand";
import { Decor } from "../components/Decor";
import { OverviewSheet, SkillsSheet } from "../components/PlanSheets";
import { ErrorBanner, Loading } from "../components/Status";
import { useStore } from "../store";
import type { PublishedPlan, User } from "../types";
import { usePublishedPlans } from "../useCollection";
import { activeUnits, formatDate, homePath, unitColor } from "../utils";
import { Welcome } from "./Welcome";

const RECENT_COUNT = 6;

const enc = encodeURIComponent;

/** The published plans loaded by BrowseLayout. */
const usePublished = () => useOutletContext<PublishedPlan[]>();

function countBy(plans: PublishedPlan[], key: "department" | "program") {
  const counts = new Map<string, number>();
  for (const p of plans) counts.set(p[key], (counts.get(p[key]) ?? 0) + 1);
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function Crumbs({
  dept,
  program,
  title,
}: {
  dept?: string;
  program?: string;
  title?: string;
}) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to="/">All unit plans</Link>
      {dept && (
        <>
          ›{" "}
          {program || title ? (
            <Link to={`/browse/${enc(dept)}`}>{dept}</Link>
          ) : (
            <span>{dept}</span>
          )}
        </>
      )}
      {dept && program && (
        <>
          ›{" "}
          {title ? (
            <Link to={`/browse/${enc(dept)}/${enc(program)}`}>{program}</Link>
          ) : (
            <span>{program}</span>
          )}
        </>
      )}
      {title && (
        <>
          › <span>{title}</span>
        </>
      )}
    </nav>
  );
}

function PlanCard({
  plan,
  showPath,
}: {
  plan: PublishedPlan;
  showPath?: boolean;
}) {
  return (
    <Link to={`/view/${plan.id}`} className="pub-card">
      <span className="pub-stripe" aria-hidden="true">
        {activeUnits(plan).map((u, i) => (
          <span key={u.id} style={{ background: unitColor(i) }} />
        ))}
      </span>
      {showPath && (
        <span className="pub-path">
          {plan.department} · {plan.program} · Semester {plan.semester}
        </span>
      )}
      <strong className="pub-title">{plan.title}</strong>
      <span className="muted small">{plan.facilitatorName}</span>
      {plan.competencies && (
        <span className="pub-desc">{plan.competencies}</span>
      )}
      <span className="pub-facts">
        <span>Level {plan.level}</span>
        <span>{plan.credits} credits</span>
        <span>{plan.unitsCount} units</span>
      </span>
    </Link>
  );
}

/** Published plans are for signed-in users only: viewers and staff. */
export function BrowseLayout() {
  const { user, loading } = useStore();
  if (loading) return <Loading />;
  return user ? <BrowseShell user={user} /> : <Welcome />;
}

function BrowseShell({ user }: { user: User }) {
  const { logout } = useStore();
  const { state } = useLocation();
  const { items, loading, failed } = usePublishedPlans();

  return (
    <div className="app">
      <Decor />
      <header className="topbar">
        <Brand to="/" />
        <nav className="nav">
          <Link to="/">Published unit plans</Link>
        </nav>
        <div className="who">
          {user.role === "viewer" ? (
            <>
              <span className="who-name">{user.email}</span>
              <button className="btn btn-ghost btn-sm" onClick={logout}>
                Sign out
              </button>
            </>
          ) : (
            <Link to={homePath(user.role)} className="btn">
              Back to dashboard
            </Link>
          )}
        </div>
      </header>
      <main className="main">
        <ErrorBanner />
        {state?.notStaff && user.role === "viewer" && (
          <p className="note note-warn">
            {user.email} is not on the staff list, so you can only browse. Ask
            the Education Office to add you.
          </p>
        )}
        {failed ? (
          <p className="note note-error" role="alert">
            Could not load unit plans. Refresh the page to try again.
          </p>
        ) : loading ? (
          <Loading />
        ) : (
          <Outlet context={items} />
        )}
      </main>
    </div>
  );
}

export function BrowseHome() {
  const published = usePublished();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const hits = q
    ? published.filter((p) =>
        [p.title, p.facilitatorName, p.department, p.program].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
    : [];
  const recent = [...published]
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, RECENT_COUNT);

  return (
    <>
      <div className="pub-hero">
        <h1 className="sheet-title">Explore unit plans</h1>
        <input
          type="search"
          className="pub-search"
          aria-label="Search published unit plans"
          placeholder="Search by title, facilitator, department or program"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {q ? (
        <>
          <p className="muted">
            {hits.length} result{hits.length === 1 ? "" : "s"}
          </p>
          <div className="pub-grid">
            {hits.map((p) => (
              <PlanCard key={p.id} plan={p} showPath />
            ))}
          </div>
        </>
      ) : published.length === 0 ? (
        <div className="panel empty">
          No unit plans have been published yet.
        </div>
      ) : (
        <>
          <h2 className="section-title">Recently published</h2>
          <div className="pub-grid">
            {recent.map((p) => (
              <PlanCard key={p.id} plan={p} showPath />
            ))}
          </div>
          <h2 className="section-title">Browse by department</h2>
          <div className="pub-grid">
            {countBy(published, "department").map(([dept, n]) => {
              const programs = countBy(
                published.filter((p) => p.department === dept),
                "program",
              ).length;
              return (
                <Link
                  key={dept}
                  to={`/browse/${enc(dept)}`}
                  className="pub-card folder"
                >
                  <strong className="pub-title">{dept}</strong>
                  <span className="muted small">
                    {programs} program{programs === 1 ? "" : "s"} · {n} unit
                    plan{n === 1 ? "" : "s"}
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

export function BrowseDepartment() {
  const { dept = "" } = useParams();
  const published = usePublished();
  const inDept = published.filter((p) => p.department === dept);
  if (inDept.length === 0) return <Navigate to="/" replace />;

  return (
    <>
      <Crumbs dept={dept} />
      <h1 className="page-title">{dept}</h1>
      <p className="muted">Choose a program.</p>
      <div className="pub-grid">
        {countBy(inDept, "program").map(([program, n]) => (
          <Link
            key={program}
            to={`/browse/${enc(dept)}/${enc(program)}`}
            className="pub-card folder"
          >
            <strong className="pub-title">{program}</strong>
            <span className="muted small">
              {n} unit plan{n === 1 ? "" : "s"}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}

export function BrowseProgram() {
  const { dept = "", program = "" } = useParams();
  const published = usePublished();
  const { catalog } = useStore();
  const inProgram = published.filter(
    (p) => p.department === dept && p.program === program,
  );
  if (inProgram.length === 0)
    return <Navigate to={`/browse/${enc(dept)}`} replace />;

  // Semesters in catalogue order; anything no longer listed goes last.
  const order = (s: string) => {
    const i = catalog.semesters.indexOf(s);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  const semesters = [...new Set(inProgram.map((p) => p.semester))].sort(
    (a, b) => order(a) - order(b),
  );

  return (
    <>
      <Crumbs dept={dept} program={program} />
      <h1 className="page-title">{program}</h1>
      <p className="muted">{dept}</p>
      {semesters.map((sem) => (
        <section key={sem} className="sem-group">
          <h2 className="section-title">Semester {sem}</h2>
          <div className="pub-grid">
            {inProgram
              .filter((p) => p.semester === sem)
              .sort((a, b) => a.title.localeCompare(b.title))
              .map((p) => (
                <PlanCard key={p.id} plan={p} />
              ))}
          </div>
        </section>
      ))}
    </>
  );
}

export function PublishedPlan() {
  const { id } = useParams();
  const published = usePublished();
  const [tab, setTab] = useState<"overview" | "skills">("overview");
  const plan = published.find((p) => p.id === id);
  if (!plan) return <Navigate to="/" replace />;

  return (
    <>
      <Crumbs
        dept={plan.department}
        program={plan.program}
        title={plan.title}
      />
      <p className="muted small">Published {formatDate(plan.publishedAt)}</p>
      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "overview"}
          className={`tab ${tab === "overview" ? "on" : ""}`}
          onClick={() => setTab("overview")}
        >
          Unit plan
        </button>
        <button
          role="tab"
          aria-selected={tab === "skills"}
          className={`tab ${tab === "skills" ? "on" : ""}`}
          onClick={() => setTab("skills")}
        >
          Competencies &amp; skills
        </button>
      </div>
      {tab === "overview" ? (
        <OverviewSheet plan={plan} />
      ) : (
        <SkillsSheet plan={plan} />
      )}
    </>
  );
}
