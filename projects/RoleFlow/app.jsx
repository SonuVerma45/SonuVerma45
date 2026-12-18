import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  Plus,
  Search,
  SlidersHorizontal,
  Download,
  X,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Send,
  MessagesSquare,
  Trophy,
  ArrowUpDown,
  Layers,
} from "lucide-react";
import {
  siStripe,
  siNotion,
  siSpotify,
  siFigma,
  siLinear,
  siVercel,
  siAirbnb,
  siSlack,
  siGithub,
  siDropbox,
  siRazorpay,
  siSwiggy,
} from "simple-icons";
import { stages, valid } from "./schema";
const logos = Object.fromEntries(
  [
    siStripe,
    siNotion,
    siSpotify,
    siFigma,
    siLinear,
    siVercel,
    siAirbnb,
    siSlack,
    siGithub,
    siDropbox,
    siRazorpay,
    siSwiggy,
  ].map((l) => [l.title.toLowerCase(), l]),
);
function day(n = 0) {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
const fmt = (d) =>
  d
    ? new Date(d + "T12:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";
const sample = [
  "Stripe|Frontend Developer|Bengaluru|1|1",
  "Notion|Full Stack Engineer|Remote|0|4",
  "Spotify|React Developer|Mumbai|0|5",
  "Figma|UI Engineer|Remote|2|2",
  "Linear|Software Engineer|Remote|1|3",
  "Razorpay|MERN Stack Developer|Bengaluru|0|3",
  "Airbnb|Frontend Engineer|Gurugram|3",
  "Vercel|Developer Advocate|Remote|0",
  "Swiggy|Backend Developer|Bengaluru|1|0",
  "GitHub|Software Developer|Remote|0",
  "Dropbox|Web Developer|Remote|3",
  "Slack|Product Engineer|Pune|0",
].map((row, i) => {
  const [company, role, location, s, n] = row.split("|");
  return {
    _id: String(i),
    company,
    role,
    location,
    status: stages[s],
    date: day(-[0, 1, 1, 3, 4, 5, 7, 8, 10, 11, 13, 14][i]),
    next: n ? day(+n) : "",
    notes: "",
  };
});
function Logo({ name }) {
  let l = logos[name.toLowerCase()],
    dark = ["Vercel", "Figma", "Linear"].includes(name);
  return (
    <span
      className="logo"
      style={{
        background: dark
          ? "#18191b"
          : name === "Stripe"
            ? "#635bff"
            : name === "Airbnb"
              ? "#ff5264"
              : "white",
      }}
    >
      {l ? (
        <svg
          viewBox="0 0 24 24"
          width="24"
          fill={
            dark || ["Stripe", "Airbnb"].includes(name) ? "white" : "#" + l.hex
          }
        >
          <path d={l.path} />
        </svg>
      ) : (
        name[0]
      )}
    </span>
  );
}
function Chart({ data, id }) {
  const values = Array.from(
    { length: 15 },
    (_, i) => data.filter((j) => j.date === day(i - 14)).length,
  );
  const points = values.map((n, i) => [
    i * 8,
    39 - (n * 28) / Math.max(...values, 1),
  ]);
  let d = "M0 " + points[0][1];
  points
    .slice(1)
    .forEach(
      ([x, y], i) =>
        (d +=
          " C" +
          (x - 4) +
          " " +
          points[i][1] +
          " " +
          (x - 4) +
          " " +
          y +
          " " +
          x +
          " " +
          y),
    );
  return (
    <svg className="chart" viewBox="0 0 112 46">
      <title>Applications by date over the past 15 days</title>
      <defs>
        <linearGradient id={"g" + id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".28" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + " V46 H0Z"} fill={"url(#g" + id + ")"} />
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
function App() {
  const [jobs, set] = useState([]),
    [view, V] = useState(0),
    [search, Q] = useState(""),
    [stage, S] = useState(""),
    [requested, P] = useState(0),
    [edit, E] = useState(null),
    [err, A] = useState(""),
    [busy, B] = useState(false),
    [reverse, R] = useState(false),
    [del, D] = useState(false);
  useEffect(() => {
    (async () => {
      if (DEMO) {
        const rows =
          JSON.parse(localStorage.getItem("roleflow1") || "null") || sample;
        localStorage.setItem("roleflow1", JSON.stringify(rows));
        set(rows);
      } else {
        let r = await fetch("/api/jobs");
        if (!r.ok) throw Error();
        set(await r.json());
      }
    })().catch(() =>
      A("Could not load data. Check storage or server and reload."),
    );
  }, []);
  function close() {
    E(null);
    D(false);
    A("");
  }
  useEffect(() => {
    if (edit) {
      const el = document.querySelector("dialog");
      el.showModal();
    }
  }, [!!edit]);
  async function save(remove) {
    const { _id, ...job } = edit;
    if (!remove && !valid(job))
      return A("Check the dates and enter a company and role.");
    B(true);
    try {
      let item = { ...job, _id: _id || crypto.randomUUID() };
      if (!DEMO) {
        const r = await fetch("/api/jobs" + (_id ? "/" + _id : ""), {
          method: remove ? "DELETE" : _id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(job),
        });
        if (!r.ok) throw Error();
        if (!_id) item = await r.json();
      }
      const rows = remove
        ? jobs.filter((j) => j._id !== _id)
        : _id
          ? jobs.map((j) => (j._id === _id ? item : j))
          : [item, ...jobs];
      if (DEMO) localStorage.setItem("roleflow1", JSON.stringify(rows));
      set(rows);
      close();
      P(0);
      if (!_id) {
        change(0);
        R(false);
      }
    } catch {
      A("Could not save changes. Check your connection or browser storage.");
    } finally {
      B(false);
    }
  }
  function change(i) {
    V(i);
    Q("");
    S("");
    P(0);
    R(false);
  }
  const rows = jobs
    .filter(
      (j) =>
        (!view || j.next) &&
        (!stage || j.status === stage) &&
        [j.company, j.role, j.location]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        (view ? a.next.localeCompare(b.next) : b.date.localeCompare(a.date)) *
        (reverse ? -1 : 1),
    );
  const count = Math.ceil(rows.length / 7),
    page = Math.min(requested, Math.max(0, count - 1)),
    start = page * 7;
  function download() {
    const cell = (x) =>
      '"' + (/^[\s]*[=+@-]/.test(x) ? "'" : "") + x.replaceAll('"', '""') + '"';
    const csv = [
      "Company,Role,Location,Applied,Status,Follow-up,Notes",
      ...rows.map((j) =>
        [j.company, j.role, j.location, j.date, j.status, j.next, j.notes]
          .map(cell)
          .join(","),
      ),
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "RoleFlow.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <>
      <header>
        <div className="wrap">
          <strong>
            <span className="brand">
              <Layers />
            </span>
            RoleFlow
          </strong>
          <nav>
            {["Applications", "Follow-ups", "Insights"].map((n, i) => {
              const I = [BriefcaseBusiness, CalendarDays, ChartNoAxesCombined][
                i
              ];
              return (
                <button
                  key={n}
                  className={view === i ? "active" : ""}
                  onClick={() => change(i)}
                >
                  <I />
                  {n}
                </button>
              );
            })}
          </nav>
          <span className="avatar" title="Sonu Verma">
            SV
          </span>
        </div>
      </header>
      <main className="wrap">
        <section className="heading">
          <div>
            <h1>{["Job applications", "Follow-ups", "Insights"][view]}</h1>
            <p>
              {
                [
                  "Track your applications and stay on top of your job search.",
                  "Review upcoming and overdue actions in date order.",
                  "See how your applications break down by current stage.",
                ][view]
              }
            </p>
          </div>
          <button
            className="primary"
            onClick={() =>
              E({
                company: "",
                role: "",
                location: "",
                date: day(),
                next: "",
                status: "Applied",
                notes: "",
              })
            }
          >
            <Plus />
            Add application
          </button>
        </section>
        {err && !edit && <p role="alert">{err}</p>}
        {view !== 1 && (
          <section className="stats">
            {["Total applications", "Applied", "Interviews", "Offers"].map(
              (n, i) => {
                let data = jobs.filter((j) => !i || j.status === stages[i - 1]),
                  I = [BriefcaseBusiness, Send, MessagesSquare, Trophy][i];
                return (
                  <button
                    key={n}
                    className={"stat s" + i}
                    onClick={() => {
                      change(0);
                      S(stages[i - 1] || "");
                    }}
                  >
                    <span>
                      <I />
                      {n}
                    </span>
                    <b>{data.length}</b>
                    <Chart data={data} id={i} />
                  </button>
                );
              },
            )}
          </section>
        )}
        {view === 2 ? (
          <article className="analysis">
            <h2>Application stages</h2>
            {stages.map((s, i) => {
              let n = jobs.filter((j) => j.status === s).length,
                pc = Math.round((100 * n) / (jobs.length || 1));
              return (
                <div key={s}>
                  <b>{s}</b> · {n} ({pc}%)
                  <div className="track">
                    <div
                      className={"s" + (i + 1)}
                      style={{ width: pc + "%", background: "var(--c)" }}
                    />
                  </div>
                </div>
              );
            })}
            <p>
              Mini charts show applications submitted each day over the last 15
              days, grouped by current status.
            </p>
          </article>
        ) : (
          <article>
            <section className="tools">
              <label className="search">
                <Search />
                <input
                  aria-label="Search"
                  placeholder="Search company, role or location"
                  value={search}
                  onChange={(e) => {
                    Q(e.target.value);
                    P(0);
                  }}
                />
              </label>
              <label className="filter">
                <SlidersHorizontal />
                <select
                  aria-label="Filter status"
                  value={stage}
                  onChange={(e) => {
                    S(e.target.value);
                    P(0);
                  }}
                >
                  <option value="">All statuses</option>
                  {stages.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <button onClick={download} disabled={!rows.length}>
                <Download />
                Export CSV
              </button>
            </section>
            <div className="row labels">
              <span>Company</span>
              <span>Role</span>
              <span>Location</span>
              <button onClick={() => R(!reverse)}>
                {view ? "Follow-up" : "Date applied"}
                <ArrowUpDown size={14} />
              </button>
              <span>Status</span>
            </div>
            {rows.slice(start, start + 7).map((j) => (
              <button key={j._id} className="row job" onClick={() => E(j)}>
                <b>
                  <Logo name={j.company} />
                  {j.company}
                </b>
                <span>{j.role}</span>
                <span>{j.location || "—"}</span>
                <span className={view && j.next < day() ? "late" : ""}>
                  {fmt(view ? j.next : j.date)}
                </span>
                <span className={"pill s" + (stages.indexOf(j.status) + 1)}>
                  {j.status}
                </span>
                <ChevronRight />
              </button>
            ))}
            {!rows.length && (
              <div className="empty">
                {search || stage
                  ? "No matches. Try another search or status."
                  : view
                    ? "Set a follow-up date on an application to see it here."
                    : "Add your first application to get started."}
              </div>
            )}
            <footer>
              {rows.length ? start + 1 : 0}–{Math.min(rows.length, start + 7)}{" "}
              of {rows.length} {view ? "follow-ups" : "applications"}
              <button
                aria-label="Previous"
                disabled={!page}
                onClick={() => P(page - 1)}
              >
                <ChevronLeft />
              </button>
              <button
                aria-label="Next"
                disabled={page + 1 >= count}
                onClick={() => P(page + 1)}
              >
                <ChevronRight />
              </button>
            </footer>
          </article>
        )}
        <small>
          RoleFlow by Sonu Verma ·{" "}
          {DEMO
            ? "Demo with sample jobs · Changes saved in this browser"
            : "Personal workspace · MongoDB"}
        </small>
      </main>
      {edit && (
        <dialog
          onCancel={(e) => {
            e.preventDefault();
            if (!busy) close();
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save(del);
            }}
          >
            <h2>
              {del
                ? "Delete application?"
                : edit._id
                  ? "Edit application"
                  : "Add application"}
              <button
                type="button"
                disabled={busy}
                aria-label="Close"
                onClick={close}
              >
                <X />
              </button>
            </h2>
            {del ? (
              <p>
                Remove {edit.role} at {edit.company}? This cannot be undone.
              </p>
            ) : (
              <div className="fields">
                {Object.entries({
                  company: "Company",
                  role: "Role",
                  location: "Location",
                  status: "Status",
                  date: "Date applied",
                  next: "Follow-up date",
                  notes: "Notes",
                }).map(([k, label]) => {
                  const props = {
                    value: edit[k],
                    onChange: (e) => E({ ...edit, [k]: e.target.value }),
                    required: ["role", "company", "date"].includes(k),
                  };
                  return (
                    <label key={k}>
                      {label}
                      {props.required ? " *" : ""}
                      {k === "notes" ? (
                        <textarea {...props} maxLength={2000} />
                      ) : k === "status" ? (
                        <select {...props}>
                          {stages.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          {...props}
                          type={["next", "date"].includes(k) ? "date" : "text"}
                          maxLength={100}
                        />
                      )}
                    </label>
                  );
                })}
              </div>
            )}
            {err && <p role="alert">{err}</p>}
            <section className="actions">
              {edit._id && !del && (
                <button type="button" className="late" onClick={() => D(true)}>
                  <Trash2 />
                  Delete
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => (del ? D(false) : close())}
              >
                Cancel
              </button>
              <button className="primary" disabled={busy}>
                {del ? "Delete" : busy ? "Saving…" : "Save application"}
              </button>
            </section>
          </form>
        </dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
