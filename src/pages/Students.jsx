import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLoop } from "../context";
import { users, departments, semester } from "../data";
import { Avatar, Follow, SearchBar, Empty } from "../components/Common";
function StudentCard({ u }) {
  return (
    <section className="card pad stack student">
      <Avatar u={u} size={76} />
      <div>
        <h2>{u.name}</h2>
        <small>
          {u.dept} · {semester(u.sem)}
        </small>
      </div>
      <p>{u.bio}</p>
      <div className="row between">
        <Link to={"/profile/" + u.id}>View profile</Link>
        <Follow id={u.id} />
      </div>
    </section>
  );
}
export default function Students() {
  const { people, set, connected, guest } = useLoop();
  const [params] = useSearchParams();
  const [q, search] = useState(params.get("q") || ""),
    [dept, department] = useState(""),
    [sem, select] = useState(""),
    [status, report] = useState("loading"),
    [attempt, retry] = useState(0);
  useEffect(() => {
    if (connected || guest) { report(""); return; }
    const controller = new AbortController();
    report("loading");
    const timer = setTimeout(() => controller.abort("timeout"), 10000);
    fetch("https://jsonplaceholder.typicode.com/users", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((list) => {
        const remote = list.map(({ id, name, company }) => ({
          ...users[id + 2],
          id: 100 + id,
          name,
          bio: `Interested in ${company.catchPhrase.toLowerCase()}.`,
        }));
        set({ remote });
        report("");
      })
      .catch(() => {
        if (controller.signal.reason !== "cleanup") report("error");
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort("cleanup");
    };
  }, [attempt, set, connected, guest]);
  const list = people
    .slice(guest ? 0 : 1)
    .filter(
      (u) =>
        (!dept || dept === u.dept) &&
        (!sem || Number(sem) === u.sem) &&
        `${u.name} ${u.dept} ${semester(u.sem)} semester ${u.sem} ${u.interests} ${u.bio}`
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    );
  return (
    <div className="stack">
      <h1>Discover Students</h1>
      <small>
        {guest ? "Sample profiles for the guest preview. Not verified CUST accounts." : connected ? "Sample profiles from your Loop workspace. Not verified CUST accounts." : "Demo profiles, including public sample users. Not verified CUST accounts."}
      </small>
      <SearchBar
        value={q}
        onChange={search}
        placeholder="Search names, departments, semesters or interests"
      />
      <div className="row">
        <select aria-label="Department" value={dept} onChange={(e) => department(e.target.value)}>
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <select aria-label="Semester" value={sem} onChange={(e) => select(e.target.value)}>
          <option value="">All semesters</option>
          {Array.from({ length: 8 }, (_, i) => (
            <option value={i + 1} key={i}>
              {semester(i + 1)}
            </option>
          ))}
        </select>
      </div>
      {status === "loading" && <p role="status">Loading more students…</p>}
      {status === "error" && (
        <p role="alert">
          Couldn’t load additional students.{" "}
          <button className="accent" onClick={() => retry(attempt + 1)}>
            Retry
          </button>
        </p>
      )}
      <div className="students">
        {list.map((u) => (
          <StudentCard key={u.id} u={u} />
        ))}
      </div>
      {!list.length && status !== "loading" && <Empty>No students match your filters.</Empty>}
    </div>
  );
}
