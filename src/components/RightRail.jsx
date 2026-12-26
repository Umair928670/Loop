import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, UsersRound, ChevronRight, TrendingUp } from "lucide-react";
import { useLoop } from "../context";
import { events } from "../data";
import { Person, Follow, SearchBar } from "./Common";
function Widget({ title, Icon, to, children }) {
  return (
    <section className="card pad">
      <div className="row between">
        <h2 className="row">
          <Icon size={20} className="accent" />
          {title}
        </h2>
        <Link className="accent" to={to}>
          See all
        </Link>
      </div>
      {children}
    </section>
  );
}
export default function RightRail() {
  const { user, posts, people } = useLoop();
  const [q, search] = useState("");
  const go = useNavigate();
  const results = people
    .filter((u) => u.name.toLowerCase().includes(q.trim().toLowerCase()))
    .slice(0, 4);
  return (
    <div className="rail stack">
      <div className="relative">
        <SearchBar
          value={q}
          onChange={search}
          placeholder="Search students, topics..."
          submit={() =>
            go(
              q.startsWith("#")
                ? "/explore?q=" + encodeURIComponent(q.slice(1))
                : "/students?q=" + encodeURIComponent(q),
            )
          }
        />
        {q && (
          <div className="results card pad stack">
            {results.map((u) => (
              <Person key={u.id} u={u} />
            ))}
            <Link className="accent" to={"/explore?q=" + encodeURIComponent(q.replace(/^#/, ""))}>
              Search posts for “{q}”
            </Link>
          </div>
        )}
      </div>
      <Widget title="Suggested for you" Icon={UsersRound} to="/students">
        {[8, 9, 10, 11].map((id) => (
          <div className="row item" key={id}>
            <Person u={user(id)} />
            <Follow id={id} />
          </div>
        ))}
      </Widget>
      <Widget title="Upcoming events" Icon={CalendarDays} to="/events">
        {events.map((e) => (
          <Link key={e.id} className="row item event" to={"/events#event" + e.id}>
            <img src={e.image} alt="" />
            <div>
              <strong>{e.name}</strong>
              <small>
                {e.date} · {e.place}
              </small>
            </div>
          </Link>
        ))}
      </Widget>
      <Widget title="Trending topics" Icon={TrendingUp} to="/explore">
        {["CampusLife", "TechFest", "CUST"].map((t) => (
          <Link className="row item between" key={t} to={"/explore?q=" + t}>
            <div>
              <strong>#{t}</strong>
              <small>{posts.filter((p) => p.tags.includes(t)).length} posts</small>
            </div>
            <ChevronRight size={17} />
          </Link>
        ))}
      </Widget>
      <small>Loop · CUST Islamabad · Demo profiles</small>
    </div>
  );
}
