import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useLoop } from "../context";
import { SearchBar, Tabs } from "../components/Common";
import Grid from "../components/Grid";

export default function Explore() {
  const { posts } = useLoop();
  const [params] = useSearchParams();
  const [q, search] = useState(params.get("q") || ""),
    [tab, select] = useState("Trending");
  const list = posts
    .filter(
      (p) =>
        (tab === "Trending" || tab === p.category) &&
        `${p.tags} ${p.text} ${p.place || ""}`
          .toLowerCase()
          .includes(q.trim().replace(/^#/, "").toLowerCase()),
    )
    .sort((a, b) => b.likes - a.likes);
  return (
    <div className="stack">
      <h1>Explore</h1>
      <SearchBar value={q} onChange={search} placeholder="Search posts and topics..." />
      <Tabs
        items={[
          "Trending",
          "Videos",
          "Discussions",
          "Achievements",
          "Photography",
          "Activities",
          "Events",
        ]}
        value={tab}
        onChange={select}
      />
      <Grid list={list} />
    </div>
  );
}
